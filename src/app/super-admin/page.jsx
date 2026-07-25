'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function VendorDashboard() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  // Form States
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('Good');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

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

  const handleCreateListing = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      alert('Please upload a product picture from your gallery or camera.');
      return;
    }

    setLoading(true);
    setUploadingImage(true);

    try {
      // 1. Upload file to Supabase Storage Bucket ('equipment-images')
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('equipment-images')
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('equipment-images')
        .getPublicUrl(filePath);

      // 3. Insert record into listings table with the public image URL
      const { error: insertError } = await supabase.from('listings').insert([
        {
          title,
          category,
          condition,
          price: parseFloat(price),
          image_url: publicUrl,
        },
      ]);

      if (insertError) throw insertError;

      triggerToast('Equipment listed successfully with image!');
      setTitle('');
      setCategory('');
      setPrice('');
      setImageFile(null);
      fetchListings();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
      setUploadingImage(false);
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

      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-gray-200 shadow-xs">
          <div>
            <h1 className="text-lg font-black tracking-tight text-indigo-600">Vendor Dashboard</h1>
            <p className="text-xs text-gray-500">Manage your inventory and list surplus equipment.</p>
          </div>
          <button 
            onClick={handleSignOut}
            className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-200 transition-all"
          >
            Sign Out
          </button>
        </div>

        {/* Add Listing Form Section */}
        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xs">
          <h2 className="text-base font-black mb-6 text-gray-900">List New Equipment</h2>

          <form onSubmit={handleCreateListing} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Item Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Yamaha Mixer MG16XU"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Audio / Sound"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Condition</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Price ($)</label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="250"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            {/* Direct Image File Upload Field */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Equipment Picture <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => setImageFile(e.target.files[0])}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-900 bg-gray-50/50 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 cursor-pointer"
              />
              <p className="text-[10px] text-gray-400 mt-1">Upload directly from your device gallery or take a live photo.</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all uppercase tracking-wider disabled:opacity-50 mt-4 cursor-pointer"
            >
              {uploadingImage ? 'Uploading Image & Saving...' : 'Publish Listing →'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}