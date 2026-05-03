import { NextResponse } from 'next/server';
import { getConversations, createConversation } from '@/lib/services/chat';
import { canAccessProject } from '@/lib/access';
import { newConversationSchema } from '@/lib/validations';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectSlug = searchParams.get('project');
  const userEmail = request.headers.get('x-user-email') || 'admin@acme.com';

  if (!projectSlug) return NextResponse.json({ error: 'Missing project' }, { status: 400 });

  const hasAccess = await canAccessProject(userEmail, projectSlug);
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const conversations = await getConversations(projectSlug);
    return NextResponse.json(conversations);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectSlug = searchParams.get('project');
  const userEmail = request.headers.get('x-user-email') || 'admin@acme.com';

  if (!projectSlug) return NextResponse.json({ error: 'Missing project' }, { status: 400 });

  const hasAccess = await canAccessProject(userEmail, projectSlug);
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const body = await request.json();
    const { title } = newConversationSchema.parse(body);

    const conversation = await createConversation(projectSlug, title);
    return NextResponse.json(conversation);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
