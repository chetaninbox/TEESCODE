import { useState, FormEvent } from 'react';
import { X, Check, ShoppingCart, Star, HelpCircle, Truck, Calculator, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { handleProductImageError } from '../utils/productImage';

interface QuickViewModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, selectedColor: string, customLogo?: string) => void;
  onOpenBulkQuote: (product: Product) => void;
}

export default function QuickViewModal({
  product,
  onClose,
  onAddToCart,
  onOpenBulkQuote,
}: QuickViewModalProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || '');
  const [quantity, setQuantity] = useState(50); // Default bulk quantity
  const [pincode, setPincode] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);
  const isQuoteRequired = product.availabilityStatus === 'quote_required';

  const activeColorHex = product.colors.find(c => c.name === selectedColor)?.hex || '#ccc';

  // Calculate dynamic bulk pricing based on current slider or quantity input
  const getBulkUnitPrice = (qty: number) => {
    let unitPrice = product.price;
    // Iterate from highest minQty downward to see which pricing tier matches
    const sortedTiers = [...product.bulkPricing].sort((a, b) => b.minQty - a.minQty);
    for (const tier of sortedTiers) {
      if (qty >= tier.minQty) {
        return tier.pricePerUnit;
      }
    }
    return unitPrice;
  };

  const currentUnitPrice = getBulkUnitPrice(quantity);
  const totalCost = currentUnitPrice * quantity;

  const handlePincodeCheck = (e: FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode)) {
      // Simulate delivery check based on common Indian pincodes
      const randomDays = Math.floor(Math.random() * 3) + 3; // 3 to 5 days
      setDeliveryStatus(`Available! Standard delivery to ${pincode} in ${randomDays} working days with custom logo printing.`);
    } else {
      setDeliveryStatus('Invalid PIN Code. Please enter a valid 6-digit Indian PIN.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
      <div 
        className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200 border border-slate-100 flex flex-col md:flex-row"
        id="quickview-modal-container"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-transform hover:scale-105"
          title="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Images & Bulk Pricing Summary */}
        <div className="w-full md:w-1/2 p-6 md:p-8 bg-slate-50 flex flex-col justify-between border-r border-slate-100">
          <div>
            {product.images[0] && (
              <div className="aspect-square rounded-2xl bg-white overflow-hidden shadow-xs border border-slate-100 mb-6">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className={`w-full h-full ${
                    product.id === 'mkt-signage-standees-03' ||
                    product.id === 'mkt-standee-02' ||
                    product.id === 'mkt-tent-cards-01'
                      ? 'object-contain'
                      : 'object-cover'
                  }`}
                  referrerPolicy="no-referrer"
                  onError={handleProductImageError}
                />
              </div>
            )}

            {/* Bulk Pricing Tier Chart */}
            {!isQuoteRequired && (
              <div className="mb-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1">
                  <Calculator className="w-3.5 h-3.5 text-orange-500" />
                  <span>Bulk Pricing Matrix</span>
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-center">
                    <span className="block text-[10px] text-slate-400 font-medium">Standard</span>
                    <span className="block text-xs text-slate-400 line-through">₹{product.mrp}</span>
                    <span className="block text-sm font-extrabold text-slate-700">₹{product.price}</span>
                  </div>
                  {product.bulkPricing.map((tier, idx) => (
                    <div key={idx} className="bg-white p-2.5 rounded-xl border border-orange-100 text-center ring-2 ring-orange-50/50">
                      <span className="block text-[10px] font-bold text-orange-600 tracking-tight">{tier.minQty}+ Qty</span>
                      <span className="block text-[10px] text-slate-400">
                        {product.mrp > tier.pricePerUnit
                          ? `Save ${Math.round(((product.mrp - tier.pricePerUnit) / product.mrp) * 100)}%`
                          : 'Published rate'}
                      </span>
                      <span className="block text-sm font-extrabold text-slate-950">₹{tier.pricePerUnit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-[10px] font-mono text-slate-400 leading-relaxed text-center mt-4">
            {isQuoteRequired
              ? 'Pricing is provided after reviewing your quantity and requirements.'
              : product.priceIncludesTax
                ? 'Prices include applicable taxes.'
                : '*GST of 18% is applicable. Input tax credit is claimable with provided GSTIN details on checkout or quotes.'}
          </p>
        </div>

        {/* Right Side: Product Customizations & Actions */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between text-left">
          <div>
            {/* Header details */}
            <div className="mb-4">
              <span className="text-[10px] font-bold text-orange-600 tracking-widest uppercase bg-orange-50 px-2 py-0.5 rounded border border-orange-100 inline-block">
                {product.category}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-2 mb-1.5 leading-snug">
                {product.name}
              </h2>
              
              {/* Rating & reviews */}
              {product.reviewsCount > 0 && <div className="flex items-center gap-1">
                <div className="flex items-center text-orange-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} />
                  ))}
                </div>
                <span className="text-xs text-slate-500 font-bold ml-1">
                  {product.rating} ({product.reviewsCount} verified corporate buyers)
                </span>
              </div>}
            </div>

            {/* Description */}
            <p className="text-xs text-slate-500 leading-relaxed font-light mb-5">
              {product.description}
            </p>

            {/* Highlights bullet list */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-slate-900 mb-2.5">Key Highlights:</h4>
              <ul className="grid grid-cols-2 gap-y-1.5 gap-x-3">
                {product.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-xs text-slate-600">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Color Swatch Selectors */}
            {product.colors.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-bold text-slate-900 mb-2">Select Fabric/Finish Color:</h4>
                <div className="flex flex-wrap items-center gap-2">
                  {product.colors.map((col) => (
                    <button
                      key={col.name}
                      onClick={() => setSelectedColor(col.name)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                        selectedColor === col.name
                          ? 'border-slate-900 bg-slate-900 text-white shadow-sm scale-102'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ backgroundColor: col.hex }} />
                      <span>{col.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bulk Quantity Slider Calculator */}
            {isQuoteRequired ? (
              <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100 text-sm font-semibold text-slate-700">
                Price on request. Submit a quote inquiry with your order quantity and artwork requirements.
              </div>
            ) : (
            <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  <Calculator className="w-4 h-4 text-orange-500" />
                  <span>Configure Quantity & Budget</span>
                </h4>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    value={quantity}
                    min="10"
                    onChange={(e) => setQuantity(Math.max(10, parseInt(e.target.value) || 0))}
                    className="w-16 px-2 py-1 text-xs font-extrabold border border-slate-200 rounded text-center bg-white"
                  />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Units</span>
                </div>
              </div>

              {/* Range Input Slider */}
              <input
                type="range"
                min="10"
                max="1000"
                step="10"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-full accent-orange-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer appearance-none mb-3"
              />

              {/* Dynamic Budget Display */}
              <div className="flex justify-between items-center pt-2.5 border-t border-slate-200/55">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">Rate / Unit</span>
                  <span className="text-sm font-extrabold text-orange-600">₹{currentUnitPrice}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-medium block">Estimated Order Value</span>
                  <span className="text-base font-extrabold text-slate-950">₹{totalCost.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
            )}

            {/* Delivery Pincode Checker */}
            <div className="mb-6">
              <h4 className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-1">
                <Truck className="w-4 h-4 text-slate-600" />
                <span>Check Delivery Pincode</span>
              </h4>
              <form onSubmit={handlePincodeCheck} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN code (e.g., 110001)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-all"
                >
                  Check
                </button>
              </form>
              {deliveryStatus && (
                <p className={`text-[10px] font-semibold mt-1.5 ${deliveryStatus.startsWith('Available') ? 'text-emerald-600' : 'text-red-500'}`}>
                  {deliveryStatus}
                </p>
              )}
            </div>
          </div>

          {/* Checkout & Inquiry CTA Trigger Row */}
          <div className={`grid ${isQuoteRequired ? 'grid-cols-1' : 'grid-cols-2'} gap-3 pt-4 border-t border-slate-100`}>
            {!isQuoteRequired && (
              <button
                onClick={() => {
                  onAddToCart(product, quantity, selectedColor);
                  onClose();
                }}
                className="py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add {quantity} to Cart</span>
              </button>
            )}
            <button
              onClick={() => {
                onOpenBulkQuote(product);
                onClose();
              }}
              className="py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-orange-200" />
              <span>{isQuoteRequired ? 'Request a Quote' : 'Request Custom Logo Quote'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
