const AdminStat = ({ icon, label, value }) => (
  <div className="bg-white p-6 rounded-4xl border border-slate-100 shadow-sm flex items-center gap-6">
     <div className="p-4 bg-slate-50 rounded-2xl scale-110">{icon}</div>
     <div>
       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
       <p className="text-2xl font-black">{value}</p>
     </div>
  </div>
);

export default AdminStat;