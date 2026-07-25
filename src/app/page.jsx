'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
    } else {
      triggerToast('Redirecting to dashboard...');
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1000);
    }
  };

  return (
    // 1. Full-screen layout with the deep purple gradient background
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#2e0249] via-[#570a57] to-[#1a1a2e] text-white flex flex-col justify-center p-6 relative overflow-hidden font-sans">
      
      {/* 2. Geometric Background Overlay Shapes (Blurred circles/lines) */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-[#6a0572] blur-3xl"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[700px] h-[700px] rounded-full bg-[#3b104f] blur-2xl opacity-60"></div>
        {/* Add subtle lines or geometric overlays if needed */}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-3 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          {toastMessage}
        </div>
      )}

      {/* 3. Main Content Container (Flex layout to separate text and login card) */}
      <main className="max-w-6xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
        
        {/* Left Column: Welcome Text */}
        <div className="md:max-w-xl text-center md:text-left flex-1">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-2xl text-purple-900 mb-8 mx-auto md:mx-0 shadow-lg">
            
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none drop-shadow-lg">
            Welcome!
          </h1>
          <div className="w-16 h-1.5 bg-white my-6 rounded-full mx-auto md:mx-0"></div>
          <p className="text-sm text-gray-200 opacity-80 leading-relaxed">
            Access your inter-assembly surplus equipment portal. Manage listings, negotiate transfers, and connect with other ministries efficiently.
          </p>
          <Link href="/signup" className="mt-8 inline-block px-6 py-3 bg-gradient-to-r from-[#ff416c] to-[#ff4b2b] text-white text-xs font-bold rounded-full shadow-md hover:scale-105 transition-transform duration-300">
            Create Account
          </Link>
        </div>

        {/* Right Column: Glassmorphism Login Card */}
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl p-10 rounded-3xl shadow-2xl border border-white/10">
          <h2 className="text-3xl font-black text-white mb-8">Sign in</h2>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500 text-red-300 rounded-xl text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-6">
            {/* Styled Input Group */}
            <div className="relative group">
              <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">Assembly Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourassembly.org"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                required
              />
            </div>

            {/* Styled Input Group */}
            <div className="relative group">
              <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                required
              />
            </div>

            {/* Styled Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-[#ff416c] to-[#ff4b2b] hover:from-[#ff4b2b] hover:to-[#ff416c] text-white font-bold text-xs rounded-full shadow-lg transition-all duration-300 disabled:opacity-50 transform hover:translate-y-[-2px]"
            >
              {loading ? 'Authenticating...' : 'Submit'}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <div className="flex justify-center gap-6 text-gray-400">
                {/* Social Icons - Placeholder Links */}
                <a href="#" className="hover:text-white transition-colors"><i className="fab fa-facebook-f text-sm"></i></a>
                <a href="#" className="hover:text-white transition-colors"><i className="fab fa-instagram text-sm"></i></a>
                <a href="#" className="hover:text-white transition-colors"><i className="fab fa-pinterest text-p text-sm"></i></a>
            </div>
            <p className="text-xs text-gray-400 mt-6">
              <Link href="/store" className="text-gray-300 hover:text-white font-semibold border-b border-transparent hover:border-white">
                Or browse public store without signing in →
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}