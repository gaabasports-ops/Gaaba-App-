import Link from 'next/link';
import { AlertTriangle, ArrowRight, Download, Package, ShoppingBag, Users } from 'lucide-react';
import { BarChart } from '@/components/admin/Charts';
import { getAdminUser } from '@/lib/auth';
import { getDashboard } from '@/lib/data/admin';
import { formatDate, formatMoney } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Dashboard' };

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-ink-500 text-bone',
  confirmed: 'bg-ink-500 text-bone',
  shipped: 'bg-bone text-ink',
  delivered: 'bg-ink-600 text-bone',
  cancelled: 'bg-blood text-white',
};

export default async function AdminDashboardPage() {
  const admin = await getAdminUser();
  const data = getDashboard();
  const currency = data.currency;

  const stats = [
    { label: 'Revenue', value: formatMoney(data.revenue, currency), sub: `${data.orders} orders`, Icon: ShoppingBag },
    { label: 'Average order', value: formatMoney(data.avgOrder, currency), sub: `${data.pending} pending · ${data.shipped} shipped`, Icon: ShoppingBag },
    { label: 'Customers', value: String(data.customers), sub: `${data.messages} new messages`, Icon: Users },
    { label: 'Catalog downloads', value: String(data.catalogDownloads), sub: 'All time', Icon: Download },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Overview</p>
        <h1 className="display-lg mt-1 text-bone">Welcome back, {admin?.name.split(' ')[0]}</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-ink-600 bg-ink-800 p-5">
            <div className="flex items-center justify-between">
              <p className="font-display text-xs font-bold uppercase tracking-eyebrow text-bone-400">{stat.label}</p>
              <stat.Icon className="h-4 w-4 text-blood" />
            </div>
            <p className="mt-3 font-display text-4xl font-extrabold text-bone">{stat.value}</p>
            <p className="mt-1 text-xs text-bone-500">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border border-ink-600 bg-ink-800 p-5">
          <h2 className="font-display text-xl font-bold uppercase text-bone">Sales — last 14 days</h2>
          <div className="mt-4">
            <BarChart series={data.salesSeries} valueKey="revenue" currency={currency} label="Revenue per day" />
          </div>
        </section>
        <section className="border border-ink-600 bg-ink-800 p-5">
          <h2 className="font-display text-xl font-bold uppercase text-bone">Catalog downloads — last 14 days</h2>
          <div className="mt-4">
            <BarChart series={data.catalogSeries} valueKey="count" label="Downloads per day" />
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="border border-ink-600 bg-ink-800 p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold uppercase text-bone">Recent orders</h2>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 font-display text-sm font-bold uppercase tracking-wider text-bone hover:text-blood">
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-600 font-display text-xs uppercase tracking-wider text-bone-500">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-600">
                {data.recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-bone-500">
                      No orders yet.
                    </td>
                  </tr>
                )}
                {data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-3">
                      <Link href={`/admin/orders/${order.id}`} className="font-semibold text-bone hover:text-blood">
                        {order.order_number}
                      </Link>
                      <span className="block text-xs text-bone-500">{formatDate(order.created_at, true)}</span>
                    </td>
                    <td className="py-3 pr-3 text-bone-300">{order.customer_name}</td>
                    <td className="py-3 pr-3">
                      <span className={`px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider ${STATUS_STYLE[order.status] || 'bg-ink-600 text-bone'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-semibold text-bone">{formatMoney(order.total, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border border-ink-600 bg-ink-800 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold uppercase text-bone">
              <AlertTriangle className="h-4 w-4 text-blood" />
              Low stock
            </h2>
            <Link href="/admin/products" className="inline-flex items-center gap-1 font-display text-sm font-bold uppercase tracking-wider text-bone hover:text-blood">
              Manage
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-ink-600">
            {data.lowStock.length === 0 && <li className="py-6 text-center text-sm text-bone-500">All products are above the low-stock threshold.</li>}
            {data.lowStock.map((product) => (
              <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/admin/products?q=${encodeURIComponent(product.sku)}`} className="block truncate text-sm font-semibold text-bone hover:text-blood">
                    {product.name}
                  </Link>
                  <span className="text-xs text-bone-500">{product.sku}</span>
                </div>
                <span className={`shrink-0 font-display text-lg font-extrabold ${product.stock === 0 ? 'text-blood' : 'text-bone'}`}>
                  {product.stock} left
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="border border-ink-600 bg-ink-800 p-5 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold uppercase text-bone">
            <Package className="h-4 w-4 text-blood" />
            Best sellers
          </h2>
          <ul className="mt-4 divide-y divide-ink-600">
            {data.bestSellers.length === 0 && <li className="py-6 text-center text-sm text-bone-500">Sales data will appear here after the first orders.</li>}
            {data.bestSellers.map((item) => (
              <li key={item.product_id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="truncate text-bone">{item.name}</span>
                <span className="shrink-0 text-bone-400">
                  <strong className="text-bone">{item.qty}</strong> sold · {formatMoney(item.revenue, currency)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-ink-600 bg-ink-800 p-5 lg:col-span-5">
          <h2 className="font-display text-xl font-bold uppercase text-bone">Orders by status</h2>
          <ul className="mt-4 space-y-2">
            {data.statusCounts.length === 0 && <li className="py-6 text-center text-sm text-bone-500">No orders yet.</li>}
            {data.statusCounts.map((row) => (
              <li key={row.status} className="flex items-center justify-between border border-ink-600 px-3 py-2 text-sm">
                <span className="font-display font-bold uppercase tracking-wider text-bone">{row.status}</span>
                <span className="text-bone-400">
                  {row.c} · {formatMoney(row.t, currency)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-ink-600 pt-4 text-sm">
            <Link href="/admin/reviews?is_approved=0" className="text-bone-400 hover:text-blood">
              <strong className="text-bone">{data.pendingReviews}</strong> reviews to approve
            </Link>
            <Link href="/admin/messages" className="text-bone-400 hover:text-blood">
              <strong className="text-bone">{data.messages}</strong> new messages
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
