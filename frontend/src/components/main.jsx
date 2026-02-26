import React, { useState, useEffect, useMemo } from 'react';
import { 
  Wifi, Smartphone, Laptop, ShieldCheck, Clock, Zap, BarChart3, 
  Settings, LogOut, Plus, Tv, Users, ChevronRight, Activity, 
  Database, HardDrive, CreditCard, ShieldAlert, Info, Menu, X
} from 'lucide-react';

const App1 = () => {
  const [page, setPage] = useState('portal'); // portal, dashboard, admin
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [session, setSession] = useState(null); // Persistent user session

  // Simulation: Check for persistent session on load
  useEffect(() => {
    const savedSession = localStorage.getItem('bridgenet_session');
    if (savedSession) {
      setSession(JSON.parse(savedSession));
      setPage('dashboard');
    }
  }, []);

  const handleLogin = (userData) => {
    setSession(userData);
    localStorage.setItem('bridgenet_session', JSON.stringify(userData));
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('bridgenet_session');
    setSession(null);
    setPage('portal');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-green-100 selection:text-green-900">
      {/* Dynamic Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setPage('portal')}>
              <div className="bg-green-600 p-1.5 rounded-lg shadow-lg shadow-green-200">
                <Wifi className="text-white" size={20} />
              </div>
              <span className="text-xl font-black tracking-tighter text-slate-800">BRIDGE<span className="text-green-600">NET</span></span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
              <button onClick={() => setPage('portal')} className={page === 'portal' ? 'text-green-600' : ''}>Home</button>
              {session && <button onClick={() => setPage('dashboard')} className={page === 'dashboard' ? 'text-green-600' : ''}>Dashboard</button>}
              <button onClick={() => setPage('admin')} className={page === 'admin' ? 'text-green-600' : ''}>Admin</button>
              {session ? (
                <button onClick={handleLogout} className="bg-slate-100 px-4 py-2 rounded-full hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2">
                  <LogOut size={16} /> Logout
                </button>
              ) : (
                <button onClick={() => setPage('portal')} className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 shadow-md">Get Connected</button>
              )}
            </div>

            {/* Mobile Toggle */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)}>{isMenuOpen ? <X /> : <Menu />}</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="transition-all duration-300">
        {page === 'portal' && <CaptivePortal onLogin={handleLogin} />}
        {page === 'dashboard' && <UserDashboard session={session} onLogout={handleLogout} />}
        {page === 'admin' && <AdminPanel onBack={() => setPage('dashboard')} />}
      </main>

      <Footer />
    </div>
  );
};

// --- COMPONENT: CAPTIVE PORTAL ---
const CaptivePortal = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [customValue, setCustomValue] = useState(1);
  const [customType, setCustomType] = useState('hours'); // hours or mbs

  const packages = [
    { id: 1, name: 'Flash Hour', time: '1 Hour', price: 10, speed: '2Mbps', desc: 'Perfect for quick research or checking emails.' },
    { id: 2, name: 'Comrade Day', time: '24 Hours', price: 30, speed: '3Mbps + Burst', desc: 'Unlimited browsing for a full 24-hour cycle.', popular: true },
    { id: 3, name: 'Study Week', time: '7 Days', price: 150, speed: '4Mbps + Burst', desc: 'Stable connection for a busy academic week.' },
    { id: 4, name: 'The Monthy Master', time: '30 Days', price: 500, speed: '5Mbps + Burst', desc: 'Heavy lifting for movies, gaming, and online classes.' },
  ];

  const calculateCustomPrice = () => {
    if (customType === 'hours') return customValue * 5;
    return Math.ceil(customValue / 100) * 2;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-bold">
            <Activity size={16} /> Now live in Njokerio Hostels
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none text-slate-900">
            Unlimited Data <br/><span className="text-green-600">For Every Comrade.</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-lg">
            High-speed hostel Wi-Fi starting from 10 Bob. No throttling, no complicated logins. Just pay and play.
          </p>
          <div className="flex items-center gap-6 pt-4">
             <div className="flex -space-x-3">
               {[1,2,3,4].map(i => <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200" />)}
             </div>
             <p className="text-sm font-medium text-slate-500"><span className="text-slate-900 font-bold">50+ Comrades</span> connected today</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-2xl shadow-slate-200 border border-slate-100">
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-1">Get Started</h3>
            <p className="text-slate-400 text-sm">Enter phone once, access for a month.</p>
          </div>

          <div className="space-y-6">
            <div className="relative">
               <input 
                type="tel" 
                placeholder="M-Pesa Number (07...)"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-green-500 focus:ring-0 transition-all font-bold text-lg outline-none"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {packages.map(pkg => (
                <button 
                  key={pkg.id}
                  onClick={() => setSelectedPackage(pkg)}
                  className={`p-5 rounded-3xl border-2 text-left transition-all relative overflow-hidden group ${
                    selectedPackage?.id === pkg.id ? 'border-green-600 bg-green-50/50' : 'border-slate-100 hover:border-green-200'
                  }`}
                >
                  {pkg.popular && <div className="absolute top-0 right-0 bg-green-600 text-white text-[8px] font-black px-2 py-1 rounded-bl-lg">POPULAR</div>}
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{pkg.time}</p>
                  <p className="text-xl font-black text-slate-800">Ksh {pkg.price}</p>
                  <p className="text-xs font-medium text-slate-500 mt-2 line-clamp-1">{pkg.desc}</p>
                </button>
              ))}
            </div>

            {/* Custom Calculator */}
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                 <h4 className="text-sm font-bold uppercase tracking-widest text-slate-500">Custom Plan</h4>
                 <div className="flex bg-white p-1 rounded-lg border border-slate-200">
                    <button onClick={() => setCustomType('hours')} className={`px-3 py-1 text-[10px] font-bold rounded ${customType === 'hours' ? 'bg-slate-900 text-white' : ''}`}>HOURS</button>
                    <button onClick={() => setCustomType('mbs')} className={`px-3 py-1 text-[10px] font-bold rounded ${customType === 'mbs' ? 'bg-slate-900 text-white' : ''}`}>MBs</button>
                 </div>
              </div>
              <input 
                type="range" min="1" max={customType === 'hours' ? 720 : 10000} step={customType === 'hours' ? 1 : 100}
                className="w-full accent-green-600 mb-4"
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
              />
              <div className="flex justify-between items-center font-black">
                <span className="text-2xl">{customValue} {customType}</span>
                <span className="text-green-600">Ksh {calculateCustomPrice()}</span>
              </div>
            </div>

            <button 
              onClick={() => onLogin({ phone, package: selectedPackage?.name || 'Custom' })}
              className="w-full bg-green-600 text-white py-5 rounded-3xl font-black text-lg shadow-xl shadow-green-200 hover:bg-green-700 active:scale-95 transition-all"
            >
              PAY & ACTIVATE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- COMPONENT: USER DASHBOARD ---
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
          <p className="text-slate-500 font-medium">Session Active for {session.phone}</p>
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
          <div className="bg-slate-900 text-white rounded-[40px] p-8 relative overflow-hidden">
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
               <li className="flex gap-3"><ChevronRight className="text-green-500 shrink-0" size={16} /> <span>BridgeNet doesn't require a VPN for security.</span></li>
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

