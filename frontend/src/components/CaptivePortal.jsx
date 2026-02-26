import { useState } from "react";
import Hero from "./Hero";

function CaptivePortal({onLogin}) {
      const [phone, setPhone] = useState('');
      const [selectedPackage, setSelectedPackage] = useState(null);
      const [customValue, setCustomValue] = useState(1);
      const [customType, setCustomType] = useState("minutes"); // hours or mbs

      const packages = [
            { id: 1, name: 'Flash Hour', time: '1 Hour', price: 10, speed: '2Mbps', desc: 'Perfect for quick research, whatsapp or checking emails.' },
            { id: 2, name: 'Super Hour', time: '3 Hour', price: 20, speed: '4Mbps', desc: 'Perfect for HD youtube and game streaming.' },
            { id: 3, name: 'Comrade Day', time: '24 Hours', price: 30, speed: '3Mbps + Burst', desc: 'Unlimited browsing for a full 24-hour cycle.', popular: true },
             { id: 4, name: 'Comrade Day', time: '24 Hours', price: 50, speed: '6Mbps + Burst', desc: 'Unlimited browsing for a full 24-hour cycle and perfect for HD youtube and game streaming and gaming.', popular: true },
            { id: 5, name: 'Study Week', time: '7 Days', price: 200, speed: '3Mbps + Burst', desc: 'Stable connection for a busy academic week.' },
            { id: 6, name: 'Study Week', time: '7 Days', price: 350, speed: '5Mbps + Burst', desc: 'Stable connection for a busy academic week.' },
            { id: 7, name: 'The Monthy Master', time: '30 Days', price: 800, speed: '5Mbps + Burst', desc: 'Heavy lifting for movies, gaming, and online classes.' },
             { id: 8, name: 'The Monthy Master', time: '30 Days', price: 1200, speed: '5Mbps + Burst', desc: 'Heavy lifting for movies, gaming, and online classes.' },
      ];

      const calculateCustomPrice = () => {
            if(customType === 'minutes') {
                  return customValue * 4;
            }
            return Math.ceil(customValue / 100) * 2;
      }

  return (

    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
            <Hero />
        <div className="bg-white p-8 rounded-[40px] shadow-2xl shadow-slate-200 border border-slate-100">
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-1">Get Started Now</h3>
          </div>

          <div className="space-y-6">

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
}

export default CaptivePortal;