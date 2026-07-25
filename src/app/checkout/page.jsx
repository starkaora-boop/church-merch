'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function CheckoutPage() {
  const [orgName, setOrgName] = useState('Church Assembly Rep');
  const [toastMessage, setToastMessage] = useState(null);
  const [isMounted, setIsMounted] = useState(false);
  const [paymentChannel, setPaymentChannel] = useState('paystack');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  // Active checkout item mock or synced
  const [checkoutItem, setCheckoutItem] = useState({
    id: 103,
    itemTitle: 'Wireless Handheld Microphone Set',
    vendorOrg: 'Grace Assembly Chapel',
    amount: 45000,
    formattedAmount: '₦45,000',
    pickupLocation: 'Annex Hall B, Ikeja',
    status: 'Approved'
  });

  useEffect(() => {
    setIsMounted(true);
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && user.user_metadata?.org_name) {
        setOrgName(user.user_metadata.org_name);
      }
    }
    getProfile();
  }, []);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSimulatePayment = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    triggerToast(`Initializing secure connection with ${paymentChannel === 'paystack' ? 'Paystack' : 'Flutterwave'}...`);

    setTimeout(() => {
      setIsProcessing(false);
      setIsPaid(true);
      triggerToast('Payment successful! Transfer escrow locked.');
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-3 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <Link href="/store" className="text-xl font-black tracking-wider text-indigo-600">
            CHURCH<span className="text-gray-900">MERCE</span>
          </Link>
          <span className="bg-emerald-50 text-emerald-600 text-xs font-bold px-3 py-1 rounded-full border border-emerald-100">
            Secure Gateway Checkout
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <Link href="/buyer-dashboard" className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition-colors">
            ← Back to Buyer Dashboard
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-8 py-12 flex-1 w-full">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-black text-gray-900">Complete Equipment Acquisition</h1>
          <p className="text-xs text-gray-500 mt-1">Secure payment escrow for verified inter-assembly asset transfers.</p>
        </div>

        {isPaid ? (
          <div className="bg-white rounded-3xl border border-emerald-200 p-10 text-center shadow-xs">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-black">
              ✓
            </div>
            <h2 className="text-xl font-black text-gray-900">Transfer & Escrow Successful!</h2>
            <p className="text-xs text-gray-600 mt-2 max-w-md mx-auto">
              Your payment of <strong className="text-indigo-600">{checkoutItem.formattedAmount}</strong> has been secured in escrow. The vendor has been notified to hand over the item at:
            </p>
            <div className="my-6 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl max-w-sm mx-auto">
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Pickup Logistics</span>
              <p className="text-xs font-bold text-gray-900 mt-1">{checkoutItem.pickupLocation}</p>
            </div>
            <Link href="/buyer-dashboard" className="px-6 py-3 bg-indigo-600 text-white font-semibold text-xs rounded-xl shadow-md inline-block">
              Return to Buyer Portal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Order Summary */}
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs md:col-span-1 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Order Summary
                </span>
                <h3 className="font-bold text-gray-900 text-sm mt-3">{checkoutItem.itemTitle}</h3>
                <p className="text-xs text-gray-500 mt-1">Vendor: {checkoutItem.vendorOrg}</p>
                
                <div className="mt-6 pt-6 border-t border-gray-100 space-y-2">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Item Price</span>
                    <span className="font-semibold text-gray-900">{checkoutItem.formattedAmount}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Escrow Protection Fee</span>
                    <span className="font-semibold text-emerald-600">Free (Zero Commission)</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-900">Total Due</span>
                  <span className="text-xl font-black text-indigo-600">{checkoutItem.formattedAmount}</span>
                </div>
              </div>
            </div>

            {/* Payment Gateway Form */}
            <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xs md:col-span-2">
              <h3 className="font-black text-gray-900 text-sm mb-4">Select Payment Gateway</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => setPaymentChannel('paystack')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    paymentChannel === 'paystack' ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-bold text-gray-900 text-xs block">Paystack Gateway</span>
                  <span className="text-[11px] text-gray-500 mt-0.5 block">Cards, USSD, Bank Transfer</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentChannel('flutterwave')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    paymentChannel === 'flutterwave' ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-bold text-gray-900 text-xs block">Flutterwave Gateway</span>
                  <span className="text-[11px] text-gray-500 mt-0.5 block">Multicurrency & Direct Pay</span>
                </button>
              </div>

              <form onSubmit={handleSimulatePayment} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Assembly Representative Email</label>
                  <input
                    type="email"
                    defaultValue="rep@livingwordmission.org"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-indigo-600"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Billing Reference / Assembly Code</label>
                  <input
                    type="text"
                    defaultValue="CM-DISTRICT-7-ESCROW"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-indigo-600"
                    required
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? 'Connecting to Secure Gateway...' : `Pay ${checkoutItem.formattedAmount} via ${paymentChannel === 'paystack' ? 'Paystack' : 'Flutterwave'}`}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}