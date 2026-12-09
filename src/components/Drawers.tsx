import { X, Trash2, ShoppingCart, Heart, Sparkles, Send, FileText } from 'lucide-react';
import { CartItem, Product } from '../types';
import { handleProductImageError } from '../utils/productImage';

interface DrawersProps {
  cartOpen: boolean;
  onCloseCart: () => void;
  wishlistOpen: boolean;
  onCloseWishlist: () => void;
  cart: CartItem[];
  wishlist: Product[];
  onRemoveFromCart: (idx: number) => void;
  onRemoveFromWishlist: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number, selectedColor: string) => void;
  onProceedToQuote: () => void;
  onProceedToCheckout?: () => void;
}

export default function Drawers({
  cartOpen,
  onCloseCart,
  wishlistOpen,
  onCloseWishlist,
  cart,
  wishlist,
  onRemoveFromCart,
  onRemoveFromWishlist,
  onAddToCart,
  onProceedToQuote,
  onProceedToCheckout,
}: DrawersProps) {
  
  // Calculate dynamic pricing based on cart items
  const getItemLineTotal = (item: CartItem) => {
    if (typeof item.totalPrice === 'number') {
      return item.totalPrice;
    }
    if (item.mousePadConfig) {
      return item.mousePadConfig.exactTotal;
    }
    if (item.envelopeConfig) {
      return item.envelopeConfig.exactTierTotal;
    }
    if (item.billBookConfig) {
      return item.billBookConfig.exactTotal;
    }
    if (item.letterheadConfig) {
      return item.letterheadConfig.exactTierTotal;
    }
    if (item.visitingCardConfig) {
      return item.visitingCardConfig.exactTierTotal ?? Math.round(item.unitPrice * item.quantity);
    }
    let unitPrice = item.unitPrice || item.product.price;
    const sortedTiers = [...(item.product.bulkPricing || [])].sort((a, b) => b.minQty - a.minQty);
    for (const tier of sortedTiers) {
      if (item.quantity >= tier.minQty) {
        unitPrice = tier.pricePerUnit;
        break;
      }
    }
    return unitPrice * item.quantity;
  };

  const subtotal = cart.reduce((sum, item) => sum + getItemLineTotal(item), 0);
  const posterDeliveryTotal = cart.reduce(
    (sum, item) => sum + (item.marketingPosterConfig?.deliveryCharge ?? 0),
    0
  );
  const standeeDeliveryTotal = cart.reduce(
    (sum, item) => sum + (item.tabletopStandeeConfig?.deliveryCharge ?? 0),
    0
  );
  const taxableSubtotal = cart.reduce(
    (sum, item) => (item.isTaxInclusive ? sum : sum + getItemLineTotal(item)),
    0
  );
  const hasOnlyTaxInclusive = cart.length > 0 && taxableSubtotal === 0;
  const gstTax = Math.round(taxableSubtotal * 0.18); // 18% CGST/SGST on non-MRP-inclusive B2B items
  const grandTotal = subtotal + gstTax + posterDeliveryTotal + standeeDeliveryTotal;

  if (!cartOpen && !wishlistOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      
      {/* Background overlay click-to-close */}
      <div 
        className="absolute inset-0 cursor-pointer" 
        onClick={() => {
          onCloseCart();
          onCloseWishlist();
        }}
      />

      {/* Cart Drawer Panel */}
      {cartOpen && (
        <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-250 border-l border-slate-100 text-left">
          {/* Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-slate-800" />
              <h2 className="text-base font-extrabold text-slate-900">Corporate Cart Summary</h2>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600">
                {cart.length} leads
              </span>
            </div>
            <button 
              onClick={onCloseCart}
              className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <ShoppingCart className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-sm font-bold text-slate-800">Your corporate cart is empty</p>
                <p className="text-xs text-slate-400 mt-1 max-w-[200px] mx-auto">Add bulk products or customizable welcome kits to trigger real-time proforma metrics.</p>
              </div>
            ) : (
              cart.map((item, idx) => {
                // Find matching rate
                let activeRate = item.unitPrice || item.product.price;
                if (!item.visitingCardConfig && !item.letterheadConfig && !item.billBookConfig && !item.envelopeConfig && !item.mousePadConfig && !item.marketingPosterConfig && !item.tabletopStandeeConfig && !item.tentCardConfig) {
                  for (const tier of [...(item.product.bulkPricing || [])].sort((a,b) => b.minQty - a.minQty)) {
                    if (item.quantity >= tier.minQty) {
                      activeRate = tier.pricePerUnit;
                      break;
                    }
                  }
                }
                const lineTotal = getItemLineTotal(item);
                const thumbSrc =
                  item.visitingCardConfig?.designFileUrl && item.visitingCardConfig?.designFileType?.startsWith('image/')
                    ? item.visitingCardConfig.designFileUrl
                    : item.letterheadConfig?.designFileUrl && item.letterheadConfig?.designFileType?.startsWith('image/')
                      ? item.letterheadConfig.designFileUrl
                      : item.billBookConfig?.designFileUrl && item.billBookConfig?.designFileType?.startsWith('image/')
                        ? item.billBookConfig.designFileUrl
                        : item.envelopeConfig?.designFileUrl && item.envelopeConfig?.designFileType?.startsWith('image/')
                          ? item.envelopeConfig.designFileUrl
                          : item.mousePadConfig?.designFileUrl && item.mousePadConfig?.designFileType?.startsWith('image/')
                            ? item.mousePadConfig.designFileUrl
                            : item.product.images[0];

                return (
                  <div key={idx} className="flex gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                    <button
                      onClick={() => onRemoveFromCart(idx)}
                      className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 rounded bg-white hover:shadow-xs transition-colors"
                      title="Remove product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="w-16 h-16 rounded-xl bg-white overflow-hidden border shrink-0 flex items-center justify-center">
                      {thumbSrc ? (
                        <img
                          src={thumbSrc}
                          alt={item.product.name}
                          className={`w-full h-full ${
                            item.product.id === 'mkt-signage-standees-03' ||
                            item.product.id === 'mkt-standee-02' ||
                            item.marketingPosterConfig
                              || item.tentCardConfig
                              ? 'object-contain'
                              : 'object-cover'
                          }`}
                          referrerPolicy="no-referrer"
                          onError={handleProductImageError}
                        />
                      ) : (
                        <FileText className="w-6 h-6 text-orange-500" />
                      )}
                    </div>

                    <div className="text-xs space-y-1 flex-1 min-w-0">
                      <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider">{item.product.category}</span>
                      <h4 className="font-extrabold text-slate-900 line-clamp-1 pr-6">{item.product.name}</h4>
                      {item.tentCardConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">
                            {item.tentCardConfig.finish} finish · MRP Inclusive of Taxes
                          </p>
                          <p className="text-[10px]">
                            {item.quantity.toLocaleString('en-IN')} units · {`₹${item.tentCardConfig.pricePerUnit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} per unit
                          </p>
                        </div>
                      ) : item.tabletopStandeeConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">
                            {item.tabletopStandeeConfig.sizeLabel} · MRP Inclusive of Taxes
                          </p>
                          <p className="text-[10px]">
                            {item.tabletopStandeeConfig.deliveryLabel}
                            {item.tabletopStandeeConfig.pinCode
                              ? ` (PIN ${item.tabletopStandeeConfig.pinCode})`
                              : ''}
                            {' · '}Est. {item.tabletopStandeeConfig.estimatedDeliveryDate}
                          </p>
                          <p className="text-[10px]">
                            Delivery: {item.tabletopStandeeConfig.deliveryCharge === 0
                              ? 'FREE'
                              : `₹${item.tabletopStandeeConfig.deliveryCharge.toLocaleString('en-IN')}`}
                          </p>
                        </div>
                      ) : item.marketingPosterConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">
                            {item.marketingPosterConfig.sizeName} ({item.marketingPosterConfig.sizeDimensions}) · {item.marketingPosterConfig.paperFinish}
                          </p>
                          <p className="text-[10px]">
                            {item.marketingPosterConfig.deliveryLabel}
                            {item.marketingPosterConfig.pinCode ? ` (PIN ${item.marketingPosterConfig.pinCode})` : ''}
                            {' · '}
                            {item.marketingPosterConfig.codEligible ? 'COD Eligible' : 'Prepaid'}
                            {' · '}
                            Est. {item.marketingPosterConfig.estimatedDeliveryDate}
                          </p>
                          <p className="text-[10px]">
                            Poster delivery: {item.marketingPosterConfig.deliveryCharge === 0
                              ? 'FREE'
                              : `₹${item.marketingPosterConfig.deliveryCharge.toLocaleString('en-IN')}`}
                          </p>
                          {item.marketingPosterConfig.designFileName && (
                            <p className="text-emerald-700 font-semibold truncate flex items-center gap-1">
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.marketingPosterConfig.designFileName}</span>
                            </p>
                          )}
                        </div>
                      ) : item.mousePadConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">
                            {item.mousePadConfig.thicknessName} ({item.mousePadConfig.thicknessSpec}) · {item.mousePadConfig.sizeLabel}
                          </p>
                          <p className="text-[10px]">
                            {item.mousePadConfig.deliverySpeed}
                            {item.mousePadConfig.pinCode ? ` (PIN ${item.mousePadConfig.pinCode})` : ''}
                            {' · '}
                            {item.mousePadConfig.codEligible ? 'COD Eligible' : 'Prepaid'}
                          </p>
                          {item.mousePadConfig.templateName && (
                            <p className="text-[10px] text-orange-700 font-semibold truncate">
                              Template: {item.mousePadConfig.templateName}
                            </p>
                          )}
                          {item.mousePadConfig.customMessage && (
                            <p className="text-[10px] text-slate-600 truncate">
                              Text: &ldquo;{item.mousePadConfig.customMessage}&rdquo;
                            </p>
                          )}
                          {item.mousePadConfig.designFileName && (
                            <p className="text-emerald-700 font-semibold truncate flex items-center gap-1">
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.mousePadConfig.designFileName}</span>
                            </p>
                          )}
                          {item.mousePadConfig.requestCustomDesign && (
                            <p className="text-amber-700 font-semibold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>Custom Design Requested</span>
                            </p>
                          )}
                        </div>
                      ) : item.envelopeConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">
                            {item.envelopeConfig.sizeLabel} · {item.envelopeConfig.paperStock}
                          </p>
                          <p className="text-[10px]">
                            {item.envelopeConfig.securityTint ? 'Security Tint · ' : ''}
                            {item.envelopeConfig.prePrintedReturnAddress ? 'Pre-Printed Address · ' : ''}
                            {item.envelopeConfig.codEligible ? 'COD Eligible' : 'Prepaid'}
                          </p>
                          {item.envelopeConfig.templateCategory && (
                            <p className="text-[10px] text-orange-700 font-semibold truncate">
                              Template: {item.envelopeConfig.templateCategory}
                            </p>
                          )}
                          {item.envelopeConfig.designFileName && (
                            <p className="text-emerald-700 font-semibold truncate flex items-center gap-1">
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.envelopeConfig.designFileName}</span>
                            </p>
                          )}
                          {item.envelopeConfig.requestCustomDesign && (
                            <p className="text-amber-700 font-semibold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>Custom Design Requested</span>
                            </p>
                          )}
                        </div>
                      ) : item.billBookConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">
                            Size: {item.billBookConfig.sizeLabel}
                            {item.billBookConfig.magneticOption ? ' · Magnetic Backing' : ' · Standard Pad'}
                          </p>
                          <p className="text-[10px]">
                            {item.billBookConfig.sheetsPerPad} · {item.billBookConfig.paperSpec} · {item.billBookConfig.deliverySpeed}
                            {item.billBookConfig.pinCode ? ` (PIN ${item.billBookConfig.pinCode})` : ''}
                          </p>
                          {item.billBookConfig.designFileName && (
                            <p className="text-emerald-700 font-semibold truncate flex items-center gap-1">
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.billBookConfig.designFileName}</span>
                            </p>
                          )}
                          {item.billBookConfig.businessName && (
                            <p className="text-orange-700 font-semibold truncate">
                              Custom: {item.billBookConfig.businessName}
                            </p>
                          )}
                        </div>
                      ) : item.letterheadConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">{item.letterheadConfig.paperType}</p>
                          <p className="text-[10px]">
                            {item.letterheadConfig.size} · {item.letterheadConfig.deliverySpeed}
                            {item.letterheadConfig.pinCode ? ` (PIN ${item.letterheadConfig.pinCode})` : ''}
                          </p>
                          {item.letterheadConfig.designFileName && (
                            <p className="text-emerald-700 font-semibold truncate flex items-center gap-1">
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.letterheadConfig.designFileName}</span>
                            </p>
                          )}
                          {item.letterheadConfig.requestCustomDesign && (
                            <p className="text-amber-700 font-semibold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>Custom Design Requested</span>
                            </p>
                          )}
                        </div>
                      ) : item.visitingCardConfig ? (
                        <div className="space-y-0.5 text-[11px] text-slate-500">
                          <p className="line-clamp-2">
                            {item.visitingCardConfig.size} · {item.visitingCardConfig.paperQuality} · {item.visitingCardConfig.gsm} · {item.visitingCardConfig.finish} · {item.visitingCardConfig.printingSide}
                          </p>
                          {item.visitingCardConfig.designFileName && (
                            <p className="text-emerald-700 font-semibold truncate flex items-center gap-1">
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.visitingCardConfig.designFileName}</span>
                            </p>
                          )}
                          {item.visitingCardConfig.requestCustomDesign && (
                            <p className="text-amber-700 font-semibold flex items-center gap-1">
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>Custom Design Requested</span>
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-slate-500 font-medium">Color finish: <strong>{item.selectedColor || 'Default'}</strong></p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-slate-500">
                          Qty: <strong className="tabular-nums">{item.quantity.toLocaleString('en-IN')} {item.billBookConfig ? (item.quantity === 1 ? 'Pad' : 'Pads') : 'Units'}</strong>
                          {(item.visitingCardConfig || item.letterheadConfig || item.billBookConfig || item.envelopeConfig || item.mousePadConfig || item.marketingPosterConfig || item.tabletopStandeeConfig || item.tentCardConfig) && (
                            <span className="ml-1.5 text-[10px] text-slate-400 font-mono">
                              (₹{activeRate.toFixed(2)}/{item.billBookConfig ? 'pad' : 'unit'})
                            </span>
                          )}
                        </span>
                        <span className="text-slate-900 font-extrabold tabular-nums font-mono">
                          ₹{lineTotal.toLocaleString('en-IN', { minimumFractionDigits: item.letterheadConfig || item.billBookConfig || item.envelopeConfig || item.mousePadConfig || item.marketingPosterConfig || item.tabletopStandeeConfig || item.tentCardConfig ? 2 : 0, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pricing totals & triggers */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-slate-150 bg-slate-50/70 space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Inquiry Subtotal</span>
                  <span className="font-mono font-bold text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {posterDeliveryTotal > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>Poster delivery charges</span>
                    <span className="font-mono font-bold text-slate-900">₹{posterDeliveryTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {standeeDeliveryTotal > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>Tabletop Standee delivery</span>
                    <span className="font-mono font-bold text-slate-900">₹{standeeDeliveryTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>{hasOnlyTaxInclusive ? 'Taxes (MRP Inclusive)' : 'CGST / SGST Tax (18% ITC reclaimable)'}</span>
                  <span className="font-mono font-bold text-slate-900">
                    {hasOnlyTaxInclusive ? 'Included in MRP' : `₹${gstTax.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <hr className="border-slate-200" />
                <div className="flex justify-between text-slate-950 font-extrabold">
                  <span className="text-sm">Estimated Grand Total</span>
                  <span className="font-mono text-base text-orange-600">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout actions */}
              <div className="space-y-2">
                <button
                  onClick={() => {
                    onCloseCart();
                    if (onProceedToCheckout) onProceedToCheckout();
                  }}
                  className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Proceed to Checkout &amp; GST Invoicing</span>
                  <ShoppingCart className="w-3.5 h-3.5 text-orange-400" />
                </button>

                <button
                  onClick={() => {
                    onCloseCart();
                    onProceedToQuote();
                  }}
                  className="w-full py-2 bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Request Custom Bulk Quote with Logo</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              
              <div className="flex items-center justify-center gap-1.5 text-[9px] font-mono text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                <span>GST Input Tax proforma quotes issued within 20 mins</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Wishlist Drawer Panel */}
      {wishlistOpen && (
        <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-250 border-l border-slate-100 text-left">
          {/* Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500 fill-current" />
              <h2 className="text-base font-extrabold text-slate-900">My Premium Wishlist</h2>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600">
                {wishlist.length} saved
              </span>
            </div>
            <button 
              onClick={onCloseWishlist}
              className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {wishlist.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Heart className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <p className="text-sm font-bold text-slate-800">Your wishlist is empty</p>
                <p className="text-xs text-slate-400 mt-1 max-w-[200px] mx-auto">Browse our catalogue and click heart icons to bookmark products for future procurement planning.</p>
              </div>
            ) : (
              wishlist.map((prod) => (
                <div key={prod.id} className="flex gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                  <button
                    onClick={() => onRemoveFromWishlist(prod)}
                    className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 rounded bg-white hover:shadow-xs transition-colors"
                    title="Remove item"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <div className="w-16 h-16 rounded-xl bg-white overflow-hidden border shrink-0 flex items-center justify-center">
                    {prod.images[0] ? (
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        className={`w-full h-full ${
                          prod.id === 'mkt-signage-standees-03' ||
                          prod.id === 'mkt-standee-02' ||
                          prod.id === 'mkt-tent-cards-01'
                            ? 'object-contain'
                            : 'object-cover'
                        }`}
                        referrerPolicy="no-referrer"
                        onError={handleProductImageError}
                      />
                    ) : (
                      <FileText className="w-6 h-6 text-orange-500" />
                    )}
                  </div>

                  <div className="text-xs space-y-1 flex-1 text-left">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{prod.category}</span>
                    <h4 className="font-extrabold text-slate-900 line-clamp-1 pr-6">{prod.name}</h4>
                    <p className="text-slate-950 font-extrabold pt-0.5">₹{prod.price} <span className="text-[10px] text-slate-400 line-through">₹{prod.mrp}</span></p>
                    
                    {/* Add to Cart directly from wishlist */}
                    <button
                      onClick={() => {
                        onAddToCart(prod, 50, prod.colors[0]?.name || '');
                        onRemoveFromWishlist(prod);
                      }}
                      className="mt-2 text-[10px] font-bold text-orange-600 flex items-center gap-1 hover:text-orange-700"
                    >
                      <span>Move to Procurement Cart</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-5 border-t border-slate-100 bg-slate-50/50 text-center text-xs text-slate-400 font-light">
            Bookmark listings to compare multiple material swatches effortlessly.
          </div>
        </div>
      )}

    </div>
  );
}
