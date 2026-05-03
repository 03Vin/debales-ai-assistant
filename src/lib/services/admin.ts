import connectToDatabase from '../mongoose';
import { DashboardConfig, Project } from '../models';

export async function getAdminDashboardConfig(projectSlug: string) {
  await connectToDatabase();
  const project = await Project.findOne({ slug: projectSlug }).lean();
  if (!project) throw new Error("Project not found");

  const config = await DashboardConfig.findOne({ projectId: project._id }).lean();
  return config;
}

export async function updateAdminDashboardConfig(projectSlug: string, layout: any[]) {
  await connectToDatabase();
  const project = await Project.findOne({ slug: projectSlug }).lean();
  if (!project) throw new Error("Project not found");

  const config = await DashboardConfig.findOneAndUpdate(
    { projectId: project._id },
    { layout },
    { new: true, upsert: true }
  ).lean();

  return config;
}
