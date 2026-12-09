import { useState } from 'react';
import { 
  User, Building2, Package, Clock, CheckCircle, 
  MapPin, Heart, ArrowRight, FileText, Download, RotateCcw, 
  ShieldCheck, LogOut, Check 
} from 'lucide-react';
import { Order, Inquiry, Product, CustomerUser } from '../types';
import { handleProductImageError } from '../utils/productImage';

interface CustomerAccountPageProps {
  orders: Order[];
  inquiries: Inquiry[];
  wishlist: Product[];
  onReorder: (order: Order) => void;
  onSelectProduct: (product: Product) => void;
  onNavigateHome: () => void;
}

export default function CustomerAccountPage({
  orders,
  inquiries,
  wishlist,
  onReorder,
  onSelectProduct,
  onNavigateHome,
}: CustomerAccountPageProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'inquiries' | 'wishlist' | 'profile'>('orders');
  
  // Simulated logged-in corporate user profile
  const [user, setUser] = useState<CustomerUser>({
    id: 'USR-8910',
    name: 'Rajesh Nair',
    company: 'HDFC Securities Ltd.',
    email: 'procurement@hdfcsec.com',
    phone: '+91 98112 23344',
    gstNumber: '27BBBBB2222B2Z2',
    address: 'Express Towers, 14th Floor, Nariman Point',
    city: 'Mumbai',
    pinCode: '400021',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <section className="py-10 bg-slate-50 min-h-screen text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Profile Header Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md">
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {user.name}
                </h1>
                <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 uppercase">
                  Verified B2B Account
                </span>
              </div>
              <p className="text-xs text-slate-500 font-light mt-0.5">
                {user.company} • GSTIN: <span className="font-mono font-medium text-slate-700">{user.gstNumber}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateHome}
              className="px-4 py-2 border border-slate-200 text-slate-700 hover:text-slate-900 text-xs font-bold rounded-xl transition-colors"
            >
              Back to Catalog
            </button>
            <button
              onClick={() => alert('Demo Corporate Session active. You are logged in as Rajesh Nair.')}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch Account</span>
            </button>
          </div>
        </div>

        {/* Account Tabs Navigation */}
        <div className="flex border-b border-slate-200 bg-white rounded-2xl p-1 shadow-2xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'orders' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Order History ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'inquiries' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Bulk Quotes &amp; Inquiries ({inquiries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('wishlist')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'wishlist' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Saved Wishlist ({wishlist.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'profile' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Company Profile &amp; GSTIN</span>
          </button>
        </div>

        {/* Tab 1: Orders History */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center space-y-3">
                <Package className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-800">No Orders Placed Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Your corporate purchase orders and sample shipments will appear here with live tracking.
                </p>
                <button
                  onClick={onNavigateHome}
                  className="px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Order #{order.id}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        Placed on {order.date}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-100 flex items-center gap-1.5">
                        <CheckCircle className="w-3 h-3 text-emerald-600" />
                        <span>{order.status}</span>
                      </span>

                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                      >
                        <Download className="w-3 h-3" />
                        <span>Tax Invoice</span>
                      </button>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <img 
                          src={item.customLogo || item.product.images[0]} 
                          alt={item.product.name}
                          className={`w-12 h-12 rounded-xl ${
                            item.product.id === 'mkt-signage-standees-03' ||
                            item.product.id === 'mkt-standee-02' ||
                            item.product.id === 'mkt-tent-cards-01'
                              ? 'object-contain'
                              : 'object-cover'
                          } bg-slate-50 border p-1 shrink-0`}
                          onError={handleProductImageError}
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-slate-900 truncate">{item.product.name}</h4>
                          <span className="text-[11px] text-slate-500 block">
                            Qty: {item.quantity} • {item.selectedColor || 'Standard'} {item.selectedSize ? `• ${item.selectedSize}` : ''}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-900 shrink-0">
                          ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Summary & Reorder */}
                  <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                    <div className="text-slate-500">
                      <span>Tracking: </span>
                      <span className="font-mono font-bold text-blue-600">{order.trackingNumber}</span>
                      <span className="mx-2">•</span>
                      <span>Total: </span>
                      <strong className="text-slate-900 font-mono text-sm">₹{order.total.toLocaleString('en-IN')}</strong>
                    </div>

                    <button
                      onClick={() => onReorder(order)}
                      className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Re-order This Batch</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Inquiries History */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.map((inq) => (
              <div key={inq.id} className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Inquiry #{inq.id} • {inq.createdAt}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                      {inq.productName} ({inq.quantity} units)
                    </h4>
                  </div>

                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg uppercase ${
                    inq.status === 'quoted' ? 'bg-blue-50 text-blue-700' :
                    inq.status === 'approved' ? 'bg-emerald-50 text-emerald-700' :
                    inq.status === 'processing' ? 'bg-amber-50 text-amber-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {inq.status}
                  </span>
                </div>

                {inq.notes && (
                  <p className="text-xs text-slate-500 font-light bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <strong>Customization Notes:</strong> {inq.notes}
                  </p>
                )}

                <div className="flex justify-between items-center text-xs text-slate-400 pt-1">
                  <span>Target Deadline: {inq.deadline}</span>
                  <span className="font-semibold text-orange-600">Dedicated Account Manager: Raghav Sharma</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Wishlist */}
        {activeTab === 'wishlist' && (
          <div>
            {wishlist.length === 0 ? (
              <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center space-y-3">
                <Heart className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-slate-800">Your Wishlist is Empty</h3>
                <p className="text-xs text-slate-500">
                  Save corporate products to quickly review samples with your procurement committee.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map((prod) => (
                  <div key={prod.id} className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
                    <img src={prod.images[0]} alt={prod.name} className="w-full h-44 object-contain rounded-2xl bg-slate-50 p-2" onError={handleProductImageError} />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{prod.category}</span>
                      <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">{prod.name}</h4>
                      <span className="text-sm font-black text-slate-900 mt-1 block">₹{prod.price}</span>
                    </div>
                    <button
                      onClick={() => onSelectProduct(prod)}
                      className="w-full py-2 bg-orange-600 text-white rounded-xl font-bold text-xs hover:bg-orange-700 transition-colors"
                    >
                      View &amp; Customize
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Profile & GSTIN */}
        {activeTab === 'profile' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs max-w-2xl">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
              Registered Corporate Identity
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Company Legal Name</label>
                  <input 
                    type="text" 
                    value={user.company}
                    onChange={(e) => setUser({ ...user, company: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">GSTIN Number (15 Digits)</label>
                  <input 
                    type="text" 
                    value={user.gstNumber}
                    onChange={(e) => setUser({ ...user, gstNumber: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Authorized Buyer Name</label>
                  <input 
                    type="text" 
                    value={user.name}
                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Official Email Address</label>
                  <input 
                    type="email" 
                    value={user.email}
                    onChange={(e) => setUser({ ...user, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Default Billing &amp; Shipping Office Address</label>
                  <input 
                    type="text" 
                    value={user.address}
                    onChange={(e) => setUser({ ...user, address: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {savedSuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Profile updated successfully!</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
                >
                  Save Corporate Profile
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </section>
  );
}
