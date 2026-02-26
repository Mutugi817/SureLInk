import React, { useState, useEffect } from 'react';
import { Wifi, Smartphone, CheckCircle, XCircle, Loader2, Zap, Clock, Calendar } from 'lucide-react';

// API Base URL - Change this if you deploy remotely
const API_URL = 'http://localhost:5000/api';

const App = () => {
  // State Management
  const [macAddress, setMacAddress] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  
  // Payment Status: 'IDLE', 'PROCESSING', 'POLLING', 'COMPLETED', 'FAILED'
  const [paymentStatus, setPaymentStatus] = useState('IDLE');
  const [statusMessage, setStatusMessage] = useState('');

  // 1. Detect MAC Address on Mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mac = params.get('mac');
    if (mac) {
      setMacAddress(mac);
    } else {
      setMacAddress('00:00:00:00:00:00'); // Fallback/Test MAC
    }
  }, []);

  // 2. Polling Effect
  useEffect(() => {
    let intervalId;

    if (paymentStatus === 'POLLING') {
      setStatusMessage('Waiting for payment confirmation...');
      
      intervalId = setInterval(async () => {
        try {
          const response = await fetch(`${API_URL}/status/${phoneNumber}`);
          const data = await response.json();

          if (data.status === 'COMPLETED') {
            setPaymentStatus('COMPLETED');
            setStatusMessage('Payment Received! You are now connected.');
            clearInterval(intervalId);
          } else if (data.status === 'FAILED') {
            setPaymentStatus('FAILED');
            setStatusMessage('Payment was cancelled or failed.');
            clearInterval(intervalId);
          }
        } catch (error) {
          console.error('Polling error:', error);
        }
      }, 3000); // Check every 3 seconds
    }

    return () => clearInterval(intervalId);
  }, [paymentStatus, phoneNumber]);

  // Handlers
  const handleOpenModal = (pkg) => {
    setSelectedPackage(pkg);
    setPaymentStatus('IDLE');
    setStatusMessage('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setPaymentStatus('IDLE');
  };

  const initiatePayment = async () => {
    if (!phoneNumber) return alert("Please enter a phone number");
    if (!selectedPackage) return;

    setPaymentStatus('PROCESSING');

    try {
      const response = await fetch(`${API_URL}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber,
          amount: selectedPackage.amount,
          macAddress,
          packageType: selectedPackage.name
        })
      });

      const data = await response.json();

      if (data.checkoutRequestID) {
        setPaymentStatus('POLLING');
      } else {
        setPaymentStatus('FAILED');
        setStatusMessage('Failed to initiate STK Push.');
      }
    } catch (error) {
      console.error(error);
      setPaymentStatus('FAILED');
      setStatusMessage('System error. Please try again.');
    }
  };

  // Expanded Package Data with Speed Limits
  // Grouped for cleaner logic if needed, but flat array works for grid
  const packages = [
    // --- HOURLY ---
    { 
      id: 1, 
      name: 'Quick Surf', 
      price: 10, 
      duration: '1 Hour', 
      speed: '2 Mbps',
      icon: <Clock size={20} />,
      features: ['WhatsApp & Browsing', 'Speed capped at 2 Mbps'], 
      color: 'slate', 
      amount: 10 
    },
    { 
      id: 2, 
      name: 'Power Hour', 
      price: 20, 
      duration: '1 Hour', 
      speed: '5 Mbps', 
      icon: <Zap size={20} />,
      features: ['YouTube HD Ready', 'Fast Downloads (5 Mbps)'], 
      color: 'teal', 
      amount: 20 
    },

    // --- DAILY ---
    { 
      id: 3, 
      name: 'Daily Lite', 
      price: 30, 
      duration: '24 Hours', 
      speed: '2 Mbps', 
      icon: <Calendar size={20} />,
      features: ['Research & Socials', 'Reliable 2 Mbps speed'], 
      color: 'slate', 
      amount: 30 
    },
    { 
      id: 4, 
      name: 'Daily Pro', 
      price: 50, 
      duration: '24 Hours', 
      speed: '5 Mbps', 
      icon: <Zap size={20} />,
      features: ['Gaming Low Ping', 'HD Streaming', '5 Mbps Speed'], 
      color: 'gold', 
      amount: 50, 
      isBestValue: true 
    },

    // --- WEEKLY ---
    { 
      id: 5, 
      name: 'Weekly Saver', 
      price: 150, 
      duration: '7 Days', 
      speed: '3 Mbps', 
      icon: <Calendar size={20} />,
      features: ['Assignments Mode', 'Consistent 3 Mbps'], 
      color: 'slate', 
      amount: 150 
    },
    { 
      id: 6, 
      name: 'Weekly Max', 
      price: 250, 
      duration: '7 Days', 
      speed: '6 Mbps', 
      icon: <Zap size={20} />,
      features: ['Heavy Usage', 'Priority Traffic (6 Mbps)'], 
      color: 'teal', 
      amount: 250 
    },

    // --- MONTHLY ---
    { 
      id: 7, 
      name: 'Monthly Sem', 
      price: 800, 
      duration: '30 Days', 
      speed: '4 Mbps', 
      icon: <Calendar size={20} />,
      features: ['Full Semester Access', 'Stable 4 Mbps'], 
      color: 'blue', 
      amount: 800 
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* Navbar */}
      <nav className="bg-slate-900 shadow-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <span className="font-extrabold text-white text-2xl tracking-tight">
                COMRADE<span className="text-teal-400">NET</span>
              </span>
            </div>
            <div className="flex items-center space-x-3 bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
              <Wifi size={18} className="text-teal-400 animate-pulse" />
              <span className="text-slate-200 text-sm font-medium font-mono">
                {macAddress === '00:00:00:00:00:00' ? 'Scanning...' : macAddress}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Premium Campus Wi-Fi
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Reliable, high-speed internet tailored for students. <br/>
            Choose a speed plan that fits your budget.
          </p>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {packages.map((pkg) => (
            <div 
              key={pkg.id} 
              className={`bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border overflow-hidden flex flex-col relative ${
                pkg.color === 'gold' ? 'border-teal-400 ring-1 ring-teal-400 transform md:-translate-y-2' : 'border-slate-200'
              }`}
            >
              {pkg.isBestValue && (
                <div className="absolute top-0 right-0 bg-teal-500 text-xs font-bold px-3 py-1 text-white rounded-bl-lg z-10">
                  BEST VALUE
                </div>
              )}
              
              <div className="p-6 flex-grow">
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    pkg.color === 'gold' ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {pkg.name}
                  </span>
                  <div className="text-slate-400">{pkg.icon}</div>
                </div>

                <div className="mb-4">
                  <div className="flex items-baseline">
                    <span className="text-3xl font-extrabold text-slate-900">KES {pkg.amount}</span>
                  </div>
                  <p className="text-slate-500 text-sm font-medium mt-1">{pkg.duration}</p>
                </div>

                {/* Speed Indicator */}
                <div className="bg-slate-50 rounded-lg p-3 mb-6 border border-slate-100">
                  <div className="flex items-center space-x-2 text-slate-700">
                    <Zap size={16} className={pkg.amount >= 50 ? "text-teal-500" : "text-slate-400"} />
                    <span className="font-bold text-sm">Speed: {pkg.speed}</span>
                  </div>
                </div>
                
                <ul className="space-y-3 mb-6">
                  {pkg.features.map((feat, i) => (
                    <li key={i} className="flex items-start text-sm text-slate-600">
                      <CheckCircle size={16} className="text-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 pt-0 mt-auto">
                <button 
                  onClick={() => handleOpenModal(pkg)}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm transition-colors shadow-sm ${
                    pkg.color === 'gold' 
                      ? 'bg-slate-900 text-white hover:bg-slate-800' 
                      : 'bg-white text-slate-900 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Select Plan
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900 bg-opacity-70 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 relative animate-in fade-in zoom-in duration-200">
            
            <button 
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <XCircle size={24} />
            </button>

            <div className="text-center mt-2">
              <h3 className="text-xl font-bold text-slate-900">
                Confirm Purchase
              </h3>
              
              {paymentStatus === 'IDLE' && (
                <div className="mt-6">
                  <div className="bg-slate-50 p-4 rounded-xl mb-6">
                    <p className="text-slate-500 text-sm mb-1">You are paying</p>
                    <span className="font-extrabold text-3xl text-slate-900 block">KES {selectedPackage?.amount}</span>
                    <span className="text-teal-600 text-xs font-bold uppercase tracking-wide">{selectedPackage?.name} • {selectedPackage?.speed}</span>
                  </div>
                  
                  <div className="text-left">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1 mb-1 block">M-Pesa Number</label>
                    <div className="flex items-center border border-slate-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-teal-500 transition-all">
                      <span className="bg-slate-100 px-3 py-3 text-slate-500 border-r border-slate-300">
                        <Smartphone size={20} />
                      </span>
                      <input 
                        type="tel" 
                        placeholder="2547XXXXXXXX" 
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full px-4 py-3 outline-none placeholder-slate-400 text-slate-900 font-medium"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={initiatePayment}
                    className="mt-6 w-full bg-teal-600 text-white py-3.5 rounded-xl font-bold hover:bg-teal-700 transition shadow-lg shadow-teal-200"
                  >
                    Pay with M-Pesa
                  </button>
                </div>
              )}

              {paymentStatus === 'PROCESSING' && (
                <div className="mt-8 mb-4 flex flex-col items-center py-8">
                  <Loader2 className="animate-spin text-teal-600 mb-4" size={48} />
                  <p className="text-slate-600 font-medium">Sending request to phone...</p>
                </div>
              )}

              {paymentStatus === 'POLLING' && (
                <div className="mt-6 mb-4 flex flex-col items-center bg-yellow-50 p-6 rounded-xl border border-yellow-100">
                  <div className="relative mb-4">
                    <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></div>
                    <Smartphone className="relative text-yellow-600" size={32} />
                  </div>
                  <p className="text-yellow-800 font-bold mb-1">Check your phone!</p>
                  <p className="text-yellow-700 text-sm">Enter PIN to complete payment.</p>
                </div>
              )}

              {paymentStatus === 'COMPLETED' && (
                <div className="mt-6 mb-2 flex flex-col items-center bg-green-50 p-6 rounded-xl border border-green-100">
                  <div className="bg-green-100 p-3 rounded-full mb-3">
                    <CheckCircle className="text-green-600" size={32} />
                  </div>
                  <p className="text-green-800 font-bold text-lg">Connected!</p>
                  <p className="text-green-700 text-sm mt-1">{statusMessage}</p>
                </div>
              )}

              {paymentStatus === 'FAILED' && (
                <div className="mt-6 mb-2 flex flex-col items-center bg-red-50 p-6 rounded-xl border border-red-100">
                  <XCircle className="text-red-600 mb-3" size={40} />
                  <p className="text-red-800 font-bold text-lg">Transaction Failed</p>
                  <p className="text-red-700 text-sm mt-1 text-center">{statusMessage}</p>
                  <button 
                    onClick={() => setPaymentStatus('IDLE')}
                    className="mt-4 text-sm text-teal-600 font-bold hover:text-teal-800 underline"
                  >
                    Try Again
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-10 text-center border-t border-slate-800">
        <p className="text-sm">&copy; 2024 Comrade Net. Engineered for Stability.</p>
      </footer>
    </div>
  );
};

export default App;