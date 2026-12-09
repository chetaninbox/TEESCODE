import { useState, useRef, useEffect } from 'react';
import { 
  Star, Upload, Check, AlertCircle, ShoppingBag, 
  ChevronLeft, ChevronRight, Maximize2, Play, Pause, Volume2, VolumeX, X,
  ArrowLeft, CheckCircle2, ShoppingCart, HelpCircle, Plus, Minus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem } from '../types';

interface TShirtDetailPageProps {
  setActivePage: (page: string) => void;
  onAddToCart: (product: Product, quantity: number, selectedColor: string, customLogo?: string) => void;
}

// Sizing definition
interface SizeSelection {
  S: number;
  M: number;
  L: number;
  XL: number;
  XXL: number;
}

export const FIFTEEN_COLORS = [
  { name: 'Black', hex: '#18181b', filter: 'brightness(0.28) contrast(1.15)' },
  { name: 'Navy', hex: '#1e3b70', filter: 'invert(12%) sepia(75%) saturate(3000%) hue-rotate(215deg) brightness(0.85)' },
  { name: 'Red', hex: '#dc2626', filter: 'invert(18%) sepia(85%) saturate(4500%) hue-rotate(350deg) brightness(1.05)' },
  { name: 'Gray', hex: '#94a3b8', filter: 'invert(60%) sepia(6%) saturate(600%) brightness(1.05) contrast(0.95)' },
  { name: 'White', hex: '#f8fafc', filter: 'invert(92%) sepia(10%) saturate(100%) brightness(1.2) contrast(0.9)' },
  { name: 'Maroon', hex: '#7f1d1d', filter: 'invert(12%) sepia(75%) saturate(3500%) hue-rotate(335deg) brightness(0.65)' },
  { name: 'Royal Blue', hex: '#2563eb', filter: 'invert(22%) sepia(85%) saturate(3800%) hue-rotate(210deg) brightness(1.1)' },
  { name: 'Orange', hex: '#f97316', filter: 'invert(45%) sepia(85%) saturate(3200%) hue-rotate(12deg) brightness(1.1)' },
  { name: 'Purple', hex: '#7c3aed', filter: 'invert(22%) sepia(85%) saturate(3200%) hue-rotate(255deg) brightness(0.9)' },
  { name: 'Pink', hex: '#f472b6', filter: 'invert(65%) sepia(55%) saturate(1800%) hue-rotate(310deg) brightness(1.1)' },
  { name: 'Yellow', hex: '#facc15', filter: 'invert(75%) sepia(75%) saturate(2200%) hue-rotate(15deg) brightness(1.2)' },
  { name: 'SkyBlue', hex: '#38bdf8', filter: 'invert(60%) sepia(65%) saturate(2000%) hue-rotate(185deg) brightness(1.15)' },
  { name: 'DarkGreen', hex: '#064e3b', filter: 'invert(15%) sepia(75%) saturate(1800%) hue-rotate(115deg) brightness(0.65)' },
  { name: 'Lime', hex: '#a3e635', filter: 'invert(75%) sepia(80%) saturate(1800%) hue-rotate(55deg) brightness(1.1)' },
  { name: 'Green', hex: '#16a34a', filter: 'invert(28%) sepia(75%) saturate(2200%) hue-rotate(105deg) brightness(0.95)' }
];

export default function TShirtDetailPage({ setActivePage, onAddToCart }: TShirtDetailPageProps) {
  // Option state
  const [selectedQtyOption, setSelectedQtyOption] = useState<number>(2); // Default to 2 Pcs Sample
  const [sizes, setSizes] = useState<SizeSelection>({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
  const [customText, setCustomText] = useState<string>('');
  const [uploadedLogo, setUploadedLogo] = useState<string | null>(null);
  const [uploadedLogoName, setUploadedLogoName] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('Black');

  const activeColorObj = FIFTEEN_COLORS.find(c => c.name === selectedColor) || FIFTEEN_COLORS[0];

  // Media gallery states
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isMaximized, setIsMaximized] = useState(false);

  // Floating video widget states
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [showVideoWidget, setShowVideoWidget] = useState(true);

  // Success screen overlay state
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Product definition for App state tracking
  const tshirtProduct: Product = {
    id: 'app-polo-custom-print',
    name: 'Customized Polo T-Shirt With Your Company Logo',
    category: 'Corporate Apparel',
    description: 'Customized Polo T-Shirt with high density logo printing/embroidery.',
    images: [
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=600',
    ],
    mrp: 1622,
    price: 1449,
    rating: 4.3,
    reviewsCount: 854,
    colors: [
      { name: 'Charcoal Black', hex: '#18181b' },
      { name: 'Navy Blue', hex: '#1E3A8A' },
      { name: 'Royal Blue', hex: '#2563EB' },
    ],
    inStock: true,
    bulkPricing: [
      { minQty: 2, pricePerUnit: 1449 },
      { minQty: 50, pricePerUnit: 1199 },
    ],
    features: ['200 GSM Pique Cotton', 'Anti-Pilling', 'Bio-Washed'],
  };

  const QTY_OPTIONS = [
    { label: '2 Pcs Sample', value: 2 },
    { label: '5 Pcs', value: 5 },
    { label: '10 Pcs', value: 10 },
    { label: '15 Pcs', value: 15 },
    { label: '20 Pcs', value: 20 },
    { label: '30 Pcs', value: 30 },
    { label: '50 Pcs', value: 50 },
    { label: '75 Pcs', value: 75 },
    { label: '100 Pcs', value: 100 },
  ];

  const totalSelectedQty = Object.values(sizes).reduce((sum, q) => sum + q, 0);

  const handleQtyOptionClick = (qty: number) => {
    setSelectedQtyOption(qty);
    // Reset sizes to default or fit the selected option
    setSizes({ S: 0, M: 0, L: 0, XL: 0, XXL: 0 });
  };

  const handleSizeChange = (size: keyof SizeSelection, change: number) => {
    const currentVal = sizes[size];
    const newVal = Math.max(0, currentVal + change);
    
    // Check if we exceed selectedQtyOption
    const prospectiveTotal = totalSelectedQty - currentVal + newVal;
    if (prospectiveTotal <= selectedQtyOption) {
      setSizes({
        ...sizes,
        [size]: newVal,
      });
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedLogoName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedLogo(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerLogoUpload = () => {
    fileInputRef.current?.click();
  };

  const handleAddToCartClick = () => {
    if (totalSelectedQty < selectedQtyOption) {
      alert(`Please select all ${selectedQtyOption} pieces across sizes before adding to cart. Selected: ${totalSelectedQty}/${selectedQtyOption}`);
      return;
    }

    onAddToCart(
      tshirtProduct, 
      selectedQtyOption, 
      selectedColor, 
      uploadedLogo || undefined
    );
    setShowSuccessModal(true);
  };

  // Autoplay or toggle video controls
  const toggleVideoPlay = () => {
    if (videoRef.current) {
      if (videoPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(err => console.log('Autoplay error', err));
      }
      setVideoPlaying(!videoPlaying);
    }
  };

  const toggleVideoMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoMuted;
      setVideoMuted(!videoMuted);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 text-left bg-white min-h-screen relative">
      
      {/* Top Breadcrumb or Return to Home */}
      <button 
        onClick={() => setActivePage('home')}
        className="mb-6 flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-orange-600 transition-colors uppercase tracking-wider cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Design Studio
      </button>

      {/* Main product display columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ===============================================================
            LEFT SIDE PANEL (PRODUCT MOCKUP & CAROUSEL)
            =============================================================== */}
        <div className="lg:col-span-6 flex flex-col gap-6 select-none">
          <div className="relative w-full aspect-square bg-[#FAFAFA] rounded-3xl overflow-hidden border border-slate-100 flex flex-col justify-between p-6 shadow-xs group">
            
            {/* Background design elements */}
            <div className="absolute top-8 left-8 text-left opacity-20 pointer-events-none">
              <span className="text-[12px] font-mono tracking-widest text-slate-400 block uppercase">Premium Wear</span>
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter mt-1 leading-none uppercase">
                Customized<br/>Polo Tshirt
              </h1>
              <p className="text-[10px] font-bold text-slate-500 tracking-wider mt-1 uppercase">WITH YOUR COMPANY LOGO</p>
            </div>

            {/* Grid dot patterns */}
            <div className="absolute top-8 right-8 grid grid-cols-3 gap-1 opacity-25">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
              ))}
            </div>

            <div className="absolute bottom-16 left-8 grid grid-cols-5 gap-1.5 opacity-20">
              {[...Array(25)].map((_, i) => (
                <div key={i} className="w-1 h-1 bg-slate-900 rounded-full" />
              ))}
            </div>

            {/* Main Image content - Front and Back mockup */}
            <div className="relative w-full flex-1 flex items-center justify-center gap-6 py-6 z-10">
              {/* Front Polo view with dynamically overlaid custom logo */}
              <div className="relative flex-1 flex flex-col items-center">
                <div className="relative w-full aspect-[4/5] max-h-[300px] flex items-center justify-center">
                  <img 
                    src="https://res.cloudinary.com/aozorcfz/image/upload/v1783663223/Screenshot_2026-07-10_at_11.27.21_AM_u0hfpx.png" 
                    alt="Custom T-Shirt Front" 
                    className="w-full h-full object-contain drop-shadow-lg transition-all duration-300"
                    style={{ filter: activeColorObj.filter }}
                    referrerPolicy="no-referrer"
                  />
                  {/* Front Logo overlay spot */}
                  <div className="absolute top-[31%] left-[58%] -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex flex-col items-center justify-center pointer-events-none select-none">
                    {uploadedLogo ? (
                      <img 
                        src={uploadedLogo} 
                        alt="Overlaid logo" 
                        className="w-full h-full object-contain filter drop-shadow-md" 
                      />
                    ) : (
                      <div className="flex flex-col items-center leading-none text-orange-500 font-extrabold text-[5px] text-center uppercase tracking-tighter border border-dashed border-orange-500/40 p-0.5 rounded bg-white/85">
                        <span className="text-[3px] text-slate-400 font-medium">YOUR</span>
                        <span>LOGO</span>
                        <span className="text-[3px] text-slate-400 font-medium">HERE</span>
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[9px] font-black text-slate-400 tracking-wider mt-2 bg-slate-100 px-2 py-0.5 rounded uppercase">FRONT</span>

                {/* AI Image indicator pointer line */}
                <div className="absolute top-[35%] right-0 translate-x-1/3 flex flex-col items-start select-none pointer-events-none">
                  <span className="text-[9px] font-bold text-slate-400 font-mono tracking-widest uppercase">AI Image</span>
                  <svg className="w-8 h-8 text-slate-400 -mt-1 -scale-x-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l4-4m-4 4l4 4" />
                  </svg>
                </div>
              </div>

              {/* Back Polo view with back logo option */}
              <div className="relative flex-1 flex flex-col items-center border-l border-dashed border-slate-200 pl-4">
                <div className="relative w-full aspect-[4/5] max-h-[300px] flex items-center justify-center">
                  <img 
                    src="https://res.cloudinary.com/aozorcfz/image/upload/v1783663223/Screenshot_2026-07-10_at_11.27.21_AM_u0hfpx.png" 
                    alt="Custom T-Shirt Back" 
                    className="w-full h-full object-contain drop-shadow-lg transition-all duration-300"
                    style={{ filter: `${activeColorObj.filter} brightness(0.95)` }}
                    referrerPolicy="no-referrer"
                  />
                  {/* Back Logo overlay spot */}
                  <div className="absolute top-[33%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full flex flex-col items-center justify-center pointer-events-none select-none">
                    <div className="w-full h-full rounded-full border border-dashed border-orange-500 flex flex-col items-center justify-center bg-transparent scale-90">
                      {uploadedLogo ? (
                        <img 
                          src={uploadedLogo} 
                          alt="Overlaid logo back" 
                          className="w-7 h-7 object-contain opacity-85 filter drop-shadow" 
                        />
                      ) : (
                        <span className="text-[6px] font-black text-orange-500 tracking-tighter text-center uppercase leading-none">
                          YOUR<br/>LOGO<br/>HERE
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-[9px] font-black text-slate-400 tracking-wider mt-2 bg-slate-100 px-2 py-0.5 rounded uppercase">BACK</span>
              </div>
            </div>

            {/* Bottom Controls Row */}
            <div className="flex justify-between items-end z-10 w-full mt-auto">
              
              {/* Real fabric/close-up preview circle */}
              <div className="relative flex items-center gap-2 select-none">
                <div className="w-12 h-12 rounded-full border border-white/60 overflow-hidden shadow-md bg-slate-200">
                  <img 
                    src="https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=150" 
                    alt="Pique Fabric Close-up" 
                    className="w-full h-full object-cover filter contrast-125"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[9px] font-black text-slate-800 tracking-widest uppercase">Real Image</span>
                  <span className="text-[7px] font-mono text-slate-400 uppercase tracking-widest leading-none">200 GSM Pique</span>
                </div>
              </div>

              {/* Sizes list */}
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-bold text-slate-800 tracking-wider uppercase mb-1">Available Sizes –</span>
                <div className="flex gap-1">
                  {['S', 'M', 'L', 'XL', 'XXL'].map(size => (
                    <span key={size} className="w-6 h-6 border border-slate-300 rounded flex items-center justify-center text-[9px] font-bold text-slate-700 bg-white">
                      {size}
                    </span>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => setIsMaximized(true)}
                className="p-2 bg-white rounded-full border border-slate-200 text-slate-600 hover:text-orange-500 shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

          </div>

          {/* Carousel Thumbnail Navigation */}
          <div className="flex justify-center gap-3">
            {[
              'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=300',
              'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=300'
            ].map((imgUrl, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIdx(idx)}
                className={`w-14 h-14 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                  activeImageIdx === idx ? 'border-orange-500 scale-105 shadow-xs' : 'border-slate-200 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={imgUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        {/* ===============================================================
            RIGHT SIDE PANEL (PRODUCT BUILDER FORM CONFIGURATION)
            =============================================================== */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Headline Title */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Customized Polo T-Shirt With Your Company Logo | Order Logo Printed Tees | teescode.store
            </h1>
            
            {/* Reviews and Orders Curation */}
            <div className="flex flex-wrap items-center gap-3 mt-4 text-xs font-bold text-slate-600">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-slate-900 font-extrabold ml-1">4.3</span>
                <span className="text-slate-400 font-medium">(854 Reviews)</span>
              </div>
              <span className="text-slate-300">•</span>
              <span className="text-orange-600 font-black tracking-wide bg-orange-50 px-2 py-0.5 rounded">
                12240+ Orders Delivered
              </span>
            </div>
          </div>

          {/* Pricing Panel Box */}
          <div className="bg-[#FAFAFA] border border-slate-100 rounded-2xl p-4 flex flex-col gap-1">
            <div className="flex items-baseline gap-3">
              <span className="text-slate-400 line-through text-lg font-bold">₹1,622.00</span>
              <span className="text-3xl font-black text-slate-900">₹1,449.00</span>
              <span className="bg-[#FF6B00] text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
                SAVE 11%
              </span>
            </div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
              Inclusive of All Taxes
            </span>
          </div>

          {/* Big Upload Your Logo Button */}
          <div className="space-y-2">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleLogoUpload} 
              accept="image/*" 
              className="hidden" 
            />
            
            <button
              onClick={triggerLogoUpload}
              className="w-full py-4 bg-[#FF6B00] hover:bg-[#E05E00] text-white font-extrabold text-sm sm:text-base uppercase tracking-widest rounded-2xl shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-3 border border-orange-400/20"
            >
              <Upload className="w-5 h-5 text-white animate-bounce" />
              <span>{uploadedLogo ? 'Change Uploaded Logo' : 'Upload Your Logo'}</span>
            </button>

            {uploadedLogoName && (
              <div className="flex items-center gap-2 text-xs text-green-600 font-bold justify-center bg-green-50 py-1.5 px-3 rounded-xl">
                <Check className="w-4 h-4 shrink-0" />
                <span>Uploaded: {uploadedLogoName}</span>
              </div>
            )}
          </div>

          {/* Guidelines Box */}
          <div className="bg-[#FFF9F2] border border-[#FFE8D1] rounded-2xl p-4 flex gap-3 text-xs">
            <AlertCircle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
            <div className="space-y-2 text-left leading-relaxed text-[#8F5B2F]">
              <p className="font-extrabold text-orange-950">
                We'll Send Design for Approval After Order is Placed/Confirmed
              </p>
              <p className="font-medium opacity-90">
                Don't have a logo? No problem! Place your order with text only — our team will create and share a custom design for you.
              </p>
            </div>
          </div>

          {/* Customization Textarea */}
          <div className="space-y-2 text-left">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-slate-900 uppercase tracking-widest">
                Any Text or Customization Needed (Optional)
              </span>
              <span title="Specify position, embroidery vs print, font preference, etc.">
                <HelpCircle className="w-4 h-4 text-slate-400" />
              </span>
            </div>
            <textarea
              placeholder="Write here e.g. 'Embroider logo on the left breast, and print 'Team Alpha' on the back...'"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full min-h-[100px] p-4 bg-white border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all leading-relaxed"
            />
          </div>

          {/* Bulk Quantities selection pills */}
          <div className="space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-black text-slate-900 uppercase tracking-widest">
                QUANTITY: {selectedQtyOption} PCS SAMPLE
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                Discounts apply automatically
              </span>
            </div>

            {/* Grid layout of buttons */}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {QTY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => handleQtyOptionClick(opt.value)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    selectedQtyOption === opt.value
                      ? 'bg-slate-900 border-slate-900 text-white shadow-sm scale-102'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selection Progress bar with size counters */}
          <div className="bg-[#FFF9F2] border border-[#FFE8D1] rounded-2xl p-4 sm:p-5 flex flex-col gap-4 text-left">
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-extrabold text-orange-950">Select {selectedQtyOption} pieces.</span>
              <span className="text-xs font-bold text-orange-600">
                Selected: {totalSelectedQty}/{selectedQtyOption}
              </span>
            </div>

            {/* Custom styled progress indicator bar */}
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-orange-500 transition-all duration-300" 
                style={{ width: `${Math.min(100, (totalSelectedQty / selectedQtyOption) * 100)}%` }}
              />
            </div>

            {/* Size item count rows */}
            <div className="space-y-2.5 divide-y divide-[#FFE8D1]/40">
              {([
                { key: 'S', name: 'S (36)' },
                { key: 'M', name: 'M (38)' },
                { key: 'L', name: 'L (40)' },
                { key: 'XL', name: 'XL (42)' },
                { key: 'XXL', name: 'XXL (44)' },
              ] as const).map((sz, idx) => (
                <div key={sz.key} className={`flex justify-between items-center pt-2.5 ${idx === 0 ? '!pt-0' : ''}`}>
                  <span className="text-xs font-extrabold text-orange-900">{sz.name}</span>
                  
                  {/* Plus/Minus counts */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleSizeChange(sz.key, -1)}
                      disabled={sizes[sz.key] === 0}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center border border-[#FFE8D1] font-bold text-xs bg-white text-orange-950 transition-colors cursor-pointer hover:bg-orange-50 disabled:opacity-30 disabled:pointer-events-none`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-xs font-black text-slate-800">
                      {sizes[sz.key]}
                    </span>
                    <button
                      onClick={() => handleSizeChange(sz.key, 1)}
                      disabled={totalSelectedQty >= selectedQtyOption}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center border border-[#FFE8D1] font-bold text-xs bg-white text-orange-950 transition-colors cursor-pointer hover:bg-orange-50 disabled:opacity-30 disabled:pointer-events-none`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* COLOR SELECTOR 15-COLOR GRID ATTACHMENT */}
          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-black text-slate-950 uppercase tracking-widest block">
                COLOR: {selectedColor.toUpperCase()}
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                Real-time premium fabrics
              </span>
            </div>
            
            <div className="grid grid-cols-5 gap-3">
              {FIFTEEN_COLORS.map((color) => {
                const isSelected = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    id={`color-select-${color.name.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setSelectedColor(color.name)}
                    className="flex flex-col items-center gap-1 focus:outline-none group/colorBtn cursor-pointer"
                    title={`Select ${color.name}`}
                  >
                    <div 
                      className={`w-full aspect-square bg-white rounded-xl border-2 flex items-center justify-center p-1 relative transition-all duration-200 ${
                        isSelected 
                          ? 'border-black ring-1 ring-black shadow-md scale-102' 
                          : 'border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {/* Polo mini graphic with color filter */}
                      <img 
                        src="https://res.cloudinary.com/aozorcfz/image/upload/v1783663223/Screenshot_2026-07-10_at_11.27.21_AM_u0hfpx.png" 
                        alt={color.name}
                        className="w-full h-full object-contain"
                        style={{ filter: color.filter }}
                        referrerPolicy="no-referrer"
                      />

                      {/* Mini front logo overlay on the selection card */}
                      <div className="absolute top-[31%] left-[58%] -translate-x-1/2 -translate-y-1/2 w-2 h-2 pointer-events-none select-none">
                        {uploadedLogo ? (
                          <img 
                            src={uploadedLogo} 
                            alt="Mini logo" 
                            className="w-full h-full object-contain filter drop-shadow-[0_0.2px_0.2px_rgba(0,0,0,0.4)]" 
                          />
                        ) : (
                          <div className="w-0.5 h-0.5 bg-orange-500 rounded-full" />
                        )}
                      </div>
                    </div>
                    
                    <span className={`text-[10px] font-bold text-slate-800 tracking-tight whitespace-nowrap truncate max-w-full ${isSelected ? 'font-black text-black' : 'group-hover/colorBtn:text-slate-950'}`}>
                      {color.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add To Cart and Checkout Controls */}
          <div className="pt-4 flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleAddToCartClick}
              className={`flex-1 py-4 font-black text-sm uppercase tracking-widest rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 ${
                totalSelectedQty === selectedQtyOption
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white hover:scale-[1.01] active:scale-[0.99]'
                  : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>ADD TO CART</span>
            </button>
            
            <button
              onClick={() => {
                onAddToCart(tshirtProduct, selectedQtyOption, selectedColor, uploadedLogo || undefined);
                setActivePage('bulk-order');
              }}
              className="py-4 px-6 border-2 border-slate-900 hover:bg-slate-900 hover:text-white text-slate-900 font-black text-sm uppercase tracking-widest rounded-2xl transition-all cursor-pointer"
            >
              REQUEST BULK QUOTE
            </button>
          </div>

        </div>

      </div>

      {/* ===============================================================
          FLOATING FABRIC VIDEO WIDGET (BOTTOM RIGHT CORNER)
          =============================================================== */}
      <AnimatePresence>
        {showVideoWidget && (
          <motion.div 
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="fixed bottom-6 right-6 z-40 w-44 sm:w-52 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden group/video"
          >
            {/* Top Close header */}
            <div className="absolute top-1.5 right-1.5 z-10">
              <button 
                onClick={() => setShowVideoWidget(false)}
                className="w-5 h-5 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Close fabric preview"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            {/* Video Player */}
            <div className="relative aspect-square bg-slate-950 overflow-hidden cursor-pointer" onClick={toggleVideoPlay}>
              <video
                ref={videoRef}
                src="https://res.cloudinary.com/aozorcfz/video/upload/v1783670007/From_Klickpin.com-_Crochet_Project_Ideas_Inspiration_for_Winter-pin-id-26458716563352631_oo48ug.mp4"
                className="w-full h-full object-cover filter brightness-110 saturate-[1.1]"
                muted={videoMuted}
                loop
                playsInline
                autoPlay
              />

              {/* Status Pill Badge overlay */}
              <div className="absolute bottom-2 left-2 bg-slate-900/85 backdrop-blur-md text-white text-[8px] font-black tracking-widest uppercase px-1.5 py-0.5 rounded-[4px] border border-white/10 select-none">
                200 GSM
              </div>

              {/* Volume status button */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVideoMute();
                }}
                className="absolute bottom-2 right-2 p-1 rounded bg-black/50 hover:bg-black/80 text-white transition-colors cursor-pointer"
              >
                {videoMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              </button>

              {/* Playback overlay controls on hover */}
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-0 group-hover/video:opacity-100 transition-opacity duration-200">
                <div className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-slate-800 shadow">
                  {videoPlaying ? <Pause className="w-4 h-4 fill-slate-800" /> : <Play className="w-4 h-4 fill-slate-800 ml-0.5" />}
                </div>
              </div>
            </div>

            {/* Small card footer details */}
            <div className="p-2.5 text-left border-t border-slate-100 bg-white">
              <span className="text-[9px] font-black text-slate-700 tracking-wider uppercase block leading-none">
                Live Material Look
              </span>
              <span className="text-[7px] font-semibold text-slate-400 uppercase tracking-widest block mt-0.5 leading-none">
                High Integrity Stitching
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===============================================================
          LIGHTBOX/MAXIMIZE OVERLAY MODAL
          =============================================================== */}
      <AnimatePresence>
        {isMaximized && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <button 
              onClick={() => setIsMaximized(false)}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="max-w-4xl w-full flex flex-col md:flex-row items-center justify-center gap-8 max-h-[85vh]">
              {/* Front large zoom */}
              <div className="flex-1 flex flex-col items-center">
                <div className="bg-white/5 p-6 rounded-3xl border border-white/10 aspect-square max-h-[400px] flex items-center justify-center relative">
                  <img 
                    src="https://res.cloudinary.com/aozorcfz/image/upload/v1783663223/Screenshot_2026-07-10_at_11.27.21_AM_u0hfpx.png" 
                    alt="Polo T-Shirt Front" 
                    className="w-full h-full object-contain filter drop-shadow-2xl" 
                  />
                  <div className="absolute top-[31%] left-[58%] -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center">
                    {uploadedLogo ? (
                      <img src={uploadedLogo} className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-[4px] font-bold text-orange-500 bg-white/80 p-0.5 rounded uppercase border border-orange-500/30">LOGO</span>
                    )}
                  </div>
                </div>
                <span className="text-xs font-bold text-white/60 tracking-widest uppercase mt-3">High Definition Front Fit</span>
              </div>

              {/* Back large zoom */}
              <div className="flex-1 flex flex-col items-center">
                <div className="bg-white/5 p-6 rounded-3xl border border-white/10 aspect-square max-h-[400px] flex items-center justify-center relative">
                  <img 
                    src="https://res.cloudinary.com/aozorcfz/image/upload/v1783663223/Screenshot_2026-07-10_at_11.27.21_AM_u0hfpx.png" 
                    alt="Polo T-Shirt Back" 
                    className="w-full h-full object-contain filter drop-shadow-2xl brightness-90" 
                  />
                  <div className="absolute top-[33%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-dashed border-orange-500/60 flex items-center justify-center">
                    {uploadedLogo ? (
                      <img src={uploadedLogo} className="w-8 h-8 object-contain" />
                    ) : (
                      <span className="text-[5px] font-black text-orange-500 uppercase">LOGO</span>
                    )}
                  </div>
                </div>
                <span className="text-xs font-bold text-white/60 tracking-widest uppercase mt-3">High Definition Back Fit</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===============================================================
          SUCCESS ADD TO CART DISMISSABLE MODAL
          =============================================================== */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl border border-slate-150 p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-center"
            >
              <button 
                onClick={() => setShowSuccessModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-14 h-14 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto mb-4 border border-green-200">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Polo Shirt Customized!
              </h2>
              
              <p className="text-xs sm:text-sm text-slate-500 font-light leading-relaxed mt-2">
                Your custom T-Shirt configuration ({selectedQtyOption} units, {selectedColor}) has been added to the active quote basket successfully. We have captured your design choices.
              </p>

              <div className="grid grid-cols-2 gap-3 mt-6">
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Continue Browsing
                </button>
                <button
                  onClick={() => {
                    setShowSuccessModal(false);
                    setActivePage('bulk-order');
                  }}
                  className="py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <span>Go to Inquiry</span>
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
