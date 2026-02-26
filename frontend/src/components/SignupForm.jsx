import React from 'react'
import { useState } from 'react';

function SignupForm({handleLogin, User}) {
      const [authMode, setAuthMode] = useState('login');
  return (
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
  )
}

export default SignupForm
