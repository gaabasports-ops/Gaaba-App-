import { notFound, redirect } from 'next/navigation';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { getResource } from '@/lib/admin/resources';
import { getAdminUser } from '@/lib/auth';
import { adminList } from '@/lib/data/admin';
import { can } from '@/lib/permissions';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function AdminResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource: key } = await params;
  const resource = getResource(key);
  if (!resource) notFound();

  const admin = await getAdminUser();
  if (!admin) redirect('/admin/login');
  if (!can(admin.role, resource.permission, 'read')) redirect('/admin');

  const initial = adminList(resource.table, {
    from: resource.from,
    select: resource.select,
    searchColumns: resource.searchColumns,
    sort: resource.defaultSort,
    page: 1,
    pageSize: 20,
  });

  return (
    <ResourceManager
      resource={resource}
      initial={initial}
      canWrite={can(admin.role, resource.permission, 'write')}
      canDelete={can(admin.role, resource.permission, 'delete')}
      currency={getSettings().brand.currency}
    />
  );
}
