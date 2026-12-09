import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Star, ShieldCheck, Truck, RotateCcw, 
  Sparkles, Check, Upload, ArrowRight, Layers, FileText, 
  HelpCircle, Heart, Share2 
} from 'lucide-react';
import { Product, CartItem } from '../types';
import { applySEOToDocument } from '../utils/seoUtils';
import { handleProductImageError } from '../utils/productImage';

interface ProductDetailPageProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number, selectedColor: string, customLogo?: string) => void;
  onOpenCustomizer: (product: Product) => void;
  onOpenBulkQuote: (product: Product) => void;
  onToggleWishlist?: (product: Product) => void;
  isInWishlist?: boolean;
}

export default function ProductDetailPage({
  product,
  onBack,
  onAddToCart,
  onOpenCustomizer,
  onOpenBulkQuote,
  onToggleWishlist,
  isInWishlist = false,
}: ProductDetailPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Standard');
  const [selectedSize, setSelectedSize] = useState(product.sizes ? product.sizes[0] : undefined);
  const [quantity, setQuantity] = useState(product.minOrder || 10);
  const [activeTab, setActiveTab] = useState<'specs' | 'tiers' | 'artwork' | 'shipping'>('specs');
  const [pinCode, setPinCode] = useState('');
  const [deliveryEstimate, setDeliveryEstimate] = useState<string | null>(null);

  // Sync dynamic SEO meta tags & Schema to document head
  useEffect(() => {
    const metaTitle = product.seo?.metaTitle || `${product.name} | Custom Corporate Printing | teescode.store`;
    const metaDesc = product.seo?.metaDescription || product.description;
    const canonical = product.seo?.canonicalUrl || `https://teescode.store/products/${product.id}`;
    
    applySEOToDocument({
      title: metaTitle,
      description: metaDesc,
      canonicalUrl: canonical,
      ogTitle: product.seo?.ogTitle || metaTitle,
      ogDescription: product.seo?.ogDescription || metaDesc,
      ogImage: product.seo?.ogImage || product.images[0],
      schemaMarkup: product.seo?.schemaMarkup,
      robotsDirective: product.seo?.robotsDirective || 'index, follow',
    });
  }, [product]);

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
  const isQuoteRequired = product.availabilityStatus === 'quote_required';
  const hasVolumeDiscount = product.bulkPricing.some(
    (tier) => quantity >= tier.minQty && tier.pricePerUnit < product.price
  );

  const handleCheckDelivery = () => {
    if (pinCode.length === 6) {
      setDeliveryEstimate('Estimated delivery within 3-5 business days via BlueDart Express');
    } else {
      setDeliveryEstimate('Please enter a valid 6-digit Indian PIN code');
    }
  };

  const isApparel = product.category.toLowerCase().includes('apparel') || product.category.toLowerCase().includes('shirt');

  return (
    <section className="py-8 bg-slate-50 min-h-screen text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Catalog</span>
          </button>

          <div className="flex items-center gap-3">
            {onToggleWishlist && (
              <button
                onClick={() => onToggleWishlist(product)}
                className={`p-2 rounded-xl border transition-colors ${
                  isInWishlist ? 'bg-red-50 text-red-600 border-red-200' : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                }`}
                title="Wishlist"
              >
                <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
              </button>
            )}
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                alert('Product link copied to clipboard!');
              }}
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 transition-colors"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Product Two-Column Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Primary Main Image Stage */}
            {product.images[0] && (
              <div className="relative aspect-4/3 w-full bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex items-center justify-center p-6 group">
              <img 
                src={product.images[activeImageIdx] || product.images[0]} 
                alt={product.name}
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                onError={handleProductImageError}
              />

              {product.isBestSeller && (
                <span className="absolute top-4 left-4 text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white px-2.5 py-1 rounded-md shadow-xs">
                  Best Seller
                </span>
              )}

              <span className="absolute bottom-4 left-4 text-[11px] font-medium text-slate-400 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-slate-100">
                {product.printingMethod || 'Precision Custom Branding'}
              </span>
              </div>
            )}

            {/* Thumbnail Navigation */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-20 h-20 rounded-2xl border-2 overflow-hidden bg-white shrink-0 transition-all ${
                      activeImageIdx === idx ? 'border-orange-600 shadow-sm' : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-contain p-1" onError={handleProductImageError} />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Markers Bar */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-white rounded-2xl border border-slate-100 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-semibold text-slate-700 leading-tight">100% Quality &amp; Reprint Guarantee</span>
              </div>
              <div className="p-3 bg-white rounded-2xl border border-slate-100 flex items-center gap-2.5">
                <Truck className="w-5 h-5 text-blue-600 shrink-0" />
                <span className="text-[11px] font-semibold text-slate-700 leading-tight">24,000+ PIN Codes Covered</span>
              </div>
              <div className="p-3 bg-white rounded-2xl border border-slate-100 flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-orange-600 shrink-0" />
                <span className="text-[11px] font-semibold text-slate-700 leading-tight">Official GST Tax Invoicing</span>
              </div>
            </div>

          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
            
            {/* Title & Metadata */}
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <span>{product.category}</span>
                {product.subCategory && (
                  <>
                    <span>/</span>
                    <span className="text-orange-600 font-semibold">{product.subCategory}</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mt-2 text-xs">
                {product.reviewsCount > 0 && (
                  <>
                    <div className="flex items-center gap-1 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{product.rating}</span>
                    </div>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500">{product.reviewsCount} verified corporate reviews</span>
                    <span className="text-slate-300">•</span>
                  </>
                )}
                <span className="text-emerald-700 font-semibold">
                  {isQuoteRequired
                    ? 'Price on Request'
                    : product.availabilityStatus === 'made_to_order'
                      ? 'Made to Order'
                      : 'In Stock'}
                </span>
              </div>
            </div>

            {/* Price Display */}
            {isQuoteRequired ? (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-xl font-black text-slate-900">Price on request</span>
                <p className="text-[11px] text-slate-500 font-light">
                  Request a quote with your quantity and requirements for current pricing.
                </p>
              </div>
            ) : (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight font-mono">
                  ₹{unitPrice}
                </span>
                {product.mrp > unitPrice && (
                  <span className="text-sm text-slate-400 line-through">₹{product.mrp}</span>
                )}
                {product.mrp > unitPrice && (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    Save {Math.round(((product.mrp - unitPrice) / product.mrp) * 100)}%
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 font-light">
                {product.priceIncludesTax
                  ? `₹${unitPrice} per unit, including applicable taxes.`
                  : `Starting from ₹${unitPrice}/unit based on selected volume. Excl. GST (18%).`}
              </p>
            </div>
            )}

            {/* Color Swatches */}
            {product.colors.length > 0 && (
              <div>
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider block mb-2">
                  Color: <span className="text-orange-600">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c.name)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        selectedColor === c.name 
                          ? 'border-orange-600 ring-2 ring-orange-500/20 bg-orange-50/40 text-slate-900 font-bold' 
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

            {/* Size Options (if apparel) */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Select Size: <span className="text-orange-600">{selectedSize}</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {isApparel ? 'True to fit (Indian Standard)' : 'Available options'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`w-11 h-10 rounded-xl font-bold text-xs transition-all flex items-center justify-center border ${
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

            {/* Quantity Selector & Tier Calculation */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Order Quantity
                </label>
                {!isQuoteRequired && (
                  <span className="text-xs font-semibold text-emerald-600">
                    {hasVolumeDiscount ? 'Volume Discount Applied' : 'Standard Rate'}
                  </span>
                )}
              </div>

              {/* Tiers matrix buttons */}
              {!isQuoteRequired && <div className="grid grid-cols-4 gap-1.5 text-center">
                {(product.bulkPricing && product.bulkPricing.length > 0
                  ? product.bulkPricing
                  : [
                      { minQty: product.minOrder || 10, pricePerUnit: product.price },
                      { minQty: 50, pricePerUnit: Math.round(product.price * 0.85) },
                      { minQty: 100, pricePerUnit: Math.round(product.price * 0.75) },
                      { minQty: 500, pricePerUnit: Math.round(product.price * 0.65) }
                    ]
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
              </div>}

              {/* Exact units input */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-slate-500 font-medium">Quantity:</span>
                <input 
                  type="number"
                  min={product.minOrder || 1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(product.minOrder || 1, parseInt(e.target.value) || product.minOrder || 1))}
                  className="w-24 px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                />
                <span className="text-[11px] text-slate-400">
                  (Min Order: {product.minOrder || 1} units)
                </span>
              </div>
            </div>

            {/* Total Estimated Cost breakdown */}
            {!isQuoteRequired && <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Units ({quantity} × ₹{unitPrice}):</span>
                <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>{product.priceIncludesTax ? 'Taxes (included):' : 'GST (18% ITC claimable):'}</span>
                <span className="font-semibold text-slate-900">
                  {product.priceIncludesTax ? 'Included in price' : `₹${gstTax.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-2">
                <span>Total Payable:</span>
                <span className="text-base font-extrabold text-orange-600">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            }

            {/* Primary Action Buttons */}
            <div className="space-y-2.5 pt-2">
              
              {isQuoteRequired ? (
                <button
                  onClick={() => onOpenBulkQuote(product)}
                  className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <span>Request a Quote</span>
                </button>
              ) : (
                <>
                  {/* Personalize Button */}
                  <button
                    onClick={() => onOpenCustomizer(product)}
                    className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 group"
                  >
                    <Sparkles className="w-4 h-4 text-orange-200 group-hover:scale-110 transition-transform" />
                    <span>Personalize &amp; Customize Design (Add Logo)</span>
                  </button>

                  {/* Quick Add To Cart */}
                  <button
                    onClick={() => onAddToCart(product, quantity, selectedColor)}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
                  >
                    Add Standard Units to Cart (₹{total.toLocaleString('en-IN')})
                  </button>

                  {/* Request Bulk Quote */}
                  <button
                    onClick={() => onOpenBulkQuote(product)}
                    className="w-full py-2.5 bg-white border border-slate-300 hover:border-slate-500 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                  >
                    Request Custom Bulk Quotation for Enterprise
                  </button>
                </>
              )}

            </div>

            {/* PIN Code Delivery Estimator */}
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                Check Delivery Timeline to Your Location
              </label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN Code"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                />
                <button
                  onClick={handleCheckDelivery}
                  className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-colors"
                >
                  Check
                </button>
              </div>
              {deliveryEstimate && (
                <p className="text-[11px] font-medium text-emerald-700 flex items-center gap-1.5 mt-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{deliveryEstimate}</span>
                </p>
              )}
            </div>

          </div>

        </div>

        {/* Detailed Tabs: Specifications, Volume Tiers, Artwork, Shipping */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          
          {/* Tab Header Navigation */}
          <div className="flex border-b border-slate-200 overflow-x-auto bg-slate-50/50">
            <button
              onClick={() => setActiveTab('specs')}
              className={`px-6 py-3.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'specs' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Product Specifications
            </button>
            <button
              onClick={() => setActiveTab('tiers')}
              className={`px-6 py-3.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'tiers' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Volume Tier Pricing Matrix
            </button>
            <button
              onClick={() => setActiveTab('artwork')}
              className={`px-6 py-3.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'artwork' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Artwork Guidelines &amp; Print Specs
            </button>
            <button
              onClick={() => setActiveTab('shipping')}
              className={`px-6 py-3.5 text-xs font-bold transition-all whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'shipping' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              SLA, Shipping &amp; Replacement Policy
            </button>
          </div>

          {/* Tab 1: Specs */}
          {activeTab === 'specs' && (
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Detailed Overview
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light">
                  {product.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {product.material && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Material Composition</span>
                    <span className="text-xs font-bold text-slate-800 mt-0.5 block">{product.material}</span>
                  </div>
                )}
                {(product.dimensions || product.sizes?.length) && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Dimensions &amp; Sizing</span>
                    <span className="text-xs font-bold text-slate-800 mt-0.5 block">{product.dimensions || product.sizes?.join(', ')}</span>
                  </div>
                )}
                {product.printingMethod && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Printing Technology</span>
                    <span className="text-xs font-bold text-slate-800 mt-0.5 block">{product.printingMethod}</span>
                  </div>
                )}
                {product.productionTime && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Production Turnaround</span>
                    <span className="text-xs font-bold text-slate-800 mt-0.5 block">{product.productionTime}</span>
                  </div>
                )}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Minimum Order Quantity (MOQ)</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5 block">{product.minOrder || 1} units</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Commercial Warranty</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5 block">100% Free Reprint for Defective Print</span>
                </div>
              </div>

              {product.features && product.features.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Key Features &amp; Quality Points
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                        <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Tiers Matrix */}
          {activeTab === 'tiers' && (
            <div className="p-6 sm:p-8 space-y-4">
              {isQuoteRequired ? (
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-1">
                    Pricing by Request
                  </h3>
                  <p className="text-xs text-slate-500 font-light">
                    Pricing is confirmed after reviewing the requested quantity and product specifications.
                  </p>
                </div>
              ) : (
                <>
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-1">
                  Transparent Volume Discount Schedule
                </h3>
                <p className="text-xs text-slate-500 font-light">
                  All price tiers are inclusive of standard customization and pre-press setup. No hidden plating or die fees.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left divide-y divide-slate-200">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">Quantity Range</th>
                      <th className="py-3 px-4">Price Per Unit</th>
                      <th className="py-3 px-4">Estimated Savings</th>
                      <th className="py-3 px-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {(product.bulkPricing && product.bulkPricing.length > 0
                      ? product.bulkPricing
                      : [
                          { minQty: product.minOrder || 10, pricePerUnit: product.price },
                          { minQty: 50, pricePerUnit: Math.round(product.price * 0.85) },
                          { minQty: 100, pricePerUnit: Math.round(product.price * 0.75) },
                          { minQty: 500, pricePerUnit: Math.round(product.price * 0.65) }
                        ]
                    ).map((tier, idx) => (
                      <tr key={idx} className={quantity >= tier.minQty ? 'bg-orange-50/50' : ''}>
                        <td className="py-3 px-4 font-bold text-slate-900">{tier.minQty}+ units</td>
                        <td className="py-3 px-4 font-bold text-slate-800 font-mono">₹{tier.pricePerUnit}</td>
                        <td className="py-3 px-4 text-emerald-600 font-semibold">
                          {product.mrp > tier.pricePerUnit
                            ? `Save ${Math.round(((product.mrp - tier.pricePerUnit) / product.mrp) * 100)}% off MRP`
                            : '—'}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => setQuantity(tier.minQty)}
                            className="px-3 py-1 bg-slate-100 hover:bg-orange-600 hover:text-white rounded-lg text-xs font-bold transition-colors"
                          >
                            Select Tier
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
                </>
              )}
            </div>
          )}

          {/* Tab 3: Artwork Guidelines */}
          {activeTab === 'artwork' && (
            <div className="p-6 sm:p-8 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Pre-Press Artwork Preparation Guidelines
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <h4 className="font-bold text-slate-800">Supported File Formats</h4>
                  <p>Vector: PDF (Recommended), AI, EPS, SVG. All fonts must be converted to curves/outlines.</p>
                  <p>Raster: PNG, JPG, TIFF at 300 DPI minimum resolution at 100% print scale.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <h4 className="font-bold text-slate-800">Color Profiles &amp; Bleed</h4>
                  <p>Set design files to CMYK color mode. For stationery and cards, include 2mm bleed on all four sides.</p>
                  <p>Keep essential text and logos at least 3mm away from the trim safety margin.</p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Shipping & Policy */}
          {activeTab === 'shipping' && (
            <div className="p-6 sm:p-8 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                SLA, Nationwide Shipping &amp; Replacement Policy
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <h4 className="font-bold text-slate-800">Production &amp; Dispatch Timeline</h4>
                  <p>Standard orders dispatch in 2-4 business days. Bulk orders exceeding 500 units dispatch in 5-7 business days.</p>
                  <p>Express air courier delivery via BlueDart and Delhivery delivers within 24-48 hours across major metros.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <h4 className="font-bold text-slate-800">100% Reprint Quality Guarantee</h4>
                  <p>If your received order has printing defects, stitching flaws, or damages during transit, report within 7 days with photos for an immediate 100% free reproduction or refund.</p>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}