// --- COMPONENT: ADMIN PANEL ---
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
          <p className="text-slate-500 font-medium">Monitoring Njokerio Node Alpha</p>
        </div>
        <div className="flex gap-4">
          <button className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
            <Settings size={20} className="text-slate-600" />
          </button>
          <button className="bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold flex items-center gap-2">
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

// --- HELPERS ---
const Stat = ({ label, value }) => (
  <div>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-lg font-black">{value}</p>
  </div>
);

const DeviceCard = ({ icon, label, mac, status }) => (
  <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center justify-between">
    <div className="flex items-center gap-4">
       <div className="p-4 bg-slate-50 rounded-2xl">{icon}</div>
       <div>
         <p className="font-black text-sm">{label}</p>
         <p className="text-xs font-mono text-slate-400 uppercase tracking-tight">{mac}</p>
       </div>
    </div>
    <span className={`text-[10px] font-black px-3 py-1 rounded-full ${status === 'Connected' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{status.toUpperCase()}</span>
  </div>
);

const AdminStat = ({ icon, label, value }) => (
  <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-6">
     <div className="p-4 bg-slate-50 rounded-2xl scale-110">{icon}</div>
     <div>
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
       <p className="text-2xl font-black">{value}</p>
     </div>
  </div>
);

const Footer = () => (
  <footer className="bg-white border-t border-slate-200 py-20">
    <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-12">
      <div className="col-span-1 md:col-span-2 space-y-6">
        <div className="flex items-center gap-2">
          <div className="bg-green-600 p-1 rounded-md"><Wifi size={16} className="text-white" /></div>
          <span className="text-xl font-black">BRIDGE<span className="text-green-600">NET</span></span>
        </div>
        <p className="text-slate-500 text-sm max-w-sm">
          Bridging the digital gap for university students in Njoro. High performance, low cost, comrade friendly.
        </p>
      </div>
      <div>
        <h4 className="font-bold mb-4 uppercase text-[10px] tracking-widest text-slate-400">Quick Links</h4>
        <ul className="space-y-2 text-sm text-slate-600 font-medium">
          <li>Home Portal</li>
          <li>Usage Dashboard</li>
          <li>System Status</li>
          <li>Terms of Service</li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold mb-4 uppercase text-[10px] tracking-widest text-slate-400">Support</h4>
        <p className="text-sm text-slate-600 font-medium mb-4">Hostel Wing B, Room 42, Njokerio</p>
        <button className="bg-green-100 text-green-700 px-4 py-2 rounded-xl text-xs font-bold">WHATSAPP US</button>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-4 mt-20 pt-8 border-t border-slate-100 text-center text-[10px] font-black text-slate-400 uppercase tracking-[4px]">
      © 2026 BRIDGENET CONNECT • BY COMRADES FOR COMRADES
    </div>
  </footer>
);

export default App1;