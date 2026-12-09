import { useState, useRef, useEffect, ChangeEvent, FormEvent } from 'react';
import { 
  Send, Upload, CheckCircle2, Calculator, ArrowRight,
  ShieldAlert, Sparkles, Building2, User, Phone, Mail, FileText, Calendar
} from 'lucide-react';
import { Product } from '../types';
import { PRODUCTS } from '../data';

const QUOTABLE_PRODUCTS = PRODUCTS.filter(
  (product) =>
    product.id !== 'mkt-signage-standees-03' &&
    product.id !== 'mkt-custom-posters-01'
);

interface BulkQuotePageProps {
  selectedProduct: Product | null;
  onSubmitInquiry: (inquiryData: any) => void;
  setActivePage: (page: string) => void;
}

export default function BulkQuotePage({ selectedProduct, onSubmitInquiry, setActivePage }: BulkQuotePageProps) {
  // Available product catalogs list for dropdown
  const [activeProduct, setActiveProduct] = useState<Product>(selectedProduct || QUOTABLE_PRODUCTS[0]);
  const [quantity, setQuantity] = useState(selectedProduct?.minOrder || 10);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [inquiryId, setInquiryId] = useState('');

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [deadline, setDeadline] = useState('2026-08-31');
  const [notes, setNotes] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state if prop changes
  useEffect(() => {
    if (selectedProduct) {
      setActiveProduct(selectedProduct);
    }
  }, [selectedProduct]);

  useEffect(() => {
    setQuantity(activeProduct.minOrder || 1);
  }, [activeProduct.id, activeProduct.minOrder]);

  // Handle Logo Upload base64
  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Pricing calculations
  const getProductBulkPrice = (qty: number) => {
    let price = activeProduct.price;
    // Iterate downward to find matching volume discount tier
    const sortedTiers = [...activeProduct.bulkPricing].sort((a, b) => b.minQty - a.minQty);
    for (const tier of sortedTiers) {
      if (qty >= tier.minQty) {
        return tier.pricePerUnit;
      }
    }
    return price;
  };

  const currentUnitPrice = getProductBulkPrice(quantity);
  const totalCost = currentUnitPrice * quantity;
  const isQuoteRequired = activeProduct.availabilityStatus === 'quote_required';
  const minimumQuantity = activeProduct.minOrder || 1;

  // Handle Submit
  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!companyName || !contactName || !email || !phone) {
      alert('Please complete all mandatory corporate contact information.');
      return;
    }

    const uniqueId = `INQ-PRD-${Date.now().toString().slice(-4)}`;
    setInquiryId(uniqueId);

    const newInquiry = {
      id: uniqueId,
      companyName,
      contactName,
      email,
      phone,
      gstNumber,
      productName: activeProduct.name,
      quantity,
      deadline,
      logoUrl: logoPreview || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=40&q=80',
      status: 'pending' as const,
      createdAt: new Date().toLocaleDateString('en-IN'),
      notes: [
        notes,
        'Selected Color Finish: Default.',
        isQuoteRequired
          ? 'Price requested; no estimate displayed.'
          : `Dynamic bulk rate computed: ₹${currentUnitPrice}/unit. Total estimate: ₹${totalCost}.`,
      ]
        .filter(Boolean)
        .join(' '),
    };

    onSubmitInquiry(newInquiry);
    setSuccess(true);
  };

  return (
    <section className="py-12 bg-slate-50 min-h-screen text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Title */}
        <div className="max-w-3xl mb-10">
          <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">PROCURMENT INQUIRY ENGINE</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-none mt-1 mb-3">
            Request Standard Bulk Quote & Custom Logo Mockups
          </h1>
          <p className="text-sm text-slate-500 font-light leading-relaxed">
            Configure custom apparel or executive drinkware parameters below, upload vector logo artwork, and receive custom digital proof sheets and custom pricing structures from our design engineers in under 20 minutes.
          </p>
        </div>

        {success ? (
          /* Success message screen */
          <div className="max-w-2xl bg-white rounded-3xl p-8 shadow-xl border border-slate-100 mx-auto text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-6 border border-emerald-100">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Inquiry Successfully Generated</h2>
            <p className="text-sm text-slate-500 mb-6">
              Thank you, <strong>{contactName}</strong>. Your corporate bulk quote request has been routed to our accounts and artwork teams under the reference tracking code:
            </p>
            <div className="bg-slate-950 text-white rounded-2xl py-3.5 px-6 font-mono text-lg font-bold tracking-widest inline-block mb-6 shadow-md border border-slate-800">
              {inquiryId}
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 text-left border border-slate-100 text-xs text-slate-600 space-y-2.5 mb-8">
              <p>• <strong>Customized Merchandise:</strong> {activeProduct.name}</p>
              <p>
                • <strong>Selected Quantity:</strong> {quantity} Units
                {isQuoteRequired
                  ? ' (Pricing to be provided after review)'
                  : ` (Estimated unit rate: ₹${currentUnitPrice} per unit)`}
              </p>
              <p>• <strong>Corporate Hub:</strong> {companyName} {gstNumber && `(GSTIN: ${gstNumber})`}</p>
              <p>• <strong>Timeline Deadline:</strong> {deadline} with door-to-door direct fulfillment</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setActivePage('admin')}
                className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>Check Admin Console Tracking</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setSuccess(false);
                  setCompanyName('');
                  setContactName('');
                  setEmail('');
                  setPhone('');
                  setGstNumber('');
                  setLogoPreview(null);
                  setNotes('');
                }}
                className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-250 text-slate-800 rounded-xl text-xs font-bold transition-all"
              >
                Inquire For Another Product
              </button>
            </div>
          </div>
        ) : (
          /* Inquiry Form Configurator Split */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column (SPAN 7): Product & Canvas Configurator */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Product selector & details */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Selected Product for Inquiry</label>
                <select
                  value={activeProduct.id}
                  onChange={(e) => {
                    const found = QUOTABLE_PRODUCTS.find(p => p.id === e.target.value);
                    if (found) setActiveProduct(found);
                  }}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white mb-6"
                >
                  {QUOTABLE_PRODUCTS.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.category} - {prod.name}
                    </option>
                  ))}
                </select>

                {/* Selected Product info card */}
                <div className="flex flex-col sm:flex-row gap-5 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-full sm:w-28 aspect-square rounded-xl overflow-hidden bg-white shadow-xs shrink-0">
                    <img 
                      src={activeProduct.images[0]} 
                      alt={activeProduct.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{activeProduct.category}</span>
                    <h3 className="text-base font-extrabold text-slate-900 tracking-tight mt-0.5 mb-1.5">{activeProduct.name}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-light mb-3">{activeProduct.description}</p>
                    <div className="flex gap-2">
                      {activeProduct.colors.map(col => (
                        <span key={col.name} className="inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 shadow-xs">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: col.hex }} />
                          {col.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic 2D Logo Imprinter Visualizer Canvas */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2 text-left">Corporate Logo Print Mockup Preview</span>
                <div className="aspect-[16/10] bg-slate-50 rounded-2xl border border-slate-150 relative overflow-hidden flex items-center justify-center p-8 shadow-inner group">
                  <img 
                    src={activeProduct.images[0]} 
                    alt="Active merchandise product canvas" 
                    className="max-h-full max-w-full object-contain transition-transform group-hover:scale-102 duration-300"
                    referrerPolicy="no-referrer"
                  />
                  {logoPreview ? (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/95 backdrop-blur-md p-3 rounded-xl border border-white/40 shadow-2xl max-w-[120px] text-center animate-in zoom-in-75 duration-200">
                      <img src={logoPreview} alt="Logo mockup" className="max-h-[45px] object-contain mx-auto" referrerPolicy="no-referrer" />
                      <span className="text-[8px] font-bold text-slate-800 uppercase tracking-wider block mt-1.5">Branded Proof</span>
                    </div>
                  ) : (
                    <div className="absolute top-4 left-4 right-4 bg-slate-950/80 backdrop-blur-sm p-3 rounded-2xl text-white text-[11px] font-medium text-center flex items-center justify-center gap-1.5 border border-white/5 shadow-md">
                      <Upload className="w-3.5 h-3.5 animate-pulse" />
                      <span>Upload your brand artwork below to check instant laser imprint or embroidery mockups</span>
                    </div>
                  )}
                </div>

                {/* Logo Drag Area */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 hover:border-slate-350 rounded-2xl p-6 text-center cursor-pointer transition-all bg-slate-50/20 hover:bg-slate-50/80 mt-4 group"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                    accept="image/*"
                    className="hidden" 
                  />
                  {logoPreview ? (
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-left">
                        <img src={logoPreview} alt="Uploaded logo thumbnail" className="w-10 h-10 object-contain bg-white border rounded p-1" />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Brand logo verified</span>
                          <span className="text-[10px] text-slate-400">High fidelity print ready matrix</span>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLogoPreview(null);
                        }}
                        className="px-2 py-1 text-[10px] font-bold text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-all"
                      >
                        Remove logo
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="w-7 h-7 text-slate-400 group-hover:text-slate-600 transition-colors mb-1.5" />
                      <span className="text-xs font-bold text-slate-700">Choose corporate vector logo artwork file</span>
                      <span className="text-[9px] text-slate-400 mt-0.5">Supports AI, PDF, PNG, SVG, JPEG up to 10MB</span>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Right Column (SPAN 5): Dynamic Pricing matrix & Information Form */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Dynamic volume calculator widget */}
              {isQuoteRequired ? (
                <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-lg border border-slate-800">
                  <h3 className="text-sm font-bold mb-3">Pricing on Request</h3>
                  <p className="text-xs text-slate-300">
                    Add your requested quantity and specifications. The team will confirm pricing after reviewing your inquiry.
                  </p>
                </div>
              ) : (
              <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-lg border border-slate-800">
                <h3 className="text-sm font-bold mb-4 flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-orange-500" />
                  <span>Dynamic Bulk Pricing Matrix</span>
                </h3>

                <div className="grid grid-cols-3 gap-2 mb-6">
                  <div className="bg-white/5 p-2 rounded-xl border border-white/5 text-center">
                    <span className="block text-[9px] text-slate-400 uppercase">MRP</span>
                    <span className="block text-sm font-bold text-slate-300 line-through">₹{activeProduct.mrp}</span>
                  </div>
                  {activeProduct.bulkPricing.map((tier, idx) => (
                    <div key={idx} className="bg-white/10 p-2 rounded-xl border border-orange-500/30 text-center ring-2 ring-orange-500/10">
                      <span className="block text-[9px] font-bold text-orange-400 uppercase">{tier.minQty}+ Units</span>
                      <span className="block text-sm font-extrabold text-white">₹{tier.pricePerUnit}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-300">Set Order Volume:</span>
                    <input 
                      type="number" 
                      value={quantity}
                      min={minimumQuantity}
                      onChange={(e) => setQuantity(Math.max(minimumQuantity, parseInt(e.target.value) || minimumQuantity))}
                      className="w-20 px-2 py-1 text-center font-bold text-xs bg-white/10 border border-white/15 text-white rounded-lg focus:outline-none"
                    />
                  </div>

                  <input
                    type="range"
                    min={minimumQuantity}
                    max="1000"
                    step="10"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                    className="w-full h-1 bg-white/20 rounded-lg cursor-pointer accent-orange-500"
                  />

                  <div className="pt-2 border-t border-white/5 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wide">Rate Per Unit</span>
                      <span className="text-lg font-black text-orange-400">₹{currentUnitPrice}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wide">Estimated Subtotal</span>
                      <span className="text-xl font-black text-white">₹{totalCost.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* Contact and shipping information form */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Corporate Details:</h3>
                <p className="text-[11px] text-slate-400 mb-4">Complete the fields below to submit your inquiry and schedule design review meetings</p>

                <form onSubmit={handleFormSubmit} className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Company Name *</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Infosys Technologies Ltd."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>Your Name *</span>
                      </label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Raghav Gupta"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>Corporate Phone *</span>
                      </label>
                      <input 
                        type="tel" 
                        required
                        placeholder="e.g. 9811223344"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>Corporate Email *</span>
                      </label>
                      <input 
                        type="email" 
                        required
                        placeholder="e.g. procurement@infosys.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span>Corporate GSTIN (Optional)</span>
                      </label>
                      <input 
                        type="text" 
                        placeholder="e.g. 07AAAAA1111A1Z1"
                        value={gstNumber}
                        onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Target Delivery Deadline *</span>
                    </label>
                    <input 
                      type="date" 
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Additional Instructions (Optional)</label>
                    <textarea 
                      placeholder="e.g. Specify customized thread color details for embroidery, packaging specifications, region distribution lists..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  {/* Submit Trigger */}
                  <button
                    type="submit"
                    className="w-full py-4 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-4 cursor-pointer"
                  >
                    <span>Request Custom Bulk Quotation</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

            </div>

          </div>
        )}

      </div>
    </section>
  );
}
