import React, { useState, useRef } from 'react';
import { 
  X, Upload, Type, Check, Eye, ShieldCheck, Sparkles, 
  RotateCcw, Sliders, ArrowRight, Layers, Info, Download 
} from 'lucide-react';
import { Product, CartItem } from '../types';
import { handleProductImageError } from '../utils/productImage';

interface ProductCustomizerModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
  onOpenBulkQuote: (product: Product, customLogo?: string, notes?: string) => void;
}

const FONTS = [
  { name: 'Modern Sans', value: 'font-sans' },
  { name: 'Editorial Serif', value: 'font-serif' },
  { name: 'Technical Mono', value: 'font-mono' },
  { name: 'Bold Impact', value: 'font-extrabold uppercase tracking-widest' },
];

const TEXT_COLORS = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Jet Black', hex: '#0F172A' },
  { name: 'Gold Metallic', hex: '#D97706' },
  { name: 'Silver Slate', hex: '#94A3B8' },
  { name: 'Crimson Red', hex: '#DC2626' },
  { name: 'Royal Blue', hex: '#2563EB' },
];

export default function ProductCustomizerModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onOpenBulkQuote,
}: ProductCustomizerModalProps) {
  // Variant states
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Standard');
  const [selectedColorHex, setSelectedColorHex] = useState(product.colors[0]?.hex || '#0F172A');
  const [selectedSize, setSelectedSize] = useState(product.sizes ? product.sizes[0] : undefined);
  const [quantity, setQuantity] = useState(product.minOrder || 10);

  // Customization elements
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState<string | null>(null);
  const [customText, setCustomText] = useState('');
  const [selectedFont, setSelectedFont] = useState(FONTS[0].value);
  const [textColor, setTextColor] = useState(TEXT_COLORS[0].hex);
  const [placement, setPlacement] = useState<'center' | 'pocket' | 'back' | 'wrap'>('center');
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [proofApproved, setProofApproved] = useState(false);
  const [instructions, setInstructions] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Calculate pricing based on quantity tier
  const calculateUnitPrice = (qty: number) => {
    if (!product.bulkPricing || product.bulkPricing.length === 0) return product.price;
    const sorted = [...product.bulkPricing].sort((a, b) => b.minQty - a.minQty);
    const match = sorted.find(t => qty >= t.minQty);
    return match ? match.pricePerUnit : product.price;
  };

  const unitPrice = calculateUnitPrice(quantity);
  const subtotal = unitPrice * quantity;
  const gstTax = product.priceIncludesTax ? 0 : Math.round(subtotal * 0.18);
  const total = subtotal + gstTax;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        alert('File size exceeds 15MB limit. Please upload a smaller file or high-res vector PDF.');
        return;
      }
      setLogoFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCustomToCart = () => {
    if (!proofApproved && (logoUrl || customText)) {
      alert('Please check the digital proof approval checkbox before proceeding to manufacturing.');
      return;
    }

    const item: CartItem = {
      product,
      quantity,
      selectedColor,
      selectedSize,
      customLogo: logoUrl || undefined,
      customText: customText || undefined,
      customFont: selectedFont,
      customPlacement: placement,
      customInstructions: instructions || undefined,
      unitPrice,
      isTaxInclusive: product.priceIncludesTax,
    };

    onAddToCart(item);
    onClose();
  };

  const isApparel = product.category.toLowerCase().includes('apparel') || product.category.toLowerCase().includes('shirt');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-xs">
              B
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                  teescode.store Design Studio
                </h3>
                <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100 uppercase">
                  Interactive Mockup
                </span>
              </div>
              <p className="text-xs text-slate-500 font-light truncate max-w-md">
                Customizing: <span className="font-semibold text-slate-700">{product.name}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Workspace: Split Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
          
          {/* Left Canvas: Live Product Mockup Preview */}
          <div className="lg:col-span-7 p-6 flex flex-col justify-between bg-slate-100/50 relative select-none">
            
            {/* View Switcher (Front/Back) */}
            <div className="flex items-center justify-between z-10 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Live 3D Proof Simulation
              </span>

              {isApparel && (
                <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5 shadow-2xs">
                  <button
                    onClick={() => setViewSide('front')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      viewSide === 'front' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Front View
                  </button>
                  <button
                    onClick={() => setViewSide('back')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      viewSide === 'back' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Back View
                  </button>
                </div>
              )}
            </div>

            {/* Canvas Stage */}
            <div className="relative flex-1 min-h-[340px] sm:min-h-[400px] flex items-center justify-center p-4">
              
              {/* Product Base Image */}
              <div className="relative w-full max-w-sm aspect-square flex items-center justify-center rounded-2xl overflow-hidden shadow-inner bg-white/70 border border-slate-200/80">
                <img 
                  src={product.images[0]} 
                  alt={product.name}
                  className="w-full h-full object-contain p-4 transition-transform duration-300"
                  onError={handleProductImageError}
                />

                {/* Color Tint Overlay Filter for previewing colors */}
                <div 
                  className="absolute inset-0 mix-blend-multiply opacity-25 pointer-events-none transition-colors duration-300"
                  style={{ backgroundColor: selectedColorHex }}
                />

                {/* Customizable Area Outline */}
                <div 
                  className={`absolute border border-dashed border-orange-500/80 bg-orange-500/5 flex flex-col items-center justify-center p-2 rounded-lg transition-all ${
                    placement === 'pocket' 
                      ? 'top-20 left-16 w-24 h-24' 
                      : placement === 'center'
                      ? 'top-24 w-40 h-40'
                      : 'top-24 w-44 h-44'
                  }`}
                >
                  {/* Uploaded Logo Preview */}
                  {logoUrl ? (
                    <img 
                      src={logoUrl} 
                      alt="Uploaded Logo Mockup" 
                      className="max-h-24 max-w-full object-contain drop-shadow-md"
                    />
                  ) : (
                    !customText && (
                      <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider text-center">
                        Branding Zone
                      </span>
                    )
                  )}

                  {/* Custom Text Overlay */}
                  {customText && (
                    <div 
                      className={`text-center mt-1 px-1 drop-shadow-sm font-semibold max-w-full truncate ${selectedFont}`}
                      style={{ color: textColor }}
                    >
                      {customText}
                    </div>
                  )}
                </div>

              </div>

            </div>

            {/* Bottom Proof Assurance Bar */}
            <div className="mt-3 bg-white p-3 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Pre-Press Vector Verification • 100% CMYK Guarantee</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {product.printingMethod || 'Digital Precision Print'}
              </span>
            </div>

          </div>

          {/* Right Controls: Customization Tools & Tier Pricing */}
          <div className="lg:col-span-5 p-6 space-y-5 overflow-y-auto">
            
            {/* 1. Color Variant Picker */}
            {product.colors.length > 0 && (
              <div>
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
                  1. Select Color: <span className="text-orange-600">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => {
                        setSelectedColor(c.name);
                        setSelectedColorHex(c.hex);
                      }}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        selectedColor === c.name 
                          ? 'border-orange-600 ring-2 ring-orange-500/20 bg-orange-50/50 text-slate-900' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      <span 
                        className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Size Picker (if applicable) */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
                  2. Select Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`w-10 h-10 rounded-xl font-bold text-xs transition-all flex items-center justify-center border ${
                        selectedSize === s 
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs' 
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Logo & Artwork Upload */}
            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-orange-600" />
                  <span>3. Upload Brand Logo / Artwork</span>
                </label>
                {logoUrl && (
                  <button
                    onClick={() => {
                      setLogoUrl(null);
                      setLogoFileName(null);
                    }}
                    className="text-[10px] font-bold text-red-600 hover:text-red-700 underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/png, image/jpeg, image/svg+xml, application/pdf"
                onChange={handleFileUpload}
                className="hidden" 
              />

              {logoUrl ? (
                <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-emerald-200 text-xs">
                  <img src={logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded bg-slate-50 border p-1" />
                  <div className="truncate flex-1">
                    <span className="font-bold text-slate-800 block truncate">{logoFileName || 'Custom Logo'}</span>
                    <span className="text-[10px] text-emerald-600 font-semibold">Ready for 3D proofing</span>
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 px-2 py-1 bg-slate-100 rounded-lg"
                  >
                    Replace
                  </button>
                </div>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 hover:border-orange-500 rounded-xl p-4 text-center cursor-pointer bg-white transition-colors group"
                >
                  <Upload className="w-6 h-6 text-slate-400 group-hover:text-orange-500 mx-auto mb-1 transition-colors" />
                  <p className="text-xs font-bold text-slate-700 group-hover:text-orange-600">
                    Click to browse or drop artwork
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Supports PNG, JPG, SVG, Vector PDF (Max 15MB)
                  </p>
                </div>
              )}

              {/* Placement selector */}
              <div>
                <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                  Print Placement
                </span>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  <button
                    onClick={() => setPlacement('center')}
                    className={`py-1.5 px-2 rounded-lg border font-medium transition-all ${
                      placement === 'center' ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold' : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    Front Center
                  </button>
                  <button
                    onClick={() => setPlacement('pocket')}
                    className={`py-1.5 px-2 rounded-lg border font-medium transition-all ${
                      placement === 'pocket' ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold' : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    Left Pocket
                  </button>
                  <button
                    onClick={() => setPlacement('back')}
                    className={`py-1.5 px-2 rounded-lg border font-medium transition-all ${
                      placement === 'back' ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold' : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    Back Center
                  </button>
                </div>
              </div>

            </div>

            {/* 4. Custom Text & Typography */}
            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-orange-600" />
                <span>4. Add Custom Text / Staff Name (Optional)</span>
              </label>

              <input 
                type="text"
                placeholder="e.g. Acme Corp / Employee Name"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />

              {customText && (
                <div className="flex items-center gap-3 pt-1">
                  <div className="flex-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Font Style</span>
                    <select
                      value={selectedFont}
                      onChange={(e) => setSelectedFont(e.target.value)}
                      className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                    >
                      {FONTS.map(f => (
                        <option key={f.name} value={f.value}>{f.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Text Color</span>
                    <div className="flex gap-1">
                      {TEXT_COLORS.map(c => (
                        <button
                          key={c.name}
                          onClick={() => setTextColor(c.hex)}
                          className={`w-6 h-6 rounded-md border ${textColor === c.hex ? 'ring-2 ring-orange-500' : 'border-slate-300'}`}
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Quantity & Bulk Tier Calculation */}
            <div className="border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  5. Quantity &amp; Volume Pricing
                </label>
                <span className="text-xs font-bold text-emerald-600">
                  ₹{unitPrice} / unit
                </span>
              </div>

              {/* Tier selection buttons */}
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {(product.bulkPricing && product.bulkPricing.length > 0 
                  ? product.bulkPricing 
                  : [{ minQty: 10, pricePerUnit: product.price }, { minQty: 50, pricePerUnit: Math.round(product.price * 0.85) }, { minQty: 100, pricePerUnit: Math.round(product.price * 0.75) }, { minQty: 500, pricePerUnit: Math.round(product.price * 0.65) }]
                ).map((tier) => (
                  <button
                    key={tier.minQty}
                    onClick={() => setQuantity(tier.minQty)}
                    className={`p-2 rounded-xl border text-xs transition-all ${
                      quantity === tier.minQty 
                        ? 'border-orange-600 bg-orange-50 text-slate-900 font-bold' 
                        : 'border-slate-100 hover:border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="block font-bold">{tier.minQty}+</span>
                    <span className="text-[10px] text-emerald-600">₹{tier.pricePerUnit}</span>
                  </button>
                ))}
              </div>

              {/* Custom quantity input */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-slate-500 font-medium">Exact Units:</span>
                <input 
                  type="number"
                  min={product.minOrder || 1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-24 px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                />
                <span className="text-[11px] text-slate-400">
                  (Min Order: {product.minOrder || 1} units)
                </span>
              </div>

              {/* Live Cost Summary Table */}
              <div className="bg-slate-50 p-3 rounded-xl space-y-1.5 text-xs text-slate-600 border border-slate-100">
                <div className="flex justify-between">
                  <span>Subtotal ({quantity} units × ₹{unitPrice}):</span>
                  <span className="font-semibold text-slate-800">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>{product.priceIncludesTax ? 'Taxes (included):' : 'GST (18% with Tax Credit):'}</span>
                  <span className="font-semibold text-slate-800">
                    {product.priceIncludesTax ? 'Included in price' : `₹${gstTax.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold border-t pt-1.5">
                  <span>Estimated Total:</span>
                  <span className="text-sm font-extrabold text-orange-600">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Proof Approval Checkbox */}
            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-white cursor-pointer select-none">
              <input 
                type="checkbox"
                checked={proofApproved}
                onChange={(e) => setProofApproved(e.target.checked)}
                className="mt-0.5 rounded text-orange-600 focus:ring-orange-500" 
              />
              <span className="text-[11px] text-slate-600 leading-snug">
                I approve this digital proof mockup for manufacturing and confirm my logo artwork is owned or licensed by my company.
              </span>
            </label>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleAddCustomToCart}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <span>Add Customized Design to Cart (₹{total.toLocaleString('en-IN')})</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenBulkQuote(product, logoUrl || undefined, `Custom text: ${customText}, Placement: ${placement}, Quantity: ${quantity}`);
                }}
                className="w-full py-2.5 bg-white border border-slate-300 hover:border-orange-500 hover:text-orange-600 text-slate-700 rounded-xl font-bold text-xs transition-colors"
              >
                Request Formal Corporate B2B Quotation with this Design
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
