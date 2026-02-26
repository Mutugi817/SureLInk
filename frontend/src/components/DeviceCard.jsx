const DeviceCard = ({ icon, label, mac, status }) => (
  <div className="bg-white p-6 rounded-4xl border border-slate-100 shadow-sm flex items-center justify-between">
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

export default DeviceCard;