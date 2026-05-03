import Chat from '@/components/Chat';

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ projectSlug: string; conversationId: string }>;
}) {
  const resolvedParams = await params;
  return <Chat projectSlug={resolvedParams.projectSlug} conversationId={resolvedParams.conversationId} />;
}
