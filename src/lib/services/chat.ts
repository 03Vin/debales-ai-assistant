import connectToDatabase from '../mongoose';
import { Conversation, Message, ProductInstance, Project } from '../models';

export async function getConversations(projectSlug: string) {
  await connectToDatabase();
  const project = await Project.findOne({ slug: projectSlug }).lean();
  if (!project) throw new Error("Project not found");

  return Conversation.find({ projectId: project._id }).sort({ createdAt: -1 }).lean();
}

export async function getMessages(conversationId: string) {
  await connectToDatabase();
  return Message.find({ conversationId }).sort({ createdAt: 1 }).lean();
}

export async function sendMessage(conversationId: string, content: string) {
  await connectToDatabase();
  
  const conversation = await Conversation.findById(conversationId).lean();
  if (!conversation) throw new Error("Conversation not found");

  // Save User Message
  const userMessage = await Message.create({
    conversationId,
    role: 'user',
    content
  });

  const productInstance = await ProductInstance.findById(conversation.productInstanceId).lean();
  
  const activeIntegrations = productInstance?.activeIntegrations || [];
  
  // Fetch conversation history for context
  const previousMessages = await Message.find({ conversationId }).sort({ createdAt: 1 }).lean();
  
  const steps = [];
  steps.push({ type: 'analyzing', description: 'Analyzing intent...' });

  let systemPrompt = `You are an AI assistant for a multi-tenant platform.`;
  
  if (activeIntegrations.includes('shopify')) {
    steps.push({ type: 'calling_integration', description: 'Querying Shopify for recent orders...' });
    systemPrompt += `\nThe user has Shopify connected. Assume they have a recent order #12345 that is 'in transit'.`;
  }

  if (activeIntegrations.includes('crm')) {
    steps.push({ type: 'calling_integration', description: 'Checking CRM for user profile...' });
    systemPrompt += `\nThe user has a CRM connected. Assume their profile shows they are a 'VIP customer'.`;
  }

  let aiResponseContent = "I am a simulated AI assistant.";
  
  try {
    const { GoogleGenAI } = require('@google/genai');
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Construct chat history format
    const contents = previousMessages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));
    
    // Add the new user message
    contents.push({ role: 'user', parts: [{ text: content }] });

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
        config: { systemInstruction: systemPrompt }
    });
    
    aiResponseContent = response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    aiResponseContent = "I am operating in fallback mode because the Gemini API key is missing or invalid. Please add GEMINI_API_KEY to your .env.local file.\n\n" + 
      (content.toLowerCase().includes("order") && activeIntegrations.includes('shopify') 
        ? "Fallback: I found your recent order #12345 in Shopify. It is currently in transit."
        : "Fallback: You said: '" + content + "'");
  }

  const aiMessage = await Message.create({
    conversationId,
    role: 'assistant',
    content: aiResponseContent,
    steps
  });

  return { userMessage, aiMessage };
}

export async function createConversation(projectSlug: string, title: string) {
  await connectToDatabase();
  const project = await Project.findOne({ slug: projectSlug }).lean();
  if (!project) throw new Error("Project not found");

  const productInstance = await ProductInstance.findOne({ projectId: project._id }).lean();
  if (!productInstance) throw new Error("No product instance found for this project");

  const conversation = await Conversation.create({
    projectId: project._id,
    productInstanceId: productInstance._id,
    title
  });

  return conversation;
}
