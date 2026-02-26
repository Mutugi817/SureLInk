import { useEffect } from "react";
import { useState } from "react";
import Stat from "./Stat";
import DeviceCard from "./DeviceCard";
import { ChevronRight, Clock, Info, Laptop, LogOut, Smartphone } from "lucide-react";

const UserDashboard = ({ session, onLogout }) => {
  const [timeLeft, setTimeLeft] = useState(86400); // 24 hours in seconds for demo

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Welcome back, Comrade</h1>
          {/* <p className="text-slate-500 font-medium">Session Active for {session.phone}</p> */}
          <p className="text-slate-500 font-medium">Session Active for {session}</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
             <div className="p-3 bg-green-50 text-green-600 rounded-2xl"><Clock size={24} /></div>
             <div>
               <p className="text-[10px] font-black text-slate-400 uppercase">Remaining</p>
               <p className="text-lg font-black">{formatTime(timeLeft)}</p>
             </div>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-blue-900 text-white rounded-[40px] p-8 relative overflow-hidden">
             <div className="relative z-10">
               <p className="text-green-400 font-bold mb-2">Network Status: Online</p>
               <h2 className="text-3xl font-black mb-8">You're enjoying High Speed 5G</h2>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <Stat label="Used" value="4.2 GB" />
                  <Stat label="Speed" value="5.1 Mbps" />
                  <Stat label="Ping" value="12ms" />
                  <Stat label="Devices" value="1/2" />
               </div>
             </div>
             <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-green-500/20 blur-[100px] rounded-full" />
          </div>

          <div className="grid md:grid-cols-2 gap-8">
             <DeviceCard icon={<Smartphone className="text-blue-500" />} label="Mobile Phone" mac="74:E1:..:82" status="Connected" />
             <DeviceCard icon={<Laptop className="text-slate-400" />} label="Laptop Slot" mac="Unlinked" status="Ready" />
          </div>
        </div>

        <div className="space-y-8">
           <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
             <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Info size={20} className="text-green-600" /> Helpful Tips</h3>
             <ul className="space-y-4 text-sm text-slate-600">
               <li className="flex gap-3"><ChevronRight className="text-green-500 shrink-0" size={16} /> <span>Refresh this page to see latest usage statistics.</span></li>
               <li className="flex gap-3"><ChevronRight className="text-green-500 shrink-0" size={16} /> <span>Don't share your password; your speed will drop!</span></li>
               <li className="flex gap-3"><ChevronRight className="text-green-500 shrink-0" size={16} /> <span>SureLink doesn't require a VPN for security.</span></li>
             </ul>
           </div>
           
           <button onClick={onLogout} className="w-full bg-red-50 text-red-600 py-4 rounded-3xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-colors">
              <LogOut size={18} /> Logout Session
           </button>
        </div>
      </div>
    </div>
  );
};


export default UserDashboard; 