import { Wifi } from "lucide-react";

const Footer = () => (
  <footer className="bg-white border-t border-slate-200 py-20">
    <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-12">
      <div className="col-span-1 md:col-span-2 space-y-6">
        <div className="flex items-center gap-2">
          <div className="bg-green-600 p-1 rounded-md"><Wifi size={16} className="text-white" /></div>
          <span className="text-xl font-black">SURE<span className="text-green-600"></span>LINK</span>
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
      &copy; {new Date().getFullYear()} SURELINK CONNECT • BY COMRADES FOR COMRADES
    </div>
  </footer>
);


export default Footer;