import React, { useState, useEffect } from 'react';
import { Wifi, Smartphone, Clock, Shield, LogOut, User, CheckCircle, AlertCircle, Zap } from 'lucide-react';

// --- CONFIG ---
const API_URL = 'http://localhost:5000/api';

// --- SUB-COMPONENTS ---

const Alert = ({ type, message }) => (
  <div className={`p-4 rounded-lg mb-4 flex items-center ${type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
    {type === 'error' ? <AlertCircle className="w-5 h-5 mr-2" /> : <CheckCircle className="w-5 h-5 mr-2" />}
    {message}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const baseStyle = "w-full py-3 rounded-lg font-bold transition-all transform hover:scale-[1.02] flex justify-center items-center";
  const variants = {
    primary: "bg-green-700 text-white hover:bg-green-800 shadow-lg",
    secondary: "bg-purple-700 text-white hover:bg-purple-800 shadow-lg",
    outline: "border-2 border-gray-300 text-gray-700 hover:border-green-600 hover:text-green-600",
    danger: "bg-red-600 text-white hover:bg-red-700"
  };
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );
};

// --- MAIN APP COMPONENT ---

export default function App() {
  const [view, setView] = useState('landing'); // landing, login, register, dashboard, admin
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form States
  const [formData, setFormData] = useState({ phone: '', password: '', username: '' });
  
  // Dashboard Data
  const [timeLeft, setTimeLeft] = useState(0);
  const [usersList, setUsersList] = useState([]);

  // Mock checking local storage on load
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // In a real app, verify token with backend here
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser) {
        setUser(storedUser);
        setView(storedUser.role === 'admin' ? 'admin' : 'dashboard');
      }
    }
  }, []);

  // Timer Logic
  useEffect(() => {
    if (user && user.expiry) {
      const interval = setInterval(() => {
        const now = new Date().getTime();
        const expiryDate = new Date(user.expiry).getTime();
        const distance = expiryDate - now;
        
        if (distance < 0) {
          setTimeLeft(0);
        } else {
          setTimeLeft(distance);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // --- ACTIONS ---

  const handleAuth = async (isLogin) => {
    setLoading(true);
    setError('');
    
    // Simulating API Call
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      // MOCK FETCH for demonstration:
      // const res = await fetch(`${API_URL}${endpoint}`, { method: 'POST', body: JSON.stringify(formData) ... });
      
      // MOCK RESPONSE
      setTimeout(() => {
        const mockUser = {
          id: '123',
          username: formData.username || 'Comrade User',
          phone: formData.phone,
          role: formData.phone === '0700000000' ? 'admin' : 'student', // Admin backdoor for demo
          expiry: new Date(Date.now() - 100000).toISOString() // Start expired
        };
        
        localStorage.setItem('token', 'mock-jwt-token');
        localStorage.setItem('user', JSON.stringify(mockUser));
        setUser(mockUser);
        setView(mockUser.role === 'admin' ? 'admin' : 'dashboard');
        setLoading(false);
      }, 1000);

    } catch (err) {
      setError('Connection Error');
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('landing');
  };

  const handlePayment = (pkg) => {
    if (!user) {
        setView('login');
        return;
    }
    setLoading(true);
    // Simulate STK Push
    setTimeout(() => {
        setSuccess(`STK Push sent to ${user.phone}. Enter PIN to confirm.`);
        setLoading(false);
        
        // Simulate Webhook success after 3s
        setTimeout(() => {
            const newExpiry = new Date(Date.now() + pkg.duration * 60 * 60 * 1000).toISOString();
            const updatedUser = { ...user, expiry: newExpiry };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setSuccess('Payment Received! You are now connected.');
            setTimeLeft(pkg.duration * 60 * 60 * 1000);
        }, 4000);
    }, 1500);
  };

  const formatTime = (ms) => {
    if (ms <= 0) return "Expired";
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  };

  // --- VIEWS ---

  const LandingView = () => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-purple-900 text-white p-6">
      <div className="text-center mb-12 animate-fade-in-up">
        <Wifi className="w-24 h-24 mx-auto mb-6 text-green-300" />
        <h1 className="text-5xl font-extrabold mb-4 tracking-tight">COMRADE NET</h1>
        <p className="text-xl text-green-200">Egerton's Premier High-Speed Wi-Fi Zone</p>
        <div className="mt-4 flex gap-2 justify-center text-sm font-mono bg-black/30 p-2 rounded-full inline-block px-6">
            <span className="text-green-400">● 40Mbps Gateway</span>
            <span className="text-purple-400">● VLAN Secure</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition cursor-pointer" onClick={() => setView('login')}>
          <h2 className="text-2xl font-bold mb-2">Existing User?</h2>
          <p className="text-gray-300 mb-6">Login to check your balance or extend connection.</p>
          <Button variant="primary">Login</Button>
        </div>
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition cursor-pointer" onClick={() => setView('register')}>
          <h2 className="text-2xl font-bold mb-2">New Comrade?</h2>
          <p className="text-gray-300 mb-6">Register your device and get connected instantly.</p>
          <Button variant="secondary">Register Device</Button>
        </div>
      </div>
    </div>
  );

  const AuthView = ({ type }) => (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-2 text-green-900">{type === 'login' ? 'Welcome Back' : 'Join Network'}</h2>
        <p className="text-center text-gray-500 mb-8">Enter your details to proceed</p>
        
        {error && <Alert type="error" message={error} />}

        <div className="space-y-4">
            {type === 'register' && (
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input 
                    type="text" 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                    placeholder="e.g. NjoroOne"
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                />
                </div>
            )}
            
            <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number (M-Pesa)</label>
            <div className="relative">
                <Smartphone className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input 
                    type="tel" 
                    className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                    placeholder="07..."
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
            </div>
            </div>

            <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
                type="password" 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="••••••••"
                onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
            </div>

            <Button onClick={() => handleAuth(type === 'login')} disabled={loading}>
                {loading ? 'Processing...' : (type === 'login' ? 'Sign In' : 'Create Account')}
            </Button>
        </div>

        <p className="mt-6 text-center text-gray-600 cursor-pointer hover:underline" onClick={() => setView(type === 'login' ? 'register' : 'login')}>
            {type === 'login' ? "Don't have an account? Register" : "Already have an account? Login"}
        </p>
        <p className="mt-2 text-center text-gray-400 text-sm cursor-pointer" onClick={() => setView('landing')}>Back to Home</p>
      </div>
    </div>
  );

  const PackageCard = ({ title, price, speed, speedDesc, duration, popular }) => (
    <div className={`relative bg-white rounded-xl shadow-md overflow-hidden border-2 ${popular ? 'border-purple-500 transform scale-105 z-10' : 'border-gray-100'} hover:shadow-xl transition-all`}>
      {popular && <div className="absolute top-0 right-0 bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">BEST VALUE</div>}
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800">{title}</h3>
        <div className="flex items-baseline mt-2">
            <span className="text-3xl font-extrabold text-green-700">KES {price}</span>
            <span className="ml-1 text-gray-500">/{duration}h</span>
        </div>
        <div className="my-4 border-t border-gray-100 pt-4 space-y-2">
            <div className="flex items-center text-gray-600">
                <Zap className="w-4 h-4 mr-2 text-yellow-500" />
                <span className="font-semibold">{speed} Speed</span>
            </div>
            <p className="text-xs text-gray-400">{speedDesc}</p>
        </div>
        <Button 
            variant={popular ? 'primary' : 'outline'} 
            onClick={() => handlePayment({ duration, price, speed })}
            disabled={loading}
        >
            {loading ? 'Sending...' : 'Purchase'}
        </Button>
      </div>
    </div>
  );

  const DashboardView = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-green-800 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Wifi className="w-8 h-8 text-green-300" />
              <span className="ml-2 font-bold text-xl hidden md:block">Comrade Net</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{user?.username}</p>
                <p className="text-xs text-green-300">{user?.phone}</p>
              </div>
              <button onClick={handleLogout} className="p-2 rounded-full hover:bg-green-700 transition">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Status */}
      <div className="bg-green-800 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-center">
           {success && <Alert type="success" message={success} />}
           <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 inline-block border border-white/20">
                <p className="text-green-200 text-sm uppercase tracking-wider mb-1">Connection Status</p>
                <h2 className={`text-4xl font-mono font-bold ${timeLeft > 0 ? 'text-white' : 'text-red-300'}`}>
                    {formatTime(timeLeft)}
                </h2>
                {timeLeft === 0 && <p className="text-red-200 text-sm mt-2">Please purchase a package to browse.</p>}
           </div>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 pb-20">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 pl-2">Select a Bundle</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <PackageCard 
                title="Quick Fix" 
                price="10" 
                duration={1} 
                speed="2Mbps" 
                speedDesc="Good for chats & light browsing" 
            />
            <PackageCard 
                title="Daily Lite" 
                price="30" 
                duration={24} 
                speed="2Mbps" 
                speedDesc="Social media & Emails (Economical)" 
            />
            <PackageCard 
                title="Daily Pro" 
                price="50" 
                duration={24} 
                speed="5Mbps" 
                speedDesc="HD Video & Zoom Classes" 
                popular={true}
            />
            <PackageCard 
                title="Weekly Flex" 
                price="150" 
                duration={168} 
                speed="3Mbps" 
                speedDesc="Balanced speed for the whole week" 
            />
        </div>
      </div>
    </div>
  );

  const AdminView = () => (
    <div className="min-h-screen bg-gray-100 p-8">
        <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                <Button onClick={handleLogout} className="w-auto px-6" variant="danger">Logout</Button>
            </div>
            
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-6 border-b border-gray-200">
                    <h2 className="text-xl font-semibold">User Management</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            <tr>
                                <td className="px-6 py-4 whitespace-nowrap">John Doe</td>
                                <td className="px-6 py-4 whitespace-nowrap">0712345678</td>
                                <td className="px-6 py-4 whitespace-nowrap"><span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Active</span></td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <button className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                                    <button className="text-red-600 hover:text-red-900">Ban</button>
                                </td>
                            </tr>
                             <tr>
                                <td className="px-6 py-4 whitespace-nowrap">Jane Smith</td>
                                <td className="px-6 py-4 whitespace-nowrap">0722000000</td>
                                <td className="px-6 py-4 whitespace-nowrap"><span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Expired</span></td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <button className="text-green-600 hover:text-green-900 font-bold" onClick={() => alert('Granting free access...')}>Grant Free 1hr</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="font-sans text-gray-900">
      {view === 'landing' && <LandingView />}
      {view === 'login' && <AuthView type="login" />}
      {view === 'register' && <AuthView type="register" />}
      {view === 'dashboard' && <DashboardView />}
      {view === 'admin' && <AdminView />}
    </div>
  );
}