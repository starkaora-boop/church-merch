'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function BuyerDashboardPage() {
  const [orgName, setOrgName] = useState('Living Word Mission');
  const [toastMessage, setToastMessage] = useState(null);
  const [isMounted, setIsMounted] = useState(false);

  // Buyer My Bids / Requests State synced with localStorage
  const [myBids, setMyBids] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('churchmerce_my_bids');
      if (saved) return JSON.parse(saved);
    }
    return [
      {
        id: 101,
        itemTitle: 'Yamaha M7CL 48-Channel Digital Mixing Console',
        vendorOrg: 'District Assembly Rep',
        bidAmount: '₦800,000',
        status: 'Pending',
        date: '2026-06-24',
        pickupLocation: 'Main Auditorium, District 1'
      },
      {
        id: 103,
        itemTitle: 'Wireless Handheld Microphone Set',
        vendorOrg: 'Grace Assembly Chapel',
        bidAmount: '₦45,000',
        status: 'Approved',
        date: '2026-06-20',
        pickupLocation: 'Annex Hall B, Ikeja'
      }
    ];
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

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('churchmerce_my_bids', JSON.stringify(myBids));
    }
  }, [myBids, isMounted]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCancelBid = (id) => {
    setMyBids(myBids.filter(b => b.id !== id));
    triggerToast('Bid successfully cancelled and removed.');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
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
            Acquisition Portal: {orgName}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <Link href="/store" className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-semibold rounded-xl transition-colors shadow-xs">
            Browse Marketplace →
          </Link>
          <button onClick={handleSignOut} className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer">
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-8 py-10 flex-1 w-full">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-gray-900">Your Assembly's Equipment Requests</h1>
          <p className="text-xs text-gray-500 mt-1">Track the status of your surplus asset acquisitions and transfer approvals.</p>
        </div>

        {/* Metric Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Total Bids Submitted</span>
            <span className="text-3xl font-black text-gray-900 mt-2 block">
              {isMounted ? myBids.length : 0}
            </span>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Pending Approvals</span>
            <span className="text-3xl font-black text-amber-500 mt-2 block">
              {isMounted ? myBids.filter(b => b.status === 'Pending').length : 0}
            </span>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Approved Transfers</span>
            <span className="text-3xl font-black text-emerald-600 mt-2 block">
              {isMounted ? myBids.filter(b => b.status === 'Approved').length : 0}
            </span>
          </div>
        </div>

        {/* Bids List */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-black text-gray-900 text-base">Active Bid & Transfer Requests</h3>
            <span className="text-xs text-gray-400 font-semibold">{myBids.length} Total</span>
          </div>

          {myBids.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm text-gray-500 mb-4">You haven't requested any surplus equipment yet.</p>
              <Link href="/store" className="px-6 py-3 bg-indigo-600 text-white text-xs font-semibold rounded-xl shadow-md">
                Explore Marketplace
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {myBids.map((bid) => (
                <div key={bid.id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Target Equipment
                    </span>
                    <h4 className="font-bold text-gray-900 text-sm mt-1">{bid.itemTitle}</h4>
                    <p className="text-xs text-gray-600 mt-1">
                      From Vendor: <strong className="text-gray-900">{bid.vendorOrg}</strong> • Offered Bid: <strong className="text-indigo-600">{bid.bidAmount}</strong> ({bid.date})
                    </p>
                    {bid.status === 'Approved' && (
                      <p className="text-xs text-emerald-600 font-semibold mt-2 flex items-center gap-1">
                        <span>📍 Pickup Location:</span> {bid.pickupLocation}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                    <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                      bid.status === 'Pending' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                      bid.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'
                    }`}>
                      {bid.status}
                    </span>

                    {bid.status === 'Pending' && (
                      <button
                        onClick={() => handleCancelBid(bid.id)}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                      >
                        Cancel Bid
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}