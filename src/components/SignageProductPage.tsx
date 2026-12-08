import { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  SIGNAGE_A3_ADJUSTMENT,
  SIGNAGE_BASE_PRICE,
  SIGNAGE_PRICING_TIERS,
} from '../data';
import { CartItem, Product } from '../types';
import { handleProductImageError } from '../utils/productImage';

interface SignageProductPageProps {
  product: Product;
  onBack: () => void;
  onOrderNow: (item: CartItem) => void;
}

const QUANTITY_OPTIONS = SIGNAGE_PRICING_TIERS.map((tier) => tier.quantity);
const WHATSAPP_NUMBER = '919123456789';
const REFERENCE_PIN_CODE = '110001';
const formatPrice = (amount: number) =>
  `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;

const SIZE_OPTIONS: {
  label: 'A4' | 'A3';
  detail: string;
  adjustment: number;
}[] = [
  { label: 'A4', detail: 'Included in base price', adjustment: 0 },
  {
    label: 'A3',
    detail: `+${formatPrice(SIGNAGE_A3_ADJUSTMENT)} per unit`,
    adjustment: SIGNAGE_A3_ADJUSTMENT,
  },
];

const addCalendarDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const formatDeliveryDate = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
  }).format(date);

export default function SignageProductPage({
  product,
  onBack,
  onOrderNow,
}: SignageProductPageProps) {
  const [size, setSize] = useState<'A4' | 'A3'>('A4');
  const [quantityChoice, setQuantityChoice] = useState('1');
  const [customQuantity, setCustomQuantity] = useState('');
  const [pinCode, setPinCode] = useState(REFERENCE_PIN_CODE);
  const [checkedPinCode, setCheckedPinCode] = useState('');
  const [pinError, setPinError] = useState('');
  const [selectedDelivery, setSelectedDelivery] = useState<'fastest' | 'standard'>('standard');

  const quantity =
    quantityChoice === 'custom' ? Number(customQuantity) || 0 : Number(quantityChoice);
  const sizeAdjustment = size === 'A3' ? SIGNAGE_A3_ADJUSTMENT : 0;
  const unitPrice = SIGNAGE_BASE_PRICE + sizeAdjustment;
  const productSubtotal = unitPrice * quantity;
  const deliveryCharge = selectedDelivery === 'fastest' ? 85 : 0;
  const totalPrice = productSubtotal + deliveryCharge;
  const fastestDate = formatDeliveryDate(addCalendarDays(new Date(), 3));
  const standardDate = formatDeliveryDate(addCalendarDays(new Date(), 8));
  const canOrder =
    Number.isInteger(quantity) &&
    quantity > 0 &&
    checkedPinCode === REFERENCE_PIN_CODE;
  const hasReferenceDelivery = checkedPinCode === REFERENCE_PIN_CODE;

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent([
    `Hello, I would like an enquiry for ${product.name}.`,
    `Size: ${size}`,
    `Quantity: ${quantity || 'Not selected'}`,
    `Delivery: ${selectedDelivery === 'fastest' ? 'Fastest delivery' : 'Standard delivery'}`,
    `PIN code: ${pinCode || 'Not provided'}`,
  ].join('\n'))}`;

  const handleQuantityChange = (value: string) => {
    setQuantityChoice(value);
    if (value !== 'custom') setCustomQuantity('');
  };

  const handleCheckPin = () => {
    if (!/^\d{6}$/.test(pinCode)) {
      setCheckedPinCode('');
      setPinError('Enter a valid 6-digit PIN code.');
      setSelectedDelivery('standard');
      return;
    }
    setCheckedPinCode(pinCode);
    setPinError('');
    setSelectedDelivery('standard');
  };

  const handleOrderNow = () => {
    if (!canOrder) return;
    const estimatedDate = selectedDelivery === 'fastest' ? fastestDate : standardDate;
    onOrderNow({
      product,
      quantity,
      selectedColor: 'Standard',
      selectedSize: size,
      unitPrice,
      totalPrice: productSubtotal,
      isTaxInclusive: true,
      tabletopStandeeConfig: {
        sizeLabel: size,
        sizeAdjustment,
        deliveryType: selectedDelivery,
        deliveryLabel: selectedDelivery === 'fastest' ? 'Fastest Delivery' : 'Standard Delivery',
        deliveryCharge,
        estimatedDeliveryDate: estimatedDate,
        pinCode: checkedPinCode || undefined,
      },
    });
  };

  return (
    <section className="min-h-screen bg-slate-50 py-8 text-left">
      <div className="mx-auto max-w-7xl space-y-6 px-4 pb-8 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-orange-700">
            <Sparkles className="h-3.5 w-3.5" />
            Portable attention-grabbing signs
          </span>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-7">
            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
              <img
                src={product.images[0]}
                alt="Tabletop Standees"
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
                onError={handleProductImageError}
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Ready in seconds
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                'Portable and lightweight',
                'A4 and A3 size options',
                'Tool-free setup',
              ].map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-center gap-2 rounded-2xl border border-slate-100 bg-white p-4 text-xs font-semibold text-slate-700"
                >
                  <PackageCheck className="h-4 w-4 shrink-0 text-orange-600" />
                  {benefit}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
                Signage, Marketing / Tabletop Standees
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                Tabletop Standees
              </h1>
              <p className="text-base font-semibold text-slate-600">
                Portable attention-grabbing signs you can set up in seconds.
              </p>
              <p className="text-sm leading-6 text-slate-600">
                Make a Big Impression in Seconds with Custom Tabletop Standees. Turn any counter,
                reception desk, or trade show booth into a high-impact promotional space. Lightweight,
                portable, and effortless to assemble, they grab attention where customers make decisions.
                Pop them up in seconds with zero tools required—ideal for fast-paced events, pop-up shops,
                and daily retail displays.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {SIZE_OPTIONS.map((option) => (
                <button
                  type="button"
                  key={option.label}
                  aria-pressed={size === option.label}
                  onClick={() => setSize(option.label)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    size === option.label
                      ? 'border-blue-500 bg-blue-50 text-blue-900 ring-1 ring-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                  }`}
                >
                  <span className="block text-sm font-bold">{option.label}</span>
                  <span className="mt-1 block text-[11px] text-slate-500">{option.detail}</span>
                  <span className="mt-2 block text-sm font-black">
                    {formatPrice(SIGNAGE_BASE_PRICE + option.adjustment)} / unit
                  </span>
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
              <label
                htmlFor="signage-quantity"
                className="mb-2 block text-xs font-bold text-slate-700"
              >
                Choose order quantity
              </label>
              <select
                id="signage-quantity"
                value={quantityChoice}
                onChange={(event) => handleQuantityChange(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                {QUANTITY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option} {option === 1 ? 'unit' : 'units'}
                  </option>
                ))}
                <option value="custom">Other quantity</option>
              </select>

              {quantityChoice === 'custom' && (
                <input
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={customQuantity}
                  onChange={(event) => setCustomQuantity(event.target.value)}
                  placeholder="Enter quantity"
                  aria-label="Custom standee quantity"
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              )}
              <p className="mt-2 text-xs font-semibold text-emerald-800">
                Flat {formatPrice(unitPrice)} per unit for all quantities, inclusive of applicable taxes.
              </p>

              <div className="mt-4 flex justify-between border-t border-orange-100 pt-3">
                <span className="text-sm font-bold text-slate-900">Product subtotal</span>
                <span className="text-lg font-black text-slate-950">
                  {formatPrice(productSubtotal)}
                </span>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-orange-600" />
                <h2 className="text-sm font-bold text-slate-900">Delivery information</h2>
              </div>
              <p className="text-xs leading-5 text-slate-600">
                Dynamic delivery estimates are shown from today&apos;s date. Delivery options and reference charges are currently provided for PIN code 110001.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={pinCode}
                  inputMode="numeric"
                  maxLength={6}
                  onChange={(event) => {
                    setPinCode(event.target.value.replace(/\D/g, ''));
                    setCheckedPinCode('');
                    setPinError('');
                    setSelectedDelivery('standard');
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') handleCheckPin();
                  }}
                  placeholder="Enter delivery PIN code"
                  aria-label="Delivery PIN code"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
                <button
                  type="button"
                  onClick={handleCheckPin}
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-slate-700"
                >
                  Check PIN Code
                </button>
              </div>
              {pinError && <p className="text-xs font-semibold text-red-600">{pinError}</p>}
              {checkedPinCode && (
                <p
                  className={`text-xs font-semibold ${hasReferenceDelivery ? 'text-emerald-700' : 'text-amber-700'}`}
                  role="status"
                >
                  {hasReferenceDelivery
                    ? `Dynamic delivery estimates shown for PIN ${checkedPinCode}.`
                    : `Delivery options are not configured for PIN ${checkedPinCode}. Contact us on WhatsApp to confirm delivery.`}
                </p>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!hasReferenceDelivery}
                  onClick={() => setSelectedDelivery('fastest')}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selectedDelivery === 'fastest'
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                      : 'border-slate-200 bg-white'
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                    Fastest delivery
                    {selectedDelivery === 'fastest' && <Check className="h-4 w-4 text-blue-700" />}
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                    <CalendarDays className="h-3 w-3" />
                    {fastestDate} · ₹85.00
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!hasReferenceDelivery}
                  onClick={() => setSelectedDelivery('standard')}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selectedDelivery === 'standard'
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                      : 'border-slate-200 bg-white'
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                    Standard delivery
                    {selectedDelivery === 'standard' && <Check className="h-4 w-4 text-blue-700" />}
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                    <CalendarDays className="h-3 w-3" />
                    {standardDate} · FREE
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm text-slate-600">
                <span>{formatPrice(unitPrice)} × {quantity || 0} units</span>
                <span className="font-semibold text-slate-900">{formatPrice(productSubtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-600">
                <span>{selectedDelivery === 'fastest' ? 'Fastest delivery' : 'Standard delivery'}</span>
                <span className="font-semibold text-slate-900">
                  {deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3">
                <span className="text-sm font-bold text-slate-900">Total order price</span>
                <span className="text-xl font-black text-slate-950">{formatPrice(totalPrice)}</span>
              </div>
              <p className="text-right text-[10px] text-slate-500">Inclusive of applicable taxes</p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleOrderNow}
                disabled={!canOrder}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-extrabold text-slate-950">Pricing Guide</h2>
            <p className="mt-1 text-xs text-slate-500">
              A4 base rate is {formatPrice(SIGNAGE_BASE_PRICE)} per unit across listed quantities. A3 adds{' '}
              {formatPrice(SIGNAGE_A3_ADJUSTMENT)} per unit.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Total price ({size})</th>
                  <th className="px-4 py-3">Price per unit</th>
                </tr>
              </thead>
              <tbody>
                {SIGNAGE_PRICING_TIERS.map((tier) => (
                  <tr
                    key={tier.quantity}
                    className={`border-b border-slate-100 last:border-0 ${
                      quantity === tier.quantity ? 'bg-orange-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-3 font-bold text-slate-800">
                      {tier.quantity} {tier.quantity === 1 ? 'unit' : 'units'}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-slate-800">
                      {formatPrice((SIGNAGE_BASE_PRICE + sizeAdjustment) * tier.quantity)}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-slate-600">
                      {formatPrice(SIGNAGE_BASE_PRICE + sizeAdjustment)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-extrabold text-slate-950">Built for Business</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            Choose A4 for compact counter spaces or A3 for maximum visibility across the room. Tabletop
            Standees are ideal for QR code menus, limited-time offers, brand messaging and directional
            signage at retail counters, receptions, pop-up shops and trade show booths.
          </p>
        </section>
      </div>
    </section>
  );
}
