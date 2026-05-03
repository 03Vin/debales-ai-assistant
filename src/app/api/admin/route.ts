import { NextResponse } from 'next/server';
import { getAdminDashboardConfig, updateAdminDashboardConfig } from '@/lib/services/admin';
import { canAccessAdminDashboard } from '@/lib/access';
import { adminConfigSchema } from '@/lib/validations';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectSlug = searchParams.get('project');
  // Simple mock auth for demo: passing email in headers
  const userEmail = request.headers.get('x-user-email') || 'admin@acme.com';

  if (!projectSlug) return NextResponse.json({ error: 'Missing project' }, { status: 400 });

  const hasAccess = await canAccessAdminDashboard(userEmail, projectSlug);
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const config = await getAdminDashboardConfig(projectSlug);
    return NextResponse.json(config);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectSlug = searchParams.get('project');
  const userEmail = request.headers.get('x-user-email') || 'admin@acme.com';

  if (!projectSlug) return NextResponse.json({ error: 'Missing project' }, { status: 400 });

  const hasAccess = await canAccessAdminDashboard(userEmail, projectSlug);
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = adminConfigSchema.parse(body);

    const updatedConfig = await updateAdminDashboardConfig(projectSlug, parsed.layout);
    return NextResponse.json(updatedConfig);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
