<div align="center">
  <div style="background: linear-gradient(to right, #22d3ee, #8b5cf6); padding: 1px; border-radius: 16px; display: inline-block;">
    <div style="background: #000; padding: 20px; border-radius: 15px;">
      <h1 align="center" style="margin: 0; color: #fff;">Debales AI Assistant</h1>
      <p align="center" style="color: #a1a1aa; margin-top: 10px;">A Premium, Multi-Tenant Intelligence Layer</p>
    </div>
  </div>
</div>

<br/>

<div align="center">
  <h3>🌍 <a href="https://debales-ai-assistant-blue.vercel.app" target="_blank"><strong>Live Demo Available Here</strong></a></h3>
</div>

<br/>

Debales AI Assistant is a highly scalable, multi-tenant AI platform built with a strictly layered architecture. It demonstrates engineering maturity by decoupling business logic from routing, strictly enforcing role-based access control (RBAC), and utilizing configuration-driven UI patterns.

## 🚀 Key Features

- **Multi-Tenant Architecture**: Strict data segregation. `Projects`, `ProductInstances`, `Users`, and `Conversations` are strictly scoped to tenant boundaries.
- **Layered Backend Design**: Clean separation of concerns (`Access Layer` → `Service Layer` → `API Routes`) ensuring business logic is isolated and testable.
- **Config-Driven Dashboard**: The Admin Dashboard layout is not hardcoded. It dynamically renders Bento Grid components based on JSON configurations stored directly in MongoDB.
- **Real Generative AI Integration**: Powered by the Google Gemini API (`gemini-2.5-flash`), with context-aware responses based on active integration states (e.g., Shopify, CRM).
- **Graceful Fallbacks**: Built-in rate limit handling and fallback simulated responses ensure the UI never crashes, even without an API key.
- **Premium Glassmorphic UI**: A stunning, responsive, dark-mode-first aesthetic with custom animations, ambient mesh backgrounds, and fluid typography.

## 🛠 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: MongoDB (via Mongoose)
- **State Management**: TanStack Query (React Query)
- **Validation**: Zod
- **Styling**: Tailwind CSS v4 (Custom Glassmorphism Utilities)
- **AI Integration**: `@google/genai` (Gemini API)

## 📐 Architecture Overview

The backend enforces a strict uni-directional flow to guarantee security and maintainability:

1. **API Route (`app/api/...`)**: Acts as a thin controller. It parses the request and validates the body/query parameters using Zod schemas.
2. **Access Layer (`lib/access/...`)**: Evaluates permissions. It asserts whether the requesting user (`x-user-email`) has the correct role (e.g., `admin`) and belongs to the specified tenant (`projectSlug`).
3. **Service Layer (`lib/services/...`)**: Contains pure business logic. It handles MongoDB queries and orchestrates external API calls (like Google Gemini).

```text
Request → Next.js Route → Zod Validation → Access Layer (AuthZ) → Service Layer → MongoDB / Gemini
```

## 💻 Local Development Setup

### 1. Prerequisites
- Node.js 18+
- A MongoDB cluster (Atlas recommended)
- Google AI Studio API Key

### 2. Clone and Install
```bash
git clone <repository-url>
cd debales-ai-assistant
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory:
```env
# Your MongoDB connection string
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.../debalesai?appName=Cluster0

# Your Google Gemini API Key (get from aistudio.google.com)
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Database Seeding
To populate the database with the initial tenant, admin user, and dashboard configuration, run the seed script:
```bash
npx tsx scripts/seed.ts
```

### 5. Start the Development Server
```bash
npm run dev
```
Navigate to `http://localhost:3000` to interact with the application.

## 🎨 The "MongoDB Simulator"
To demonstrate the power of the Config-Driven UI, navigate to the **Admin Dashboard**. On desktop, a built-in Developer Console will appear on the right. Modifying the raw JSON and clicking **"PUSH TO DB"** will instantly rewrite the MongoDB document and hot-reload the UI layout, proving the dashboard is entirely dynamic.

---
<div align="center">
  <i>Engineered for Performance. Designed for Excellence.</i>
</div>
