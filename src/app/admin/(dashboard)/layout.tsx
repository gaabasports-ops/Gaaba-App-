import { redirect } from 'next/navigation';
import { AdminShell, type AdminNavGroup } from '@/components/admin/AdminShell';
import { ADMIN_GROUPS, getResource } from '@/lib/admin/resources';
import { getAdminUser } from '@/lib/auth';
import { unreadNotificationCount } from '@/lib/data/admin';
import { can } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser();
  if (!admin) redirect('/admin/login');

  const groups: AdminNavGroup[] = ADMIN_GROUPS.map((group) => ({
    group: group.group,
    items: group.items.filter((item) => {
      const permission = item.key === 'dashboard' || item.key === 'settings' || item.key === 'notifications' ? item.key : getResource(item.key)?.permission || item.key;
      return can(admin.role, permission, 'read');
    }),
  })).filter((group) => group.items.length > 0);

  return (
    <AdminShell user={{ name: admin.name, email: admin.email, role: admin.role }} groups={groups} unread={unreadNotificationCount()}>
      {children}
    </AdminShell>
  );
}
