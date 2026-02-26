import React, { useState, useEffect, useCallback } from 'react';
import { 
  Wifi, 
  Lock, 
  User, 
  LogOut, 
  Clock, 
  Zap, 
  ShieldCheck, 
  ChevronRight, 
  CheckCircle,
  AlertTriangle,
  LayoutDashboard,
  Users,
  CreditCard
} from 'lucide-react';

/**
 * MERN CONFIGURATION & CONSTANTS
 */
const API_BASE = 'http://localhost:5000/api'; // Change to your deployed backend URL

const PACKAGES = [
  { id: 1, name: 'Quick Surf', amount: 10, hours: 1, speed: '2 Mbps', icon: <Clock className="w-5 h-5" /> },
  { id: 2, name: 'Power Hour', amount: 20, hours: 1, speed: '5 Mbps', icon: <Zap className="w-5 h-5" /> },
  { id: 3, name: 'Daily Lite', amount: 30, hours: 24, speed: '2 Mbps', icon: <Clock className="w-5 h-5" /> },
  { id: 4, name: 'Daily Pro', amount: 50, hours: 24, speed: '5 Mbps', icon: <Zap className="w-5 h-5" />, bestValue: true },
  { id: 5, name: 'Weekly Saver', amount: 150, hours: 168, speed: '3 Mbps', icon: <ShieldCheck className="w-5 h-5" /> },
  { id: 6, name: 'Weekly Max', amount: 250, hours: 168, speed: '6 Mbps', icon: <Zap className="w-5 h-5" /> }
];

export default function App2() {
  // --- STATE MANAGEMENT ---
  const [view, setView] = useState('auth'); // 'home', 'auth', 'admin'
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  
  const [timeLeft, setTimeLeft] = useState(null);
  const [allUsers, setAllUsers] = useState([]); // Admin view state
  const [loading, setLoading] = useState(false);

  // --- AUTHENTICATION ACTIONS ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const email = e.target.email.value;
    const password = e.target.password.value;

    // Simulated MERN API Call
    setTimeout(() => {
      // Mocking a successful DB response
      const mockUser = { 
        id: 'user_123', 
        email, 
        role: email.includes('admin') ? 'admin' : 'customer',
        expiry: Date.now() + 3600000 // 1 hour default session for demo
      };
      const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI...';
      
      setUser(mockUser);
      setToken(mockToken);
      localStorage.setItem('user', JSON.stringify(mockUser));
      localStorage.setItem('token', mockToken);
      setView('home');
      setLoading(false);
    }, 1000);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.clear();
    setView('home');
  };

  // --- COUNTDOWN TIMER LOGIC ---
  const calculateTimeLeft = useCallback(() => {
    if (!user || !user.expiry) return null;
    const difference = user.expiry - Date.now();
    if (difference <= 0) return 0;
    
    return {
      h: Math.floor(difference / (1000 * 60 * 60)),
      m: Math.floor((difference / 1000 / 60) % 60),
      s: Math.floor((difference / 1000) % 60)
    };
  }, [user]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [calculateTimeLeft]);

  // --- ADMIN ACTIONS ---
  const fetchUsers = () => {
    // In MERN, this would be: axios.get(`${API_BASE}/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
    setAllUsers([
      { id: '1', email: 'admin@comrade.net', role: 'admin', expiry: null },
      { id: '2', email: 'student1@campus.edu', role: 'customer', expiry: Date.now() + 500000 },
      { id: '3', email: 'student2@campus.edu', role: 'customer', expiry: null },
    ]);
  };

  useEffect(() => {
    if (view === 'admin') fetchUsers();
  }, [view]);

  // --- RENDER HELPERS ---
  const Nav = () => (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <h1 className="text-white font-black text-xl tracking-tighter cursor-pointer" onClick={() => setView('home')}>
            COMRADE<span className="text-teal-400">NET</span>
          </h1>
          <div className="hidden md:flex space-x-4 text-sm font-medium">
            <button onClick={() => setView('home')} className="text-slate-300 hover:text-white transition">Packages</button>
            {user?.role === 'admin' && (
              <button onClick={() => setView('admin')} className="text-teal-400 hover:text-teal-300 transition flex items-center">
                <LayoutDashboard className="w-4 h-4 mr-1" /> Dashboard
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {timeLeft !== null && timeLeft !== 0 && (
            <div className="bg-teal-500/10 border border-teal-500/20 px-3 py-1 rounded-full flex items-center space-x-2">
              <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
              <span className="text-teal-400 font-mono text-xs font-bold">
                {String(timeLeft.h).padStart(2, '0')}:{String(timeLeft.m).padStart(2, '0')}:{String(timeLeft.s).padStart(2, '0')}
              </span>
            </div>
          )}

          {!user ? (
            <button onClick={() => setView('auth')} className="bg-white text-slate-900 px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-100 transition">
              Sign In
            </button>
          ) : (
            <div className="flex items-center space-x-3 border-l border-slate-800 pl-4 ml-4">
              <span className="text-slate-400 text-sm hidden sm:block">{user.email}</span>
              <button onClick={handleLogout} className="text-slate-400 hover:text-white transition">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Nav />

      {/* VIEW: HOME (PACKAGES) */}
      {view === 'home' && (
        <div className="max-w-7xl mx-auto px-4 py-12">
          <header className="mb-12 text-center">
            <h2 className="text-4xl font-bold mb-4 tracking-tight">Premium Campus Connectivity</h2>
            <p className="text-slate-500 max-w-xl mx-auto">High-speed browsing capped to ensure stability for all 400+ concurrent students.</p>
            {timeLeft === 0 && (
              <div className="mt-6 inline-flex items-center bg-red-50 text-red-700 px-4 py-2 rounded-full border border-red-100 font-bold text-sm animate-bounce">
                <AlertTriangle className="w-4 h-4 mr-2" /> No Active Package Found
              </div>
            )}
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {PACKAGES.map((pkg) => (
              <div key={pkg.id} className={`bg-white p-6 rounded-2xl shadow-sm border transition-all hover:shadow-xl flex flex-col ${pkg.bestValue ? 'border-teal-400 ring-4 ring-teal-50 shadow-teal-100 -translate-y-1' : 'border-slate-200'}`}>
                <div className="flex justify-between items-start mb-6">
                  <div className={`p-3 rounded-xl ${pkg.bestValue ? 'bg-teal-50 text-teal-600' : 'bg-slate-100 text-slate-500'}`}>
                    {pkg.icon}
                  </div>
                  {pkg.bestValue && <span className="text-[10px] font-black bg-teal-500 text-white px-2 py-1 rounded-md uppercase tracking-widest">Best Value</span>}
                </div>
                <h3 className="font-bold text-xl mb-1">{pkg.name}</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-2xl font-black">KES {pkg.amount}</span>
                  <span className="text-slate-400 text-sm ml-2">/ {pkg.hours >= 24 ? `${pkg.hours/24} day` : `${pkg.hours} hr`}</span>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 mb-6 flex items-center space-x-2">
                  <Wifi className="w-4 h-4 text-teal-500" />
                  <span className="text-sm font-bold text-slate-700">Speed Cap: {pkg.speed}</span>
                </div>
                <ul className="space-y-3 mb-8 flex-grow">
                  <li className="flex items-center text-sm text-slate-500"><CheckCircle className="w-4 h-4 text-teal-500 mr-2" /> Single Device</li>
                  <li className="flex items-center text-sm text-slate-500"><CheckCircle className="w-4 h-4 text-teal-500 mr-2" /> Optimized for YouTube</li>
                </ul>
                <button className={`w-full py-4 rounded-xl font-bold transition flex items-center justify-center space-x-2 ${pkg.bestValue ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'}`}>
                  <span>Buy Access</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW: AUTH (LOGIN/SIGNUP) */}
      {view === 'auth' && (
        <div className="max-w-md mx-auto py-24 px-4">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
            <div className="flex bg-slate-50">
              <button 
                onClick={() => setAuthMode('login')}
                className={`flex-1 py-4 font-bold text-sm ${authMode === 'login' ? 'bg-white text-teal-600' : 'text-slate-400'}`}
              >Sign In</button>
              <button 
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-4 font-bold text-sm ${authMode === 'signup' ? 'bg-white text-teal-600' : 'text-slate-400'}`}
              >Sign Up</button>
            </div>
            <form onSubmit={handleLogin} className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Email Address</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input name="email" type="email" required className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition" placeholder="student@campus.edu" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                  <input name="password" type="password" required className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition" placeholder="••••••••" />
                </div>
              </div>
              <button disabled={loading} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition disabled:opacity-50">
                {loading ? 'Authenticating...' : authMode === 'login' ? 'Enter Portal' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* VIEW: ADMIN DASHBOARD */}
      {view === 'admin' && (
        <div className="max-w-7xl mx-auto px-4 py-12 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-black tracking-tight text-slate-900">Admin Operations</h2>
              <p className="text-slate-500">Managing access for 40Mbps infrastructure.</p>
            </div>
            <div className="flex space-x-3">
              <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm text-center min-w-[120px]">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Active Users</div>
                <div className="text-2xl font-black text-teal-600">{allUsers.filter(u => u.expiry > Date.now()).length}</div>
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm text-center min-w-[120px]">
                <div className="text-[10px] font-bold text-slate-400 uppercase">System Load</div>
                <div className="text-2xl font-black text-slate-900">18%</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                    <th className="px-8 py-5">User Account</th>
                    <th className="px-8 py-5">Privilege</th>
                    <th className="px-8 py-5">Connectivity</th>
                    <th className="px-8 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {allUsers.map((u) => {
                    const isActive = u.expiry && u.expiry > Date.now();
                    return (
                      <tr key={u.id} className="hover:bg-slate-50 transition">
                        <td className="px-8 py-6">
                          <div className="font-bold text-slate-900">{u.email}</div>
                          <div className="text-xs text-slate-400">UUID: {u.id}</div>
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-2 py-1 rounded text-[10px] font-black uppercase ${u.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-600'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          {isActive ? (
                            <span className="flex items-center text-teal-600 text-xs font-bold">
                              <CheckCircle className="w-3 h-3 mr-1" /> Authorized
                            </span>
                          ) : (
                            <span className="flex items-center text-slate-300 text-xs font-bold">
                              <AlertTriangle className="w-3 h-3 mr-1" /> No Access
                            </span>
                          )}
                        </td>
                        <td className="px-8 py-6 text-right space-x-2">
                          <button className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition text-slate-400 hover:text-teal-600">
                            <CreditCard className="w-4 h-4" />
                          </button>
                          <button className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition text-slate-400 hover:text-slate-900">
                            <Users className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
