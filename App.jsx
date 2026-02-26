import React, { useState, useEffect } from 'react';
import { Wifi, Smartphone, CheckCircle, XCircle, Loader2 } from 'lucide-react';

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

  // Package Data
  const packages = [
    { id: 1, name: 'Quick Fix', price: 10, duration: '1 Hour', features: ['Unlimited Bandwidth', 'YouTube 1080p Ready'], color: 'green', amount: 10 },
    { id: 2, name: 'All Nighter', price: 30, duration: '24 Hours', features: ['Unlimited Bandwidth', 'Gaming Low Ping', 'No Device Limit'], color: 'gold', amount: 30, isBestValue: true },
    { id: 3, name: 'Weekly Grind', price: 150, duration: '7 Days', features: ['Continuous Connectivity', 'Priority Support'], color: 'green', amount: 150 }
  ];

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800">
      
      {/* Navbar */}
      <nav className="bg-[#006A4E] shadow-lg">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="font-bold text-white text-xl tracking-wider">
                COMRADE<span className="text-[#F2A900]">CONNECT</span>
              </span>
            </div>
            <div className="flex items-center space-x-2 text-gray-200 text-sm font-medium">
              <Wifi size={18} />
              <span>{macAddress === '00:00:00:00:00:00' ? 'Detecting Device...' : macAddress}</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
            High-Speed Campus Wi-Fi
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            Affordable internet for assignments, research, and chill. Instant activation via M-Pesa.
          </p>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {packages.map((pkg) => (
            <div 
              key={pkg.id} 
              className={`bg-white rounded-xl shadow-xl overflow-hidden transform transition duration-300 hover:scale-105 relative ${
                pkg.color === 'gold' ? 'border-t-4 border-[#F2A900] scale-105 z-10' : 'border-t-4 border-[#006A4E]'
              }`}
            >
              {pkg.isBestValue && (
                <div className="absolute top-0 right-0 bg-[#F2A900] text-xs font-bold px-3 py-1 text-white rounded-bl-lg">
                  BEST VALUE
                </div>
              )}
              <div className="p-8 text-center">
                <div className={`uppercase tracking-wide text-sm font-bold ${pkg.color === 'gold' ? 'text-[#F2A900]' : 'text-[#006A4E]'}`}>
                  {pkg.name}
                </div>
                <div className="mt-2 text-4xl font-extrabold text-gray-900">
                  KES {pkg.price}
                </div>
                <p className="mt-2 text-gray-500">{pkg.duration}</p>
                
                <ul className="mt-6 text-sm text-gray-600 space-y-3">
                  {pkg.features.map((feat, i) => (
                    <li key={i} className="flex items-center justify-center space-x-2">
                      <CheckCircle size={16} className="text-green-500" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button 
                  onClick={() => handleOpenModal(pkg)}
                  className={`mt-8 w-full py-3 px-4 rounded-lg font-bold shadow-md transition-colors ${
                    pkg.color === 'gold' 
                      ? 'bg-gradient-to-r from-[#006A4E] to-green-700 text-white hover:from-green-700 hover:to-green-900' 
                      : 'bg-[#006A4E] text-white hover:bg-green-800'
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900 bg-opacity-60 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 relative">
            
            <button 
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <XCircle size={24} />
            </button>

            <div className="text-center mt-2">
              <h3 className="text-xl font-bold text-gray-900">
                Confirm Payment
              </h3>
              
              {paymentStatus === 'IDLE' && (
                <div className="mt-4">
                  <p className="text-gray-500 mb-6">
                    Enter M-Pesa number to pay <br/>
                    <span className="font-extrabold text-2xl text-black">KES {selectedPackage?.price}</span>
                  </p>
                  
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-[#006A4E] focus-within:border-transparent">
                    <span className="bg-gray-100 px-3 py-3 text-gray-500 border-r border-gray-300">
                      <Smartphone size={20} />
                    </span>
                    <input 
                      type="tel" 
                      placeholder="2547XXXXXXXX" 
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-4 py-3 outline-none"
                    />
                  </div>

                  <button 
                    onClick={initiatePayment}
                    className="mt-6 w-full bg-[#006A4E] text-white py-3 rounded-lg font-bold hover:bg-green-800 transition shadow-lg"
                  >
                    Pay with M-Pesa
                  </button>
                </div>
              )}

              {paymentStatus === 'PROCESSING' && (
                <div className="mt-8 mb-4 flex flex-col items-center">
                  <Loader2 className="animate-spin text-[#006A4E] mb-4" size={48} />
                  <p className="text-gray-600 font-medium">Sending request to phone...</p>
                </div>
              )}

              {paymentStatus === 'POLLING' && (
                <div className="mt-8 mb-4 flex flex-col items-center bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <div className="animate-pulse bg-yellow-400 h-3 w-3 rounded-full mb-3"></div>
                  <p className="text-yellow-800 font-bold mb-1">Check your phone!</p>
                  <p className="text-yellow-700 text-sm">Enter PIN to complete payment.</p>
                  <p className="text-xs text-gray-400 mt-4">Waiting for confirmation...</p>
                </div>
              )}

              {paymentStatus === 'COMPLETED' && (
                <div className="mt-6 mb-2 flex flex-col items-center bg-green-50 p-6 rounded-lg border border-green-200">
                  <CheckCircle className="text-green-600 mb-2" size={48} />
                  <p className="text-green-800 font-bold text-lg">Success!</p>
                  <p className="text-green-700 text-sm mt-1">{statusMessage}</p>
                </div>
              )}

              {paymentStatus === 'FAILED' && (
                <div className="mt-6 mb-2 flex flex-col items-center bg-red-50 p-6 rounded-lg border border-red-200">
                  <XCircle className="text-red-600 mb-2" size={48} />
                  <p className="text-red-800 font-bold text-lg">Failed</p>
                  <p className="text-red-700 text-sm mt-1">{statusMessage}</p>
                  <button 
                    onClick={() => setPaymentStatus('IDLE')}
                    className="mt-4 text-sm text-[#006A4E] font-bold underline"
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
      <footer className="mt-auto bg-gray-800 text-white py-8 text-center">
        <p>&copy; 2024 Comrade Connect. Built by CS Team.</p>
      </footer>
    </div>
  );
};

export default App;