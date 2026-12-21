import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, ShoppingBag, Wallet } from 'lucide-react';
import {fetchUserById,fetchUserOrders} from './AdminBackendApi.js';
import {
  AdminPageLayout,
  AdminStatCard,
  AdminStatusBadge,
  adminCardClass,
} from './AdminPageLayout.jsx';

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function AdminUserDetailsPage() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const[recentOrder,setRecentOrder]=useState([]);

    useEffect(()=>{
      console.log(recentOrder)
    },[recentOrder])
  useEffect(() => {
    let isMounted = true;


    fetchUserOrders(userId).then((data)=>{
      setRecentOrder(data)
    })

  

    fetchUserById(userId)
      .then((data) => {
        console.log(data.data)
        if (isMounted) setUser(data.data);
      })
      .catch(() => {
        if (isMounted) setError('Could not find this user account.');
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  if (error) {
    return (
      <AdminPageLayout title="User details">
        <p role="alert" className="rounded-xl bg-rose-300/10 p-4 text-sm text-rose-200">
          {error}
        </p>
        <Link to="/admin/users" className="btn-ghost mt-4">
          <ArrowLeft size={15} /> Back to users
        </Link>
      </AdminPageLayout>
    );
  }

  if (!user) {
    return (
      <AdminPageLayout title="User details" description="Loading customer information…">
        <div className="glass-strong animate-pulse rounded-3xl p-10" />
      </AdminPageLayout>
    );
  }

  return (
    <AdminPageLayout
      title="User details"
      description="Account information, spending, and recent orders."
      actions={(
        <Link to="/admin/users" className="btn-ghost">
          <ArrowLeft size={15} /> Back to users
        </Link>
      )}
    >
      <section className={`${adminCardClass} mb-5 flex flex-wrap items-center gap-4`}>
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/30 to-indigo-500/30 font-display text-2xl font-bold text-blue-100">
          {user.name.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-semibold">{user.name}</h2>
          <p className="mt-1 break-all text-sm text-slate-400">{user.email}</p>
          <div className="mt-2"><AdminStatusBadge status={user.isActive} /></div>
        </div>
      </section>

      <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard label="Total orders" value={user.totalOrders} icon={ShoppingBag} />
        <AdminStatCard label="Total spent" value={currency(user.totalSpent)} icon={Wallet} />
        <AdminStatCard label="Last purchase" value={new Date(user.lastPurchase)
  .toLocaleDateString("en-IN")} />
        <AdminStatCard label="Joined date" value={user.joinedAt || '—'} icon={CalendarDays} />
      </section>

      <section className={`${adminCardClass} mb-5`}>
        <h2 className="font-display text-lg font-semibold">Account information</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            ['User ID', user.id],
            ['Full name', user.name],
            ['Email', user.email],
            ['Phone', user.phone || '—'],
            ['Status', user.isActive],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-white/5 bg-white/[.02] p-3">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="mt-1 break-all text-sm text-slate-200">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={adminCardClass}>
        <h2 className="font-display text-lg font-semibold">Recent orders</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-3 pr-4 font-medium">Order ID</th>
                <th className="py-3 pr-4 font-medium">Package</th>
                <th className="py-3 pr-4 font-medium">Order date</th>
                <th className="py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentOrder.map((order) => (
                <tr key={order.id}>
                  <td className="py-3 pr-4 font-medium">{order.id}</td>
                  <td className="py-3 pr-4 text-slate-300">{order.items.map((item,index)=>{
                    return <div key={index} className="text-sm">
        <p className="font-medium">{item.name}</p>
        <p className="text-gray-500 text-xs">
          Quantity: {item.quantity}
        </p>
      </div>
                  })}</td>
                  <td className="py-3 pr-4 text-slate-400">

                    {new Date(
  order.date.slice(0, 23)
).toLocaleString("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
})}
                   
                  </td>
                  <td className="py-3 text-right">{currency(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {recentOrder.length === 0 && (
          <p className="py-6 text-sm text-slate-500">No recent orders.</p>
        )}
      </section>
    </AdminPageLayout>
  );
}
