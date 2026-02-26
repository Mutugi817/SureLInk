import { Database, HardDrive, Plus, Settings, ShieldAlert, Users } from "lucide-react";
import AdminStat from "./AdminStat";
import { Activity } from "react";
import { useState } from "react";

const AdminPanel = () => {
  const [users, setUsers] = useState([
    { id: 1, phone: '0712345678', mac: 'E4:D5:F1:A2', status: 'Active', plan: 'Monthly', expiry: '22 Days' },
    { id: 2, phone: '0722001122', mac: 'FF:32:00:11', status: 'Active', plan: 'Weekly', expiry: '4 Days' },
    { id: 3, phone: '0700998877', mac: 'B2:A1:C3:D4', status: 'Expired', plan: 'Daily', expiry: '0h' },
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black">Admin Dashboard</h1>
          <p className="text-slate-500 font-medium">Monitoring SureLink Njokerio</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <Settings size={20} className="text-slate-600" />
          </button>
          <button className="bg-blue-900 text-white px-6 py-4 rounded-2xl font-bold flex items-center gap-2">
            <Plus size={20} /> Add Exception
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <AdminStat icon={<Database className="text-blue-600" />} label="Total Collections" value="Ksh 42,500" />
        <AdminStat icon={<Users className="text-green-600" />} label="Active Users" value="184" />
        <AdminStat icon={<HardDrive className="text-purple-600" />} label="Bandwidth" value="840 GB" />
        <AdminStat icon={<ShieldAlert className="text-orange-600" />} label="Blocked MACs" value="12" />
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-xl font-bold flex items-center gap-2"><Activity size={24} className="text-green-600" /> Live User Monitoring</h3>
          <div className="flex gap-2">
             <button className="bg-white px-4 py-2 rounded-lg text-xs font-bold border border-slate-200">FILTER</button>
             <button className="bg-white px-4 py-2 rounded-lg text-xs font-bold border border-slate-200">EXPORT</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50/30">
                <th className="px-8 py-4">Comrade Phone</th>
                <th className="px-8 py-4">MAC Address</th>
                <th className="px-8 py-4">Plan</th>
                <th className="px-8 py-4">Expiry</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6 font-bold">{u.phone}</td>
                  <td className="px-8 py-6 text-xs font-mono text-slate-500">{u.mac}</td>
                  <td className="px-8 py-6"><span className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black">{u.plan}</span></td>
                  <td className="px-8 py-6 text-sm text-slate-600 font-medium">{u.expiry}</td>
                  <td className="px-8 py-6">
                    <span className={`text-[10px] font-black px-2 py-1 rounded ${u.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {u.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="text-slate-400 hover:text-slate-900 font-bold text-xs mr-4">VIEW</button>
                    <button className="text-red-400 hover:text-red-600 font-bold text-xs underline uppercase">Kick</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;