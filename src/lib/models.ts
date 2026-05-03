import mongoose, { Schema, Document, Model } from 'mongoose';

// User
export interface IUser extends Document {
  email: string;
  name: string;
  role: 'admin' | 'member';
  projectId: mongoose.Types.ObjectId;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'member'], required: true },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true }
}, { timestamps: true });

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

// Project
export interface IProject extends Document {
  name: string;
  slug: string;
}

const ProjectSchema = new Schema<IProject>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
}, { timestamps: true });

export const Project: Model<IProject> = mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);

// ProductInstance
export interface IProductInstance extends Document {
  projectId: mongoose.Types.ObjectId;
  name: string;
  productType: string;
  activeIntegrations: string[];
}

const ProductInstanceSchema = new Schema<IProductInstance>({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  name: { type: String, required: true },
  productType: { type: String, required: true },
  activeIntegrations: [{ type: String }]
}, { timestamps: true });

export const ProductInstance: Model<IProductInstance> = mongoose.models.ProductInstance || mongoose.model<IProductInstance>('ProductInstance', ProductInstanceSchema);

// Conversation
export interface IConversation extends Document {
  projectId: mongoose.Types.ObjectId;
  productInstanceId: mongoose.Types.ObjectId;
  title: string;
}

const ConversationSchema = new Schema<IConversation>({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  productInstanceId: { type: Schema.Types.ObjectId, ref: 'ProductInstance', required: true },
  title: { type: String, required: true },
}, { timestamps: true });

export const Conversation: Model<IConversation> = mongoose.models.Conversation || mongoose.model<IConversation>('Conversation', ConversationSchema);

// Message
export interface IStep {
  type: string; // 'analyzing', 'calling_integration', 'tool_result'
  description: string;
}

export interface IMessage extends Document {
  conversationId: mongoose.Types.ObjectId;
  role: 'user' | 'assistant' | 'system';
  content: string;
  steps?: IStep[];
}

const MessageSchema = new Schema<IMessage>({
  conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  steps: [{
    type: { type: String, required: true },
    description: { type: String, required: true }
  }]
}, { timestamps: true });

export const Message: Model<IMessage> = mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);

// DashboardConfig
export interface IDashboardConfig extends Document {
  projectId: mongoose.Types.ObjectId;
  layout: any[]; // Config-driven layout array
}

const DashboardConfigSchema = new Schema<IDashboardConfig>({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, unique: true },
  layout: { type: Schema.Types.Mixed, required: true } // Array of layout sections/widgets
}, { timestamps: true });

export const DashboardConfig: Model<IDashboardConfig> = mongoose.models.DashboardConfig || mongoose.model<IDashboardConfig>('DashboardConfig', DashboardConfigSchema);
