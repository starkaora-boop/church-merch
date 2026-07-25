'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/lib/supabase';

export default function StorefrontPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  
  // Modals & Cart state
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [cart, setCart] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  const [orgName, setOrgName] = useState('District Assembly Rep');

  // Fetch registered organization name from Supabase session
  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && user.user_metadata?.org_name) {
        setOrgName(user.user_metadata.org_name);
      }
    }
    getProfile();
  }, []);

  // Sync products state with localStorage (sharing inventory with the vendor dashboard)
  const [products, setProducts] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('churchmerce_inventory');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Map dashboard single-image structure to storefront images array format
        return parsed.map(item => ({
          ...item,
          church: item.church || orgName,
          verified: item.verified !== undefined ? item.verified : true,
          description: item.description || 'Verified surplus equipment ready for transfer across district assemblies.',
          images: item.images || [item.image || 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=800']
        }));
      }
    }
    return [
      { 
        id: 1, 
        title: 'Yamaha M7CL 48-Channel Digital Mixing Console', 
        category: 'Sound Instruments', 
        price: '₦850,000', 
        condition: 'Fairly Used (Large Church Upgrade)', 
        church: 'Grace Chapel Global (District 3)',
        verified: true,
        status: 'Active',
        description: 'Main sanctuary console used for 3 years. All 48 channels, motorized faders, and DSP effects are fully functional.',
        images: [
          'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=800'
        ]
      },
      { 
        id: 4, 
        title: 'Heavy-Duty Communion Table & Matching Lectern', 
        category: 'Furnitures', 
        price: '₦150,000', 
        condition: 'Refurbished Solid Mahogany', 
        church: 'Grace Chapel Global (District 3)',
        verified: true,
        status: 'Active',
        description: 'Crafted from solid mahogany wood. Elegantly polished and treated for long-lasting church altar presentation.',
        images: [
          'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800'
        ]
      }
    ];
  });

  // Listen for storage updates or reload when dashboard modifies inventory
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('churchmerce_inventory');
      if (saved) {
        const parsed = JSON.parse(saved);
        setProducts(parsed.map(item => ({
          ...item,
          church: item.church || orgName,
          verified: item.verified !== undefined ? item.verified : true,
          description: item.description || 'Verified surplus equipment ready for transfer across district assemblies.',
          images: item.images || [item.image || 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=800']
        })));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [orgName]);

  // Simulate loading state on category switch
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, [selectedCategory]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const categories = ['All', 'Sound Instruments', 'Furnitures', 'Lighting & Media', 'Outreach & Misc'];

  // Only show active items on the public storefront
  const activeProducts = products.filter(p => !p.status || p.status === 'Active');

  const filteredProducts = selectedCategory === 'All' 
    ? activeProducts 
    : activeProducts.filter(p => p.category === selectedCategory);

  const handleOpenDetails = (product) => {
    setSelectedItem(product);
    setActiveImageIndex(0);
    setIsDetailsOpen(true);
  };

  const handleAddToCart = (product) => {
    if (!cart.some(item => item.id === product.id)) {
      setCart([...cart, product]);
      triggerToast('Equipment added to your transfer cart!');
    } else {
      triggerToast('Item is already in your cart.');
    }
    setIsDetailsOpen(false);
  };

  const handleRemoveFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
    triggerToast('Item removed from cart.');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 relative">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-gray-800 text-xs font-semibold flex items-center gap-3 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
          {toastMessage}
        </div>
      )}

      {/* Top Navigation Bar with Account & Cart Icons */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 px-8 py-4 flex justify-between items-center shadow-xs">
        <Link href="/" className="text-xl font-black tracking-wider text-indigo-600">
          CHURCH<span className="text-gray-900">MERCE</span>
        </Link>
        
        <div className="flex items-center gap-3 relative">
          {/* Account Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
              className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 transition-colors border border-gray-200 cursor-pointer"
              title="Client Account"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </button>

            {isAccountMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                <div className="px-4 py-2 border-b border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Signed in as</span>
                  <span className="text-xs font-bold text-gray-900">{orgName}</span>
                </div>
                <Link href="/dashboard" className="w-full text-left px-4 py-2.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 flex items-center gap-2 transition-colors">
                  <span>🛠️</span> Vendor Dashboard Access
                </Link>
                <button onClick={handleSignOut} className="w-full text-left px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer">
                  <span>🚪</span> Sign Out
                </button>
              </div>
            )}
          </div>

          {/* Cart Icon Button */}
          <button 
            onClick={() => setIsCartOpen(true)}
            className="w-10 h-10 rounded-xl bg-indigo-50 hover:bg-indigo-100 flex items-center justify-center text-indigo-600 transition-colors relative border border-indigo-100 cursor-pointer"
            title="View Transfer Cart"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H19m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cart.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative bg-gray-900 text-white py-20 px-8 text-center overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-40">
          <img 
            src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1600" 
            alt="Church stage setup" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-950 via-gray-900/90 to-indigo-950 z-0"></div>
        
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="bg-indigo-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full uppercase tracking-widest shadow-md">
            Equipment Marketplace & Exchange
          </span>
          <h1 className="text-4xl md:text-5xl font-black mt-4 tracking-tight leading-tight">
            Declutter Old Gear. Empower Growing Churches.
          </h1>
          <p className="text-gray-300 mt-4 text-base max-w-xl mx-auto">
            Connecting established assemblies upgrading their sound and furniture with developing churches seeking verified, affordable equipment.
          </p>
        </div>
      </section>

      {/* Catalog & Filter Section */}
      <main className="max-w-7xl mx-auto px-8 py-12">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-10 justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-xs cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* LOADING SKELETON STATE */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden p-6 animate-pulse">
                <div className="h-52 bg-gray-200 rounded-xl mb-4"></div>
                <div className="h-4 bg-gray-200 rounded-md w-1/3 mb-3"></div>
                <div className="h-6 bg-gray-200 rounded-md w-4/5 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded-md w-1/2 mb-6"></div>
                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <div className="h-6 bg-gray-200 rounded-md w-1/4"></div>
                  <div className="h-10 bg-gray-200 rounded-xl w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          /* PRODUCT GRID */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div 
                key={product.id} 
                onClick={() => handleOpenDetails(product)}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all cursor-pointer group"
              >
                <div className="h-52 bg-gray-100 relative overflow-hidden">
                  <img 
                    src={product.images ? product.images[0] : product.image} 
                    alt={product.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-gray-900/80 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                    {product.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                        {product.condition}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg leading-snug group-hover:text-indigo-600 transition-colors">{product.title}</h3>
                    
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-xs text-gray-500 font-medium">📍 {product.church}</span>
                      {product.verified && (
                        <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-blue-100" title="Email & Church Credentials Verified">
                          ✓ Verified Assembly
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block font-semibold">Price</span>
                      <span className="text-xl font-black text-gray-900">{product.price}</span>
                    </div>
                    <span className="px-4 py-2.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white text-xs font-semibold rounded-xl transition-all">
                      Inspect Gear →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* FRIENDLY EMPTY STATE */
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200 max-w-2xl mx-auto p-8 shadow-xs">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">
              ⛪
            </div>
            <h3 className="text-xl font-black text-gray-900">No surplus equipment found in this category yet</h3>
            <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
              There are currently no active items listed under <strong className="text-gray-800">"{selectedCategory}"</strong>. Try checking another category or clear your filters to view all available gear.
            </p>
            <button
              onClick={() => setSelectedCategory('All')}
              className="mt-6 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        )}
      </main>

      {/* Detailed Product View Modal */}
      {isDetailsOpen && selectedItem && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-md uppercase tracking-wide">
                  {selectedItem.category}
                </span>
                <h2 className="text-2xl font-black text-gray-900 mt-2">{selectedItem.title}</h2>
              </div>
              <button 
                onClick={() => setIsDetailsOpen(false)}
                className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Gallery Carousel */}
            <div className="space-y-3 mb-6">
              <div className="h-72 bg-gray-100 rounded-2xl overflow-hidden border border-gray-200">
                <img 
                  src={selectedItem.images ? selectedItem.images[activeImageIndex] : selectedItem.image} 
                  alt={selectedItem.title} 
                  className="w-full h-full object-cover transition-all duration-300"
                />
              </div>
              {selectedItem.images && selectedItem.images.length > 1 && (
                <div className="flex gap-2">
                  {selectedItem.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        activeImageIndex === idx ? 'border-indigo-600 shadow-md scale-105' : 'border-gray-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="Thumbnail angle" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Listing Assembly</span>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-sm font-bold text-gray-900">{selectedItem.church}</span>
                  {selectedItem.verified && (
                    <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-blue-100">✓ Verified</span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Item Condition</span>
                <span className="text-sm font-semibold text-indigo-600 mt-1 block">{selectedItem.condition}</span>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Detailed Description</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{selectedItem.description}</p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div>
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Acquisition Price</span>
                <span className="text-2xl font-black text-gray-900">{selectedItem.price}</span>
              </div>
              <button
                onClick={() => handleAddToCart(selectedItem)}
                className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-md transition-all text-sm flex items-center gap-2 cursor-pointer"
              >
                <span>🛒</span> Add to Transfer Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs flex justify-end z-50">
          <div className="bg-white w-full max-w-md h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🛒</span>
                  <h2 className="text-lg font-black text-gray-900">Your Transfer Cart</h2>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-600 transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-20">
                  <span className="text-4xl block mb-3">📭</span>
                  <h4 className="font-bold text-gray-800 text-base">Your cart is empty</h4>
                  <p className="text-xs text-gray-500 mt-1">Select surplus equipment from the catalog to batch your church transfer requests.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 mt-4">
                  {cart.map((item) => (
                    <div key={item.id} className="py-4 flex gap-4 items-center">
                      <img src={item.images ? item.images[0] : item.image} alt={item.title} className="w-16 h-16 rounded-xl object-cover border border-gray-200" />
                      <div className="flex-1">
                        <h4 className="font-bold text-xs text-gray-900 leading-snug">{item.title}</h4>
                        <span className="text-indigo-600 font-bold text-xs mt-1 block">{item.price}</span>
                        <span className="text-[10px] text-gray-400 block">{item.church}</span>
                      </div>
                      <button 
                        onClick={() => handleRemoveFromCart(item.id)}
                        className="text-gray-400 hover:text-red-500 p-2 transition-colors cursor-pointer"
                        title="Remove item"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-gray-400 uppercase">Selected Items</span>
                  <span className="text-base font-black text-gray-900">{cart.length} Equipment</span>
                </div>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    triggerToast('Batch transfer request submitted to all vendors!');
                    setCart([]);
                  }}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs shadow-md transition-all text-center block cursor-pointer"
                >
                  Dispatch Batch Transfer Requests →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}