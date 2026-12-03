export const ROLES = [
  {
    value: 'owner',
    label: 'Owner',
    description: 'Unrestricted access, including admin accounts and system settings.',
  },
  {
    value: 'manager',
    label: 'Store Manager',
    description: 'Products, orders, customers, discounts, bundles, catalogs and content.',
  },
  {
    value: 'content',
    label: 'Content Editor',
    description: 'Homepage, blog, showcase, FAQs, policies and catalogs.',
  },
  {
    value: 'support',
    label: 'Support & Fulfillment',
    description: 'Orders, customers, reviews, messages and notifications.',
  },
] as const;

export type AdminRole = (typeof ROLES)[number]['value'];

const MATRIX: Record<AdminRole, string[]> = {
  owner: ['*'],
  manager: [
    'dashboard',
    'products',
    'categories',
    'orders',
    'customers',
    'discounts',
    'campaigns',
    'bundles',
    'kit_levels',
    'catalogs',
    'banners',
    'blog',
    'showcase',
    'faqs',
    'policies',
    'reviews',
    'settings',
    'notifications',
    'newsletter',
    'messages',
  ],
  content: ['dashboard', 'banners', 'blog', 'showcase', 'faqs', 'policies', 'kit_levels', 'catalogs', 'reviews', 'notifications'],
  support: ['dashboard', 'orders', 'customers', 'reviews', 'messages', 'newsletter', 'notifications'],
};

export function can(role: string | undefined | null, resource: string, action: 'read' | 'write' | 'delete' = 'read'): boolean {
  if (!role) return false;
  if (role === 'owner') return true;
  const allowed = MATRIX[role as AdminRole];
  if (!allowed) return false;
  if (resource === 'admin_users') return false; // owner only
  if (!allowed.includes(resource)) return false;
  if (action === 'read') return true;
  if (action === 'delete' && role === 'content' && ['orders', 'customers', 'settings'].includes(resource)) return false;
  return true;
}

export function roleLabel(role: string): string {
  return ROLES.find((r) => r.value === role)?.label || role;
}
