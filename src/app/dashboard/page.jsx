'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function VendorDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Form States
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Sound Instruments');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('Fairly Used');
  const [imageFile, setImageFile] = useState(null);
  const [description, setDescription] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    const { data, error } = await supabase.from('listings').select('*').order('created_at', { ascending: false });
    if (!error) setListings(data || []);
  };

  const handlePublishListing = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      alert('Please upload an equipment picture from your gallery or camera.');
      return;
    }

    setLoading(true);

    try {
      // 1. Upload image file to Supabase Storage Bucket ('equipment-images')
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('equipment-images')
        .upload(fileName, imageFile);

      if (uploadError) throw uploadError;

      // 2. Get Public URL of the uploaded image
      const { data: { publicUrl } } = supabase.storage
        .from('equipment-images')
        .getPublicUrl(fileName);

      // 3. Insert record into listings table
      const { error: insertError } = await supabase.from('listings').insert([
        {
          title,
          category,
          price: parseFloat(price),
          condition,
          image_url: publicUrl,
          description,
        },
      ]);

      if (insertError) throw insertError;

      triggerToast('Equipment listed successfully!');
      setTitle('');
      setPrice('');
      setDescription('');
      setImageFile(null);
      setIsModalOpen(false);
      fetchListings();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans p-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          {toastMessage}
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header with View Storefront Button */}
        <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-gray-200 shadow-xs">
          <div>
            <h1 className="text-lg font-black tracking-tight text-indigo-600">Vendor Dashboard</h1>
            <p className="text-xs text-gray-500">Manage your inventory and list surplus equipment.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
            >
              + List New Surplus Item
            </button>
            <Link
              href="/store"
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-all text-center"
            >
              View Storefront →
            </Link>
            <button 
              onClick={handleSignOut}
              className="px-4 py-2.5 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-200 transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Inventory Grid */}
        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xs space-y-6">
          <h2 className="text-base font-black text-gray-900">Your Assembly Inventory ({listings.length})</h2>
          
          {listings.length === 0 ? (
            <p className="text-xs text-gray-400 py-12 text-center">No listings found. Click "List New Surplus Item" to publish one.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((item) => (
                <div key={item.id} className="border border-gray-100 bg-gray-50/50 rounded-2xl p-4 flex flex-col justify-between shadow-2xs">
                  <div>
                    {item.image_url && (
                      <img src={item.image_url} alt={item.title} className="w-full h-40 object-cover rounded-xl mb-3 border border-gray-200" />
                    )}
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">{item.category}</span>
                    <h3 className="text-sm font-bold text-gray-900 mt-2">{item.title}</h3>
                    <p className="text-xs font-black text-emerald-600 mt-1">₦{Number(item.price).toLocaleString()}</p>
                    <p className="text-[11px] text-gray-500 mt-2 line-clamp-2">{item.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-gray-400">{item.condition}</span>
                    <button
                      onClick={async () => {
                        await supabase.from('listings').delete().eq('id', item.id);
                        triggerToast('Listing deleted.');
                        fetchListings();
                      }}
                      className="text-[11px] font-bold text-red-500 hover:text-red-700 bg-red-50 px-3 py-1 rounded-lg cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Modal Popup Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white max-w-lg w-full p-8 rounded-3xl shadow-2xl border border-gray-100 relative my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-xs cursor-pointer"
            >
              ✕
            </button>

            <h2 className="text-lg font-black text-gray-900 mb-6">List Surplus Equipment</h2>

            <form onSubmit={handlePublishListing} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Equipment Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Shure Wireless Microphone Set"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="Sound Instruments">Sound Instruments</option>
                    <option value="Audio / Mixer">Audio / Mixer</option>
                    <option value="Stage Lighting">Stage Lighting</option>
                    <option value="Furniture / Seating">Furniture / Seating</option>
                    <option value="Media & Display">Media & Display</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Price (₦)</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g., 250000"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Condition</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Like New">Like New</option>
                  <option value="Fairly Used">Fairly Used</option>
                  <option value="Needs Minor Repair">Needs Minor Repair</option>
                </select>
              </div>

              {/* Compulsory File Upload from Gallery / Camera */}
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Equipment Picture <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer"
                />
                <p className="text-[10px] text-gray-400 mt-1">Upload directly from your device gallery or take a live photo.</p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide details on why you are upgrading or condition notes..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all uppercase tracking-wider disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Uploading & Saving...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}