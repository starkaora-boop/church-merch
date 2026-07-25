'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function LoginPage() {
  const [view, setView] = useState('signin'); // 'signin', 'signup', or 'forgot'
  const [role, setRole] = useState('vendor'); // 'vendor' or 'buyer'

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const [district, setDistrict] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      if (view === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: role,
              org_name: orgName,
              district: district,
              contact_person: contactPerson,
            },
          },
        });

        if (error) throw error;

        triggerToast('Account registered successfully! Switching to sign in...');
        setTimeout(() => {
          setView('signin');
          setLoading(false);
        }, 1500);
      } else if (view === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`,
        });

        if (error) throw error;
        setResetSent(true);
        setLoading(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        triggerToast('Authentication successful. Redirecting...');
        setTimeout(() => {
          if (role === 'vendor') {
            window.location.href = '/dashboard';
          } else {
            window.location.href = '/store';
          }
        }, 1000);
      }
    } catch (error) {
      setErrorMessage(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#2e0249] via-[#570a57] to-[#1a1a2e] text-white flex flex-col justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Background Glow Shapes */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-[#6a0572] blur-3xl"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[700px] h-[700px] rounded-full bg-[#3b104f] blur-2xl opacity-60"></div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-3 animate-bounce border border-white/10">
          <span className="w-2 h-2 rounded-full bg-pink-500"></span>
          {toastMessage}
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-6xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
        
        {/* Left Column: Dynamic Branding/Text */}
        <div className="md:max-w-xl text-center md:text-left flex-1">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-2xl text-purple-900 mb-8 mx-auto md:mx-0 shadow-lg">
            cm
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white leading-none drop-shadow-lg">
            {view === 'signup' ? 'Join Us!' : view === 'forgot' ? 'Reset Key' : 'Welcome!'}
          </h1>
          <div className="w-16 h-1.5 bg-white my-6 rounded-full mx-auto md:mx-0"></div>
          <p className="text-sm text-gray-200 opacity-80 leading-relaxed">
            Connecting ministries and vendors for seamless asset transfers, surplus equipment listings, and automated collaboration.
          </p>
          <div className="mt-8 flex flex-wrap gap-4 justify-center md:justify-start">
            <Link href="/store" className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-full border border-white/20 transition-all">
              Browse Storefront Without Signing In →
            </Link>
          </div>
        </div>

        {/* Right Column: Glassmorphism Interactive Card */}
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/10">
          <h2 className="text-2xl font-black text-white mb-6">
            {view === 'signup' ? 'Create Account' : view === 'forgot' ? 'Reset Password' : 'Sign in'}
          </h2>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500 text-red-300 rounded-xl text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          {/* Role Switcher Tabs */}
          {view !== 'forgot' && (
            <div className="flex bg-black/20 p-1 rounded-xl mb-6 border border-white/5">
              <button
                type="button"
                onClick={() => setRole('vendor')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  role === 'vendor' ? 'bg-white text-purple-950 shadow-md' : 'text-gray-300 hover:text-white'
                }`}
              >
                Vendor Admin
              </button>
              <button
                type="button"
                onClick={() => setRole('buyer')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  role === 'buyer' ? 'bg-white text-purple-950 shadow-md' : 'text-gray-300 hover:text-white'
                }`}
              >
                Church Rep
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {view === 'signup' && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">
                    {role === 'vendor' ? 'Vendor / Organization Name' : 'Church Assembly Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder={role === 'vendor' ? 'Starkora Audio & Sound Ltd' : 'Living Word Assembly'}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">District / Zone</label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="District 7"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">Contact Person</label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Pastor David"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                    />
                  </div>
                </div>
              </>
            )}

            {view === 'forgot' ? (
              <div>
                {resetSent ? (
                  <div className="bg-emerald-500/20 border border-emerald-500 text-emerald-200 p-4 rounded-xl text-xs text-center font-medium">
                    ✓ Password reset instructions have been dispatched to your email address.
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-gray-300 mb-4">
                      Enter your account email to receive a secure recovery link.
                    </p>
                    <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@assembly.org"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                    />
                  </>
                )}
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@assembly.org"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1.5 tracking-wider uppercase">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff416c] transition-all"
                  />
                </div>
              </>
            )}

            {view === 'signin' && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                  <input type="checkbox" className="rounded border-white/20 bg-white/5 text-[#ff416c] focus:ring-[#ff416c]" />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => { setView('forgot'); setResetSent(false); }}
                  className="font-semibold text-gray-300 hover:text-white cursor-pointer bg-transparent border-none p-0 underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {!(view === 'forgot' && resetSent) && (
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-[#ff416c] to-[#ff4b2b] hover:from-[#ff4b2b] hover:to-[#ff416c] text-white font-bold text-xs rounded-full shadow-lg transition-all duration-300 uppercase tracking-wider mt-2 disabled:opacity-50 transform hover:translate-y-[-1px]"
              >
                {loading
                  ? 'Processing...'
                  : view === 'signup'
                  ? `Register ${role === 'vendor' ? 'Vendor' : 'Assembly'} →`
                  : view === 'forgot'
                  ? 'Send Reset Link →'
                  : `Sign In as ${role === 'vendor' ? 'Vendor' : 'Church Rep'} →`}
              </button>
            )}
          </form>

          {/* Toggle Links Footer */}
          <div className="mt-6 text-center border-t border-white/5 pt-5">
            {view === 'forgot' ? (
              <button
                type="button"
                onClick={() => setView('signin')}
                className="text-xs font-bold text-gray-300 hover:text-white underline cursor-pointer bg-transparent border-none"
              >
                ← Back to Sign In
              </button>
            ) : (
              <p className="text-xs text-gray-300">
                {view === 'signup' ? 'Already have an account?' : "Don't have an account yet?"}{' '}
                <button
                  type="button"
                  onClick={() => setView(view === 'signup' ? 'signin' : 'signup')}
                  className="font-bold text-white hover:underline ml-1 cursor-pointer bg-transparent border-none"
                >
                  {view === 'signup' ? 'Sign In instead' : 'Register your profile'}
                </button>
              </p>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}