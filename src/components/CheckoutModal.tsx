import React, { useState } from 'react';
import { 
  X, CheckCircle, ShieldCheck, Truck, ArrowRight, 
  Tag, CreditCard, Building2, QrCode, FileText, Printer, Check, Banknote 
} from 'lucide-react';
import { CartItem, Order } from '../types';
import { BRANDORA_LOGO_URL } from '../data';
import { handleProductImageError } from '../utils/productImage';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onClearCart: () => void;
  onOrderPlaced: (order: Order) => void;
  codEnabled?: boolean;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  onClearCart,
  onOrderPlaced,
  codEnabled = true,
}: CheckoutModalProps) {
  const [step, setStep] = useState<'details' | 'payment' | 'confirmation'>('details');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Customer & Shipping Form
  const [formData, setFormData] = useState({
    name: 'Rajesh Nair',
    company: 'HDFC Securities Ltd.',
    email: 'procurement@hdfcsec.com',
    phone: '9811223344',
    gstNumber: '27BBBBB2222B2Z2',
    address: 'Express Towers, 14th Floor, Nariman Point',
    city: 'Mumbai',
    state: 'Maharashtra',
    pinCode:
      cart.find((item) => item.marketingPosterConfig?.pinCode)?.marketingPosterConfig?.pinCode ||
      cart.find((item) => item.tabletopStandeeConfig?.pinCode)?.tabletopStandeeConfig?.pinCode ||
      '400021',
  });

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'CorporatePO' | 'COD'>('UPI');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  if (!isOpen) return null;

  const getItemTotal = (item: CartItem) =>
    typeof item.totalPrice === 'number'
      ? item.totalPrice
      : item.mousePadConfig?.exactTotal ??
        item.envelopeConfig?.exactTierTotal ??
        item.billBookConfig?.exactTotal ??
        item.letterheadConfig?.exactTierTotal ??
        item.visitingCardConfig?.exactTierTotal ??
        Math.round(item.unitPrice * item.quantity);

  // Calculate costs (preserve exact fixed tier totals & MRP-inclusive pricing)
  const subtotal = Math.round(cart.reduce((sum, item) => sum + getItemTotal(item), 0));
  const taxableSubtotal = Math.round(
    cart.reduce((sum, item) => (item.isTaxInclusive ? sum : sum + getItemTotal(item)), 0)
  );
  const hasOnlyTaxInclusive = cart.length > 0 && taxableSubtotal === 0;
  const discountAmount = Math.round(subtotal * (discountPercent / 100));
  const discountedSubtotal = subtotal - discountAmount;
  const discountedTaxable = Math.max(
    0,
    taxableSubtotal - Math.round(taxableSubtotal * (discountPercent / 100))
  );
  const gstTax = hasOnlyTaxInclusive ? 0 : Math.round(discountedTaxable * 0.18);
  const configuredDeliveryFee = cart.reduce(
    (sum, item) => sum + (item.marketingPosterConfig?.deliveryCharge ?? 0),
    0
  ) + cart.reduce(
    (sum, item) => sum + (item.tabletopStandeeConfig?.deliveryCharge ?? 0),
    0
  );
  const nationwideShippingFee = hasOnlyTaxInclusive || discountedSubtotal >= 2500 ? 0 : 250;
  const shippingFee = configuredDeliveryFee + nationwideShippingFee;
  const orderTotal = discountedSubtotal + gstTax + shippingFee;

  // Cash on Delivery is available only when enabled and every configured item allows it.
  const hasNonStandardLetterhead = cart.some(
    (item) =>
      (item.letterheadConfig && item.letterheadConfig.deliverySpeed !== 'Standard Delivery') ||
      (item.mousePadConfig && item.mousePadConfig.deliverySpeed !== 'Standard Delivery') ||
      (item.marketingPosterConfig && !item.marketingPosterConfig.codEligible) ||
      (item.tabletopStandeeConfig && item.tabletopStandeeConfig.deliveryType !== 'standard')
  );
  const hasFastestStandeeDelivery = cart.some(
    (item) => item.tabletopStandeeConfig?.deliveryType === 'fastest'
  );
  const isCodAvailableForCart = Boolean(codEnabled && !hasNonStandardLetterhead);

  const handleApplyCoupon = () => {
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();
    if (code === 'BRANDORA10') {
      setAppliedCoupon('BRANDORA10');
      setDiscountPercent(10);
      setCouponInput('');
    } else if (code === 'BRANDORA12' || code === 'BULK12') {
      setAppliedCoupon('BRANDORA12');
      setDiscountPercent(12);
      setCouponInput('');
    } else if (code === 'WELCOME') {
      setAppliedCoupon('WELCOME');
      setDiscountPercent(5);
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon code. Try BRANDORA12 or BRANDORA10.');
    }
  };

  const handlePlaceOrder = () => {
    setFormError(null);
    if (!formData.name || !formData.email || !formData.phone || !formData.address || !formData.pinCode) {
      setFormError('Please fill out all mandatory customer and delivery address fields.');
      setStep('details');
      return;
    }
    const posterPinMismatch = cart.find(
      (item) =>
        item.marketingPosterConfig?.pinCode &&
        item.marketingPosterConfig.pinCode !== formData.pinCode
    );
    if (posterPinMismatch) {
      setFormError(
        `The delivery PIN for ${posterPinMismatch.product.name} must match the checked PIN code (${posterPinMismatch.marketingPosterConfig?.pinCode}).`
      );
      setStep('details');
      return;
    }
    const standeePinMismatch = cart.find(
      (item) =>
        item.tabletopStandeeConfig?.pinCode &&
        item.tabletopStandeeConfig.pinCode !== formData.pinCode
    );
    if (standeePinMismatch) {
      setFormError(
        `The delivery PIN for ${standeePinMismatch.product.name} must match the checked PIN code (${standeePinMismatch.tabletopStandeeConfig?.pinCode}).`
      );
      setStep('details');
      return;
    }

    const orderId = `BND-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: Order = {
      id: orderId,
      date: new Date().toLocaleDateString('en-GB'),
      items: [...cart],
      subtotal,
      discount: discountAmount,
      couponCode: appliedCoupon || undefined,
      tax: gstTax,
      shipping: shippingFee,
      total: orderTotal,
      status: 'Confirmed',
      shippingAddress: { ...formData },
      paymentMethod,
      trackingNumber: `BD-EXP-${Math.floor(10000000 + Math.random() * 90000000)}`,
    };

    setPlacedOrder(newOrder);
    onOrderPlaced(newOrder);
    onClearCart();
    setStep('confirmation');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <img
              src={BRANDORA_LOGO_URL}
              alt="BRANDORA"
              referrerPolicy="no-referrer"
              className="h-[61px] w-auto object-contain shrink-0"
            />
            <div>
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest block">
                Brandora Express Checkout
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {step === 'confirmation' ? 'Order Confirmed' : 'B2B Secure Procurement & Invoicing'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {step === 'details' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Form Details */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-orange-600" />
                    <span>Company &amp; Contact Information</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Full Contact Name *</label>
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Company / Organization</label>
                      <input 
                        type="text" 
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Corporate Email Address *</label>
                      <input 
                        type="email" 
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Phone Number (For Tracking SMS) *</label>
                      <input 
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        GSTIN Number (For 18% Input Tax Credit Claim)
                      </label>
                      <input 
                        type="text" 
                        placeholder="e.g. 27AAAAA0000A1Z5"
                        value={formData.gstNumber}
                        onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-blue-600" />
                    <span>Delivery Shipping Address</span>
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">Street Address / Office Premises *</label>
                      <input 
                        type="text" 
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">City *</label>
                        <input 
                          type="text" 
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">State *</label>
                        <input 
                          type="text" 
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">PIN Code *</label>
                        <input 
                          type="text" 
                          maxLength={6}
                          value={formData.pinCode}
                          onChange={(e) => setFormData({ ...formData, pinCode: e.target.value.replace(/\D/g, '') })}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
                    {formError}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setFormError(null);
                      setStep('payment');
                    }}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Payment Options</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Column: Order Summary & Coupon */}
              <div className="lg:col-span-5 bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                  Order Summary ({cart.length} item{cart.length > 1 ? 's' : ''})
                </span>

                {/* Cart Items List */}
                <div className="space-y-2 max-h-56 overflow-y-auto divide-y divide-slate-100 pr-1">
                  {cart.map((item, idx) => {
                    const thumb = item.customLogo || item.product.images[0];
                    return (
                      <div key={idx} className="pt-2 first:pt-0 flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center">
                          {thumb ? (
                            <img 
                              src={thumb} 
                              alt={item.product.name}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full ${
                                item.marketingPosterConfig ||
                                item.tentCardConfig ||
                                item.product.id === 'mkt-standee-02' ||
                                item.product.id === 'mkt-signage-standees-03'
                                  ? 'object-contain'
                                  : 'object-cover'
                              }`}
                              onError={handleProductImageError}
                            />
                          ) : (
                            <FileText className="w-4 h-4 text-orange-500" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 text-xs">
                          <span className="font-bold text-slate-800 truncate block">{item.product.name}</span>
                          {item.tentCardConfig ? (
                            <>
                              <span className="text-[10px] text-slate-600 font-semibold block">
                                Qty: {item.quantity.toLocaleString('en-IN')} • {item.tentCardConfig.finish} finish
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {`₹${item.tentCardConfig.pricePerUnit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} per unit • MRP Incl. Taxes
                              </span>
                            </>
                          ) : item.tabletopStandeeConfig ? (
                            <>
                              <span className="text-[10px] text-slate-600 font-semibold block">
                                Qty: {item.quantity.toLocaleString('en-IN')} • {item.tabletopStandeeConfig.sizeLabel}
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {item.tabletopStandeeConfig.deliveryLabel}
                                {item.tabletopStandeeConfig.pinCode
                                  ? ` (PIN ${item.tabletopStandeeConfig.pinCode})`
                                  : ''} • Est. {item.tabletopStandeeConfig.estimatedDeliveryDate} • Delivery{' '}
                                {item.tabletopStandeeConfig.deliveryCharge === 0
                                  ? 'FREE'
                                  : `₹${item.tabletopStandeeConfig.deliveryCharge.toLocaleString('en-IN')}`} • MRP Incl. Taxes
                              </span>
                            </>
                          ) : item.marketingPosterConfig ? (
                            <>
                              <span className="text-[10px] text-slate-600 font-semibold block">
                                Qty: {item.quantity.toLocaleString('en-IN')} • {item.marketingPosterConfig.sizeName} ({item.marketingPosterConfig.sizeDimensions}) • {item.marketingPosterConfig.paperFinish}
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {item.marketingPosterConfig.deliveryLabel}
                                {item.marketingPosterConfig.pinCode ? ` (PIN ${item.marketingPosterConfig.pinCode})` : ''} • Est. {item.marketingPosterConfig.estimatedDeliveryDate} • Delivery {item.marketingPosterConfig.deliveryCharge === 0 ? 'FREE' : `₹${item.marketingPosterConfig.deliveryCharge.toLocaleString('en-IN')}`} • MRP Incl. Taxes
                              </span>
                              {item.marketingPosterConfig.designFileName && (
                                <span className="text-[10px] font-semibold text-emerald-700 truncate block">
                                  Artwork: {item.marketingPosterConfig.designFileName}
                                </span>
                              )}
                            </>
                          ) : item.mousePadConfig ? (
                            <>
                              <span className="text-[10px] text-slate-600 font-semibold block">
                                Qty: {item.quantity} • {item.mousePadConfig.thicknessName} ({item.mousePadConfig.thicknessSpec}) • {item.mousePadConfig.sizeLabel}
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {item.mousePadConfig.deliverySpeed}
                                {item.mousePadConfig.pinCode ? ` (PIN ${item.mousePadConfig.pinCode})` : ''} • MRP Incl. Taxes
                              </span>
                              {item.mousePadConfig.templateName && (
                                <span className="text-[10px] font-semibold text-orange-700 truncate block">
                                  Template: {item.mousePadConfig.templateName}
                                </span>
                              )}
                              {item.mousePadConfig.designFileName && (
                                <span className="text-[10px] font-semibold text-emerald-700 truncate block">
                                  Artwork: {item.mousePadConfig.designFileName}
                                </span>
                              )}
                            </>
                          ) : item.envelopeConfig ? (
                            <>
                              <span className="text-[10px] text-slate-600 font-semibold block">
                                Qty: {item.quantity.toLocaleString('en-IN')} • {item.envelopeConfig.sizeLabel} • {item.envelopeConfig.paperStock}
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {item.envelopeConfig.securityTint ? 'Security Tint • ' : ''}
                                {item.envelopeConfig.prePrintedReturnAddress ? 'Pre-Printed Address • ' : ''}
                                MRP Incl. Taxes
                              </span>
                              {item.envelopeConfig.templateCategory && (
                                <span className="text-[10px] font-semibold text-orange-700 truncate block">
                                  Template: {item.envelopeConfig.templateCategory}
                                </span>
                              )}
                              {item.envelopeConfig.designFileName && (
                                <span className="text-[10px] font-semibold text-emerald-700 truncate block">
                                  Artwork: {item.envelopeConfig.designFileName}
                                </span>
                              )}
                            </>
                          ) : item.billBookConfig ? (
                            <>
                              <span className="text-[10px] text-slate-600 font-semibold block">
                                Qty: {item.quantity} {item.quantity === 1 ? 'Pad' : 'Pads'} • Size: {item.billBookConfig.sizeLabel}
                                {item.billBookConfig.magneticOption ? ' • Magnetic' : ''}
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {item.billBookConfig.deliverySpeed}
                                {item.billBookConfig.pinCode ? ` (PIN ${item.billBookConfig.pinCode})` : ''} • MRP Incl. Taxes
                              </span>
                              {item.billBookConfig.designFileName && (
                                <span className="text-[10px] font-semibold text-emerald-700 truncate block">
                                  Artwork: {item.billBookConfig.designFileName}
                                </span>
                              )}
                              {item.billBookConfig.businessName && (
                                <span className="text-[10px] font-semibold text-orange-700 truncate block">
                                  Custom Header: {item.billBookConfig.businessName}
                                </span>
                              )}
                            </>
                          ) : item.letterheadConfig ? (
                            <>
                              <span className="text-[10px] text-slate-600 font-semibold block">
                                Qty: {item.quantity.toLocaleString('en-IN')} • {item.letterheadConfig.paperType}
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {item.letterheadConfig.deliverySpeed}
                                {item.letterheadConfig.pinCode ? ` (PIN ${item.letterheadConfig.pinCode})` : ''} • MRP Incl. Taxes
                              </span>
                              {item.letterheadConfig.designFileName && (
                                <span className="text-[10px] font-semibold text-emerald-700 truncate block">
                                  Artwork: {item.letterheadConfig.designFileName}
                                </span>
                              )}
                            </>
                          ) : item.visitingCardConfig ? (
                            <>
                              <span className="text-[10px] text-slate-500 block">
                                Qty: {item.quantity.toLocaleString('en-IN')} • {item.visitingCardConfig.gsm} • {item.visitingCardConfig.finish} • {item.visitingCardConfig.printingSide}
                              </span>
                              {item.visitingCardConfig.designFileName && (
                                <span className="text-[10px] font-semibold text-emerald-700 truncate block">
                                  File: {item.visitingCardConfig.designFileName}
                                </span>
                              )}
                              {item.visitingCardConfig.requestCustomDesign && (
                                <span className="text-[10px] font-semibold text-amber-700 block">
                                  Custom Design Requested
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-[10px] text-slate-400 block">
                              Qty: {item.quantity} • {item.selectedColor || 'Standard'} {item.selectedSize ? `• ${item.selectedSize}` : ''}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-900 shrink-0">
                          ₹{getItemTotal(item).toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Code Input */}
                <div className="border-t border-slate-200 pt-3 space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                    <Tag className="w-3 h-3 text-orange-600" />
                    <span>Apply Corporate Coupon</span>
                  </label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. BRANDORA12"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none uppercase font-mono"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-colors shadow-2xs"
                    >
                      Apply
                    </button>
                  </div>
                  {appliedCoupon && (
                    <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>{appliedCoupon} applied ({discountPercent}% Discount)</span>
                    </span>
                  )}
                  {couponError && (
                    <span className="text-[10px] font-bold text-rose-600 block">
                      {couponError}
                    </span>
                  )}
                </div>

                {/* Cost Breakdown */}
                <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-mono font-medium text-slate-800">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Bulk Discount ({discountPercent}%):</span>
                      <span className="font-mono">-₹{discountAmount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{hasOnlyTaxInclusive ? 'Taxes (MRP Inclusive):' : 'CGST + SGST (18% ITC):'}</span>
                    <span className="font-mono font-medium text-slate-800">
                      {hasOnlyTaxInclusive ? 'Included in MRP' : `₹${gstTax.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Configured delivery charges:</span>
                    <span className="font-medium text-slate-800">
                      {configuredDeliveryFee === 0 ? 'FREE' : `₹${configuredDeliveryFee.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Nationwide Insured Delivery:</span>
                    <span className="font-medium text-emerald-700">
                      {nationwideShippingFee === 0 ? 'FREE' : `₹${nationwideShippingFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-2">
                    <span>Final Amount:</span>
                    <span className="text-base font-extrabold text-orange-600 font-mono">
                      ₹{orderTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

              </div>

            </div>
          )}

          {step === 'payment' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-1">
                  Select Business Payment Method
                </h4>
                <p className="text-xs text-slate-500 font-light">
                  All transactions are 256-bit encrypted. We do not store raw card credentials.
                </p>
              </div>

              {/* Payment Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod('UPI')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    paymentMethod === 'UPI' ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-500/20' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <QrCode className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Instant UPI QR Code</span>
                    <span className="text-[11px] text-slate-500 font-light">Google Pay, PhonePe, Paytm, BHIM</span>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod('CorporatePO')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    paymentMethod === 'CorporatePO' ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-500/20' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <Building2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Corporate PO / Net 30 Invoice</span>
                    <span className="text-[11px] text-slate-500 font-light">For verified enterprise corporate accounts</span>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod('Card')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    paymentMethod === 'Card' ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-500/20' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Corporate Credit / Debit Card</span>
                    <span className="text-[11px] text-slate-500 font-light">Visa, MasterCard, RuPay, Amex</span>
                  </div>
                </button>

                <button
                  onClick={() => setPaymentMethod('NetBanking')}
                  className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    paymentMethod === 'NetBanking' ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-500/20' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <FileText className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Corporate Net Banking</span>
                    <span className="text-[11px] text-slate-500 font-light">HDFC, ICICI, SBI, Axis, Kotak Bank</span>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={!isCodAvailableForCart}
                  onClick={() => isCodAvailableForCart && setPaymentMethod('COD')}
                  className={`sm:col-span-2 p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    !isCodAvailableForCart
                      ? 'border-slate-200 bg-slate-100/70 opacity-60 cursor-not-allowed'
                      : paymentMethod === 'COD'
                        ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <Banknote className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Cash on Delivery (Standard Delivery Only)
                    </span>
                    <span className="text-[11px] text-slate-500 font-light block">
                      {hasFastestStandeeDelivery
                        ? 'Cash on Delivery is unavailable with Fastest Delivery.'
                        : !codEnabled
                          ? 'Cash on Delivery is currently disabled by store admin.'
                        : hasNonStandardLetterhead
                          ? 'Unavailable for Same Day / Next Working Day orders. Switch to Standard Delivery to use COD.'
                          : 'Pay in cash or UPI upon delivery of your Standard Delivery order.'}
                    </span>
                  </div>
                </button>
              </div>

              {/* Method Details Stage */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-xs space-y-3">
                {paymentMethod === 'UPI' && (
                  <div className="text-center space-y-2">
                    <div className="w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-center">
                      <QrCode className="w-32 h-32 text-slate-900" />
                    </div>
                    <span className="text-[11px] text-slate-500 block">
                      Scan with any UPI app to pay <strong className="text-slate-900 font-mono">₹{orderTotal.toLocaleString('en-IN')}</strong>
                    </span>
                    <span className="text-[10px] text-orange-600 font-mono font-bold bg-orange-50 px-3 py-1 rounded-full border border-orange-100">
                      UPI ID: brandora.procure@hdfcbank
                    </span>
                  </div>
                )}

                {paymentMethod === 'CorporatePO' && (
                  <div className="space-y-2 text-slate-700">
                    <p className="font-semibold text-slate-900">Purchase Order Terms &amp; Conditions:</p>
                    <p>Official tax invoice with 18% GST breakdown will be issued to <strong>{formData.company}</strong> (GSTIN: {formData.gstNumber || 'Unregistered'}). Payment due within 30 days of shipment receipt.</p>
                  </div>
                )}

                {paymentMethod === 'Card' && (
                  <div className="space-y-2 text-slate-700">
                    <p className="font-semibold text-slate-900">Secure Payment Gateway Redirect:</p>
                    <p>You will be securely routed through PCI-DSS Level 1 compliance gateway for OTP verification.</p>
                  </div>
                )}

                {paymentMethod === 'NetBanking' && (
                  <div className="space-y-2 text-slate-700">
                    <p className="font-semibold text-slate-900">Direct Institutional Settlement:</p>
                    <p>Direct bank integration via RTGS / NEFT / IMPS corporate banking portal.</p>
                  </div>
                )}

                {paymentMethod === 'COD' && (
                  <div className="space-y-2 text-slate-700">
                    <p className="font-semibold text-slate-900">Cash on Delivery Confirmed (Standard Delivery):</p>
                    <p>Please keep exact amount <strong className="font-mono">₹{orderTotal.toLocaleString('en-IN')}</strong> ready at the time of delivery. Cash on Delivery is available exclusively for Standard delivery speed.</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep('details')}
                  className="w-1/3 py-3 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Back to Details
                </button>
                <button
                  onClick={handlePlaceOrder}
                  className="w-2/3 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                >
                  <span>Confirm &amp; Place Order (₹{orderTotal.toLocaleString('en-IN')})</span>
                  <Check className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

          {step === 'confirmation' && placedOrder && (
            <div className="max-w-2xl mx-auto text-center space-y-6 py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest block mb-1">
                  Procurement Order Placed Successfully
                </span>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                  Reference Order #{placedOrder.id}
                </h3>
                <p className="text-xs text-slate-500 font-light mt-1">
                  A copy of the order confirmation and tax invoice has been sent to <strong>{placedOrder.shippingAddress.email}</strong>
                </p>
              </div>

              {/* Order Receipt Box */}
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 text-xs text-left space-y-3">
                <div className="flex items-center justify-between border-b pb-3">
                  <img
                    src={BRANDORA_LOGO_URL}
                    alt="BRANDORA"
                    referrerPolicy="no-referrer"
                    className="h-[68px] w-auto object-contain"
                  />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Official Tax Invoice</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-slate-500">Order Date:</span>
                  <span className="font-bold text-slate-900">{placedOrder.date}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-slate-500">B2B Client:</span>
                  <span className="font-bold text-slate-900">{placedOrder.shippingAddress.company || placedOrder.shippingAddress.name}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-slate-500">GSTIN:</span>
                  <span className="font-mono font-bold text-slate-900">{placedOrder.shippingAddress.gstNumber || 'Not specified'}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-slate-500">Shipping Tracking No:</span>
                  <span className="font-mono font-bold text-blue-600">{placedOrder.trackingNumber}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-slate-500">Payment Status:</span>
                  <span className="font-bold text-emerald-600">{placedOrder.paymentMethod === 'CorporatePO' ? 'Invoice Net-30 Active' : 'Paid & Confirmed'}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-900 pt-1">
                  <span>Grand Total (Incl. 18% GST):</span>
                  <span className="text-orange-600 font-mono">₹{placedOrder.total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Tax Invoice</span>
                </button>

                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
                >
                  Continue Shopping
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
