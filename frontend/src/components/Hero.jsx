import { Activity } from "react";

function Hero() {
      return (
       <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-bold">
            <Activity size={16} /> Now live in Njokerio
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none text-slate-900">
            Unlimited Data <br/><span className="text-green-600">For Every Comrade.</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-lg">
            High-speed Wi-Fi starting from 1 Bob. No throttling, no complicated logins. Pay and enjoy yourself gracefully.
          </p>
          <div className="flex items-center gap-6 pt-4">
             <div className="flex -space-x-3">
               {[1,2,3,4].map(i => <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200" />)}
             </div>
             <p className="text-sm font-medium text-slate-500"><span className="text-slate-900 font-bold">50+ Comrades</span> connected today</p>
          </div>
        </div>
      )
}

export default Hero;