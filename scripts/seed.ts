import { User, Project, ProductInstance, DashboardConfig, Conversation } from '../src/lib/models';
import connectToDatabase from '../src/lib/mongoose';
import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function seed() {
  await connectToDatabase();

  console.log("Clearing existing data...");
  await User.deleteMany({});
  await Project.deleteMany({});
  await ProductInstance.deleteMany({});
  await DashboardConfig.deleteMany({});
  await Conversation.deleteMany({});

  console.log("Creating project...");
  const project1 = await Project.create({
    name: "Acme Corp",
    slug: "acme"
  });

  const project2 = await Project.create({
    name: "Globex",
    slug: "globex"
  });

  console.log("Creating users...");
  await User.create({
    email: "admin@acme.com",
    name: "Acme Admin",
    role: "admin",
    projectId: project1._id
  });

  await User.create({
    email: "member@acme.com",
    name: "Acme Member",
    role: "member",
    projectId: project1._id
  });

  console.log("Creating product instance...");
  const productInstance1 = await ProductInstance.create({
    projectId: project1._id,
    name: "Acme Sales AI",
    productType: "chat_assistant",
    activeIntegrations: ["shopify", "crm"]
  });

  console.log("Creating admin dashboard config...");
  await DashboardConfig.create({
    projectId: project1._id,
    layout: [
      {
        id: "section-1",
        type: "header",
        title: "Acme Dashboard Overview",
      },
      {
        id: "section-2",
        type: "widget-grid",
        widgets: [
          { type: "metrics", label: "Total Conversations", value: 120 },
          { type: "metrics", label: "Active Integrations", value: 2 },
        ]
      },
      {
        id: "section-3",
        type: "integration-toggles"
      }
    ]
  });

  console.log("Creating default conversation...");
  await Conversation.create({
    projectId: project1._id,
    productInstanceId: productInstance1._id,
    title: "Initial Chat"
  });

  console.log("Database seeded successfully!");
  process.exit(0);
}

seed().catch(err => {
  console.error("Error seeding:", err);
  process.exit(1);
});
