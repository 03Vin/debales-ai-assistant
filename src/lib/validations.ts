import { z } from 'zod';

export const adminConfigSchema = z.object({
  layout: z.array(
    z.object({
      id: z.string(),
      type: z.string(),
      title: z.string().optional(),
      widgets: z.array(z.any()).optional()
    }).passthrough()
  )
});

export const chatMessageSchema = z.object({
  conversationId: z.string(),
  content: z.string()
});

export const newConversationSchema = z.object({
  title: z.string()
});
