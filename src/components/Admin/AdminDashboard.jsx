import axios from "axios"
 import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {fetchDashboardData,getProfileChangeRequests } from "./AdminBackendApi.js"
import AdminApi from "./AdminApi.js"

import {
  ArrowUpRight,
  CircleDollarSign,
  ClipboardList,
  Package,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  AdminPageLayout,
  AdminStatCard,
  AdminStatusBadge,
  adminCardClass,
} from './AdminPageLayout.jsx';

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


  const [pendingApprovals, setPendingApprovals] = useState(0);

  const [totalUser,setTotalUser]=useState(0);
  const [activeUser,setActiveUser]=useState(0);
  const [totalPackages, setTotalPackages] = useState(0);
const [totalOrders, setTotalOrders] = useState(0);
const [totalRevenue, setTotalRevenue] = useState(0);
const [recentOrder, setRecentOrder] = useState([]);

useEffect(()=>{
  console.log(recentOrder)  

},[recentOrder])

   const loadDashboard = async () => {
        try {
            

            const data = await fetchDashboardData();
            console.log(data)
            console.log(data.totalRevenue)
            setDashboard(data);
            setTotalPackages(data.totalPackages);
            setTotalOrders(data.totalOrders);
            setTotalRevenue(data.totalRevenue);
            setTotalUser(data.totalUser);
            setActiveUser(data.activeUser);
            setRecentOrder(data.userOrders || []);

                    const response = await getProfileChangeRequests();

const pending = response.data.filter(
  (request) => request.status === "PENDING"
);

setPendingApprovals(pending.length);

        } catch (error) {
            console.error("Dashboard error:", error);
            setError("Failed to load dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();

    }, []);


  
  


 


  if (error) {
    return (
      <AdminPageLayout title="Admin dashboard">
        <p role="alert" className="rounded-2xl bg-rose-300/10 p-4 text-sm text-rose-200">
          {error}
        </p>
      </AdminPageLayout>
    );
  }

  if (!dashboard) {
    return (
      <AdminPageLayout title="Admin dashboard" description="Loading platform overview…">
        <div className="glass-strong animate-pulse rounded-3xl p-10" />
      </AdminPageLayout>
    );
  }

 const {
  users,
  userOrders,
  
} = dashboard;


  


  return (
    <AdminPageLayout
      title="Platform overview"
      description="Revenue, users, packages, orders, and credential approvals."
    >
      <section
        aria-label="Platform statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        <AdminStatCard
          label="Total Users"
          value={totalUser}
          detail="Registered users"
          icon={Users}
        />
        <AdminStatCard
          label="Active Users"
          value={activeUser}
          detail="Accounts in good standing"
          icon={ShieldCheck}
        />
        <AdminStatCard
          label="Total Packages"
          value={totalPackages}
          detail="Available packages"
          icon={Package}
        />
        <AdminStatCard
          label="Total Orders"
          value={totalOrders}
          detail="All orders"
          icon={ClipboardList}
        />

        {console.log(recentOrder)}
        <AdminStatCard
          label="Total Revenue"
          value={currency(totalRevenue)}
          detail="Successful payments"
          icon={CircleDollarSign}
        />
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className={`${adminCardClass} min-w-0`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">Recent orders</h2>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-sm text-blue-200 hover:text-white"
            >
              View users <ArrowUpRight size={14} />
            </Link>
          </div>
          

          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-3 pr-4 font-medium">Order ID</th>
                  <th className="py-3 pr-4 font-medium">Customer</th>
                  <th className="py-3 pr-4 font-medium">Payment</th>
                  <th className="py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentOrder.map((order) => (
  <tr key={order.id}>
    <td className="py-3 pr-4 font-medium text-white">
      {order.id}
    </td>

    <td className="py-3 pr-4 text-slate-300">
      {order.userName || 'Customer'}
    </td>

    <td className="py-3 pr-4">
      <AdminStatusBadge status={order.paymentStatus} />
    </td>

    <td className="py-3 text-right">
      {currency(order.totalAmount)}
    </td>
  </tr>
))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={adminCardClass}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">Pending approvals</h2>
            <Link
              to="/admin/credential-requests"
              className="inline-flex items-center gap-1 text-sm text-blue-200 hover:text-white"
            >
              Review <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-amber-200/10 bg-amber-200/[.04] p-4">
            <div>
              <p className="text-sm text-slate-300">Credential requests waiting</p>
              <p className="mt-1 font-display text-3xl font-bold">
               {pendingApprovals}
              </p>
            </div>
            <span className="rounded-xl bg-amber-300/10 p-3 text-amber-200">
              <ShieldCheck size={20} />
            </span>
          </div>

          <div className="mt-4 space-y-3">
            
          
          </div>
        </div>
      </section>
    </AdminPageLayout>
  );
}
