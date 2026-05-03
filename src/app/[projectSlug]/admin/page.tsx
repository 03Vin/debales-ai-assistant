import AdminDashboard from '@/components/AdminDashboard';

export default async function AdminPage({
  params,
}: {
  params: Promise<{ projectSlug: string }>;
}) {
  const resolvedParams = await params;
  return <AdminDashboard projectSlug={resolvedParams.projectSlug} />;
}
