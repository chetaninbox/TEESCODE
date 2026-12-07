import { useState, useRef, ChangeEvent, FormEvent } from 'react';
import { 
  Sparkles, Check, Package, Calculator, Shirt, CupSoda, 
  Cpu, Notebook, Printer, Plus, Minus, Upload, ShieldCheck, Heart, Send
} from 'lucide-react';
import { Product, CartItem } from '../types';

interface WelcomeKitsSectionProps {
  onAddToCart: (product: Product, quantity: number, selectedColor: string, customLogo?: string) => void;
  onSubmitInquiry: (inquiryData: any) => void;
}

export default function WelcomeKitsSection({ onAddToCart, onSubmitInquiry }: WelcomeKitsSectionProps) {
  // Predefined custom items to mix and match
  const CUSTOM_ITEMS = [
    { id: 'item-diary', name: 'Executive Vegan Leather Diary', category: 'Notebook', basePrice: 280, icon: <Notebook className="w-4 h-4" />, image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&q=80&w=200' },
    { id: 'item-flask', name: 'Intelli-Temp LED Thermos Flask', category: 'Drinkware', basePrice: 420, icon: <CupSoda className="w-4 h-4" />, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=200' },
    { id: 'item-pwr', name: '10,000 mAh Fast Charging Power Bank', category: 'Tech Accessories', basePrice: 650, icon: <Cpu className="w-4 h-4" />, image: 'https://images.unsplash.com/photo-1609592424085-f52f829f0775?auto=format&fit=crop&q=80&w=200' },
    { id: 'item-pen', name: 'Classic Brass Gold Retractable Pen', category: 'Stationery', basePrice: 95, icon: <Printer className="w-4 h-4" />, image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&q=80&w=200' },
    { id: 'item-clock', name: 'Natural Pinewood Desk Table Clock', category: 'Desk Accessories', basePrice: 220, icon: <Package className="w-4 h-4" />, image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=200' },
    { id: 'item-polo', name: 'Combed Cotton Bio-Washed Polo T-Shirt', category: 'Corporate Apparel', basePrice: 380, icon: <Shirt className="w-4 h-4" />, image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=200' },
  ];

  const PRESETS = [
    {
      name: 'Onboarding Basic Kit',
      items: ['item-diary', 'item-pen', 'item-flask'],
      boxColor: 'Matte Black',
      boxColorHex: '#111827'
    },
    {
      name: 'Executive Tech Kit',
      items: ['item-diary', 'item-pwr', 'item-flask', 'item-pen'],
      boxColor: 'Midnight Blue',
      boxColorHex: '#1E3A8A'
    },
    {
      name: 'Green Carbon-Neutral Kit',
      items: ['item-diary', 'item-pen', 'item-clock'],
      boxColor: 'Kraft Brown',
      boxColorHex: '#D7C49E'
    }
  ];

  // State Management
  const [selectedItems, setSelectedItems] = useState<string[]>(['item-diary', 'item-flask', 'item-pen']);
  const [boxColor, setBoxColor] = useState('Matte Black');
  const [quantity, setQuantity] = useState(50);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Quote input form state
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [deadline, setDeadline] = useState('2026-08-31');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Logo upload simulation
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

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setSelectedItems(preset.items);
    setBoxColor(preset.boxColor);
  };

  const handleToggleItem = (itemId: string) => {
    if (selectedItems.includes(itemId)) {
      if (selectedItems.length > 1) {
        setSelectedItems(selectedItems.filter(id => id !== itemId));
      }
    } else {
      setSelectedItems([...selectedItems, itemId]);
    }
  };

  // Base costs calculation
  const boxBasePrice = 120; // Price of custom box with foam cavities
  const selectedItemsCost = CUSTOM_ITEMS
    .filter(item => selectedItems.includes(item.id))
    .reduce((sum, item) => sum + item.basePrice, 0);

  const unitPriceBeforeDiscount = boxBasePrice + selectedItemsCost;

  // Calculate sliding volume discounts
  const getVolumeDiscountFactor = (qty: number) => {
    if (qty >= 250) return 0.78; // 22% off unit price for enterprise volume
    if (qty >= 100) return 0.85; // 15% off unit price
    if (qty >= 50) return 0.90;  // 10% off unit price
    return 1.0;                  // standard base rate
  };

  const discountFactor = getVolumeDiscountFactor(quantity);
  const finalUnitPrice = Math.round(unitPriceBeforeDiscount * discountFactor);
  const estimatedOrderValue = finalUnitPrice * quantity;

  // Form Submit Handler
  const handleRequestKitQuote = (e: FormEvent) => {
    e.preventDefault();
    if (!companyName || !contactName || !email || !phone) {
      alert('Please fill out all required details.');
      return;
    }

    const itemsSummary = CUSTOM_ITEMS
      .filter(item => selectedItems.includes(item.id))
      .map(item => item.name)
      .join(', ');

    const newInquiry = {
      id: `INQ-KIT-${Date.now().toString().slice(-4)}`,
      companyName,
      contactName,
      email,
      phone,
      gstNumber,
      productName: `Custom Onboarding Kit (${boxColor} - ${selectedItems.length} items: ${itemsSummary})`,
      quantity,
      deadline,
      logoUrl: logoPreview || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=40&q=80',
      status: 'pending' as const,
      createdAt: new Date().toLocaleDateString('en-IN'),
      notes: `Dynamic customizer configuration. Selected Box Color: ${boxColor}. Included custom elements: ${itemsSummary}. Estimated rate: ₹${finalUnitPrice} per kit.`,
    };

    onSubmitInquiry(newInquiry);
    setFormSubmitted(true);
  };

  return (
    <section className="py-12 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Title Block */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1 px-3 py-1 bg-orange-50 rounded-full border border-orange-100 text-xs font-bold text-orange-600 mb-3 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive HR Studio</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-none mb-3">
            Design Your Custom Welcome Kit
          </h1>
          <p className="text-sm text-slate-500 font-light leading-relaxed">
            Mix & match high-end corporate elements, configure custom storage box dimensions, upload your corporate logo, and compute dynamic volume quotes instantly.
          </p>
        </div>

        {formSubmitted ? (
          /* Success Screen */
          <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 text-center shadow-xl border border-slate-100 animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-6 border border-emerald-100">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Inquiry Submitted Successfully!</h2>
            <p className="text-sm text-slate-500 mb-6">
              Thank you, <strong>{contactName}</strong>! Your customized welcome kit configuration has been recorded under the tracking ID <strong>INQ-KIT-{Date.now().toString().slice(-4)}</strong>. 
            </p>
            <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-100 mb-6 text-xs text-slate-600 space-y-2">
              <p>• <strong>Corporate Hub:</strong> {companyName}</p>
              <p>• <strong>Kit Composition:</strong> {selectedItems.length} custom-fit items in {boxColor} Packaging</p>
              <p>• <strong>Volume Requirement:</strong> {quantity} kits (Rate: ₹{finalUnitPrice} per unit)</p>
              <p>• <strong>Account Officer assigned:</strong> Raghav G. (Response time under 20 minutes)</p>
            </div>
            <button
              onClick={() => {
                setFormSubmitted(false);
                setCompanyName('');
                setContactName('');
                setEmail('');
                setPhone('');
                setGstNumber('');
                setLogoPreview(null);
              }}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              Configure Another Welcome Kit
            </button>
          </div>
        ) : (
          /* Interactive Layout Split */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column (SPAN 7): Interactive Options & Canvas Visualizer */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Dynamic 3D Box Canvas Visualizer */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 relative overflow-hidden">
                <span className="absolute top-4 left-4 z-10 px-2 py-0.5 bg-slate-950 text-white text-[9px] font-mono rounded border border-white/20 uppercase tracking-widest">
                  Live 3D Customizer Mockup
                </span>
                
                {/* Visualizer Canvas box */}
                <div className="aspect-[16/10] bg-slate-100 rounded-2xl relative flex items-center justify-center overflow-hidden border border-slate-200 shadow-inner group">
                  
                  {/* Base Box Canvas Layer */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-8 transition-transform group-hover:scale-[1.02] duration-500">
                    <img 
                      src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=800&h=500" 
                      alt="Premium gift packaging box with cavities" 
                      className="w-full h-full object-cover rounded-xl filter brightness-[0.7] contrast-[1.05]"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Colored Box Tint overlay based on state */}
                  <div 
                    className="absolute inset-0 opacity-45 mix-blend-multiply pointer-events-none transition-all duration-300"
                    style={{
                      backgroundColor: 
                        boxColor === 'Matte Black' ? '#111827' :
                        boxColor === 'Midnight Blue' ? '#1E40AF' :
                        boxColor === 'Kraft Brown' ? '#B45309' : '#111827'
                    }}
                  />

                  {/* Brand Logo Watermark Overlay Simulation */}
                  {logoPreview ? (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/30 shadow-xl max-w-[140px] text-center animate-in fade-in zoom-in-75 duration-300">
                      <img 
                        src={logoPreview} 
                        alt="Corporate upload preview" 
                        className="max-h-[50px] object-contain mx-auto"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[8px] font-bold text-slate-800 uppercase tracking-wider block mt-1">Logo Applied</span>
                    </div>
                  ) : (
                    <div className="absolute bg-black/60 backdrop-blur-sm px-4 py-2.5 rounded-full border border-white/10 text-white text-[11px] font-semibold text-center flex items-center gap-1.5 shadow-lg">
                      <Upload className="w-3.5 h-3.5 animate-bounce" />
                      <span>Upload Logo below to check mockup</span>
                    </div>
                  )}

                  {/* Dynamic overlay indicators listing included icons */}
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 pointer-events-none z-10">
                    {CUSTOM_ITEMS.filter(i => selectedItems.includes(i.id)).map(item => (
                      <span key={item.id} className="px-2 py-1 bg-white/20 backdrop-blur-md rounded-lg text-[10px] font-bold text-white border border-white/10 flex items-center gap-1 shadow-xs">
                        {item.icon}
                        <span className="max-w-[100px] truncate">{item.name}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Box Outer Wrap Swatch */}
                <div className="mt-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Custom Box Texture:</h3>
                    <p className="text-[11px] text-slate-400">High-density rigid cardboard case with customized foam slots</p>
                  </div>
                  <div className="flex gap-2">
                    {PRESETS.map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => setBoxColor(p.boxColor)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          boxColor === p.boxColor
                            ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-350'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: p.boxColorHex }} />
                        <span>{p.boxColor}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Predefined Ready Kits Quick Presets */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 text-left">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  <span>Choose Ready Kit Blueprint Templates</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PRESETS.map((preset, idx) => {
                    const isPresetActive = selectedItems.length === preset.items.length && 
                      preset.items.every(id => selectedItems.includes(id)) &&
                      boxColor === preset.boxColor;

                    return (
                      <button
                        key={idx}
                        onClick={() => handleApplyPreset(preset)}
                        className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between h-[110px] ${
                          isPresetActive
                            ? 'border-orange-500 bg-orange-50/20 ring-2 ring-orange-50'
                            : 'border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50/50'
                        }`}
                      >
                        <div>
                          <span className="text-xs font-bold text-slate-900 block leading-tight">{preset.name}</span>
                          <span className="text-[10px] text-slate-400 mt-1 block font-medium">Box: {preset.boxColor}</span>
                        </div>
                        <span className="text-[10px] font-bold text-orange-600 block mt-2 uppercase tracking-wide">
                          {preset.items.length} Elements Included
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Select Individual Items Grid */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 text-left">
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-slate-900">Configure Onboarding Elements:</h3>
                  <p className="text-[11px] text-slate-400">Toggle boxes below to add or remove individual products from the onboarding case</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {CUSTOM_ITEMS.map((item) => {
                    const isChecked = selectedItems.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleToggleItem(item.id)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isChecked
                            ? 'border-slate-900 bg-slate-50 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200/50">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="text-left">
                            <span className="text-xs font-bold text-slate-900 leading-tight block line-clamp-1">{item.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">Base price: ₹{item.basePrice}</span>
                          </div>
                        </div>

                        {/* Interactive toggle circular button */}
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                          isChecked 
                            ? 'border-slate-950 bg-slate-950 text-white' 
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isChecked && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Right Column (SPAN 5): Dynamic Pricing, Logo Upload, Quote Form */}
            <div className="lg:col-span-5 space-y-6 text-left">
              
              {/* Quote dynamic billing card */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800">
                <h3 className="text-base font-bold mb-4 flex items-center gap-1.5">
                  <Calculator className="w-5 h-5 text-orange-500 animate-pulse" />
                  <span>Real-time Quote Summary</span>
                </h3>

                <div className="space-y-2 text-xs text-slate-300 pb-4 border-b border-white/10">
                  <div className="flex justify-between">
                    <span>Premium rigid box pack (with custom insert cavities)</span>
                    <span className="font-mono text-white">₹{boxBasePrice}</span>
                  </div>
                  {CUSTOM_ITEMS.filter(i => selectedItems.includes(i.id)).map(item => (
                    <div key={item.id} className="flex justify-between pl-3 border-l border-orange-500/30">
                      <span>• {item.name}</span>
                      <span className="font-mono text-white">₹{item.basePrice}</span>
                    </div>
                  ))}
                </div>

                <div className="py-4 border-b border-white/10 space-y-3.5">
                  {/* Quantity Configurator */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-300">Set Order Volume:</span>
                    <div className="flex items-center gap-1 bg-white/10 rounded-lg p-1 border border-white/10">
                      <button 
                        type="button"
                        onClick={() => setQuantity(Math.max(10, quantity - 10))}
                        className="p-1 hover:bg-white/20 rounded text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input 
                        type="number" 
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(10, parseInt(e.target.value) || 0))}
                        className="w-14 bg-transparent border-none text-center font-bold text-xs focus:outline-none"
                      />
                      <button 
                        type="button"
                        onClick={() => setQuantity(quantity + 10)}
                        className="p-1 hover:bg-white/20 rounded text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Range slider */}
                  <input
                    type="range"
                    min="10"
                    max="1000"
                    step="10"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                    className="w-full h-1 bg-white/20 rounded-lg cursor-pointer accent-orange-500"
                  />

                  {/* Volume Discounts */}
                  <div className="flex justify-between items-center text-xs text-slate-400 font-medium bg-white/5 rounded-xl p-3 border border-white/5">
                    <span>Applicable Tier discount:</span>
                    <span className="font-bold text-orange-400">
                      {quantity >= 250 ? 'Enterprise 22% OFF' : 
                       quantity >= 100 ? 'Volume Saver 15% OFF' : 
                       quantity >= 50 ? 'Bulk Starter 10% OFF' : 'Standard Rate'}
                    </span>
                  </div>
                </div>

                {/* Cumulative pricing result display */}
                <div className="pt-4 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Estimated Cost/Kit</span>
                    <span className="text-xl font-extrabold text-orange-500 font-mono">₹{finalUnitPrice}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold">Estimated Order Value</span>
                    <span className="text-2xl font-black text-white font-mono">₹{estimatedOrderValue.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Logo File Uploader Area */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-2">Upload Corporate Logo:</h3>
                <p className="text-[11px] text-slate-400 mb-4">Upload a high-resolution transparent PNG or SVG vector artwork file to render on mockup</p>

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 hover:border-orange-500/40 rounded-2xl p-6 text-center cursor-pointer hover:bg-orange-50/10 transition-all group"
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
                      <div className="flex items-center gap-3">
                        <img src={logoPreview} alt="Logo thumb" className="w-12 h-12 object-contain bg-slate-50 p-1 border rounded-lg" />
                        <div className="text-left">
                          <span className="text-xs font-bold text-slate-900 block">Logo Uploaded!</span>
                          <span className="text-[10px] text-slate-400">Auto-vectorizing colors...</span>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLogoPreview(null);
                        }}
                        className="px-2.5 py-1 text-[10px] bg-red-50 text-red-600 hover:bg-red-100 font-bold rounded-lg transition-all"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="w-8 h-8 text-slate-400 group-hover:text-orange-500 transition-colors mb-2" />
                      <span className="text-xs font-bold text-slate-700 group-hover:text-slate-900">Drag & drop or browse logo files</span>
                      <span className="text-[9px] text-slate-400 mt-1">Supports AI, PDF, PNG, SVG up to 10MB</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Quote request info form */}
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Corporate Details:</h3>
                <p className="text-[11px] text-slate-400 mb-4">Provide details to submit custom kit and receive pre-production actual proofs</p>
                
                <form onSubmit={handleRequestKitQuote} className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Company Name *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. HDFC Bank Ltd."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-slate-50/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Name *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Shreya Saxena"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-slate-50/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mobile / Phone *</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="e.g. 9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address *</label>
                      <input 
                        type="email" 
                        required
                        placeholder="e.g. hr@hdfc.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-slate-50/50"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Corporate GSTIN (Optional)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 07AAAAA1111A1Z1"
                        value={gstNumber}
                        onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Desired Delivery Deadline *</label>
                    <input 
                      type="date" 
                      required
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 bg-slate-50/50"
                    />
                  </div>

                  {/* Submission Button */}
                  <button
                    type="submit"
                    className="w-full mt-4 py-3.5 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-orange-500/10 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Submit Custom Kit Quote</span>
                    <Send className="w-3.5 h-3.5" />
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
