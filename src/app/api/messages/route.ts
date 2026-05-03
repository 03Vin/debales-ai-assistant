import { NextResponse } from 'next/server';
import { getMessages, sendMessage } from '@/lib/services/chat';
import { canAccessProject } from '@/lib/access';
import { chatMessageSchema } from '@/lib/validations';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectSlug = searchParams.get('project');
  const conversationId = searchParams.get('conversationId');
  const userEmail = request.headers.get('x-user-email') || 'admin@acme.com';

  if (!projectSlug || !conversationId) return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });

  const hasAccess = await canAccessProject(userEmail, projectSlug);
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const messages = await getMessages(conversationId);
    return NextResponse.json(messages);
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
    const { conversationId, content } = chatMessageSchema.parse(body);

    const result = await sendMessage(conversationId, content);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
