import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search, Users } from 'lucide-react';
import AdminApi from './AdminApi.js';
import {fetchDashboardData} from "./AdminBackendApi.js";
import { fetchAllUsersWithStatistics,handleBlockUser,handleUnBlockUser } from "./AdminBackendApi.js";
import {
  AdminPageLayout,
  AdminStatCard,
  AdminStatusBadge,
  adminCardClass,
} from './AdminPageLayout.jsx';

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);



  const [totalUsers, setTotalUsers] = useState([]);

  const [ActiveUsers, setActiveUsers] = useState([]);
const [loading, setLoading] = useState(true);
const[active,setActive]=useState("Active")

  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [blockedUsers, SetBlockedUsers] = useState(1);

useEffect(()=>{
  console.log(allUsers)
},[allUsers])

 async function BlockOrUnblock(user){

   try {
    if (user.status === "ACTIVE") {
      await handleBlockUser(user.id);

      setAllUsers((prevUsers) =>
        prevUsers.map((item) =>
          item.id === user.id
            ? { ...item, status: "BLOCKED" }
            : item
        )
      );

    } else {
      await handleUnBlockUser(user.id);

      setAllUsers((prevUsers) =>
        prevUsers.map((item) =>
          item.id === user.id
            ? { ...item, status: "ACTIVE" }
            : item
        )
      );
    }
  } catch (error) {
    console.error("Block/Unblock failed:", error);
  }

 }
     


  useEffect(() => {
    const loadUsers = async () => {
        try {
            const data = await fetchAllUsersWithStatistics();
            const allUserData=await fetchDashboardData();
            console.log(allUserData)
            const blockedUsers=allUserData.users.filter((user)=>{
              return user.isActive=="BLOCKED"
            })
            console.log(blockedUsers)
            SetBlockedUsers(blockedUsers.length)

            setAllUsers(data);
            console.log("Users:", data);

        } catch (error) {
            console.error("Failed to fetch users:", error);
            setError("Unable to load users.");
        } finally {
            setLoading(false);
        }
    };

    loadUsers();
}, []);


useEffect(()=>{console.log(allUsers)},[allUsers])

   const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await fetchDashboardData();
            setTotalUsers(data.totalUser)



            console.log(data)

            
            setActiveUsers(data.activeUser);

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

  useEffect(() => {
    AdminApi.getUsers()
      .then(setUsers)
      .catch(() => setError('Could not load the user list.'));
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) =>
      `${user.name} ${user.email} ${user.status}`.toLowerCase().includes(query),
    );
  }, [search, users]);

  

  const activeCount = users.filter((user) => user.status === 'ACTIVE').length;
  const blockedCount = users.filter((user) => user.status === 'BLOCKED').length;

  return (
    <AdminPageLayout
      title="User management"
      description="View customer accounts, order totals, spending, and account status."
    >
      <section className="mb-5 grid gap-4 sm:grid-cols-3">
        <AdminStatCard label="Total users" value={totalUsers} detail="Registered customers" icon={Users} />
        <AdminStatCard label="Active users" value={ActiveUsers} detail="Accounts in good standing" />
        <AdminStatCard label="Blocked users" value={blockedUsers} detail="Restricted accounts" />
      </section>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-rose-300/10 p-3 text-sm text-rose-200">
          {error}
        </p>
      )}

      <section className={adminCardClass}>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold">Customers</h2>
            <p className="mt-1 text-sm text-slate-400">
              Select a customer to see their account details and order history.
            </p>
          </div>

          <label className="relative block sm:w-72">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users"
              aria-label="Search users"
              className="w-full rounded-full border border-white/10 bg-[#080d20]/70 py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-slate-600 focus:border-blue-400/50"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-3 pr-4 font-medium">User</th>
                <th className="py-3 pr-4 font-medium">Email</th>
                <th className="py-3 pr-4 font-medium">Orders</th>
                <th className="py-3 pr-4 font-medium">Total spent</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {allUsers.map((user) => (
                <tr key={user.id}>
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-400/10 font-semibold text-blue-100">
                        {user.name.charAt(0)}
                      </span>
                      <span className="font-medium text-white">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-slate-400">{user.email}</td>
                  <td className="py-4 pr-4">{user.totalOrders}</td>
                  <td className="py-4 pr-4">{currency(user.totalSpent)}</td>
                  <td className="py-4 pr-4"><AdminStatusBadge status={user.status} /></td>
                  <td className="py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => BlockOrUnblock(user)}
                        className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5"
                      >
                        {user.status === "ACTIVE" ? "Block" : "Unblock"}
                      </button>
                      <Link
                        to={`/admin/users/${user.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-blue-100 transition hover:bg-white/5"
                      >
                        View <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">No users match your search.</p>
        )}
      </section>
    </AdminPageLayout>
  );
}