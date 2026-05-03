import connectToDatabase from '../mongoose';
import { User, Project } from '../models';
import { Types } from 'mongoose';

export async function getUser(email: string) {
  await connectToDatabase();
  return User.findOne({ email }).lean();
}

export async function canAccessProject(userEmail: string, projectSlug: string) {
  await connectToDatabase();
  const user = await User.findOne({ email: userEmail }).populate('projectId').lean() as any;
  if (!user) return false;
  if (!user.projectId) return false;
  
  if (user.projectId.slug !== projectSlug) {
    return false;
  }
  return true;
}

export async function canAccessAdminDashboard(userEmail: string, projectSlug: string) {
  await connectToDatabase();
  const user = await User.findOne({ email: userEmail }).populate('projectId').lean() as any;
  if (!user) return false;
  if (user.role !== 'admin') return false;
  if (user.projectId?.slug !== projectSlug) return false;

  return true;
}
