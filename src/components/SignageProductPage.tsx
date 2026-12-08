import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { SIGNAGE_PRICING_TIERS } from '../data';
import { CartItem, Product } from '../types';

interface SignageProductPageProps {
  product: Product;
  onBack: () => void;
  onOrderNow: (item: CartItem) => void;
}

const QUANTITY_OPTIONS = SIGNAGE_PRICING_TIERS.map((tier) => tier.quantity);
const WHATSAPP_NUMBER = '919123456789';
const formatPrice = (amount: number) =>
  `₹${new Intl.NumberFormat('en-IN').format(amount)}`;

export default function SignageProductPage({
  product,
  onBack,
  onOrderNow,
}: SignageProductPageProps) {
  const [quantity, setQuantity] = useState<number>(1);
  const [customQuantity, setCustomQuantity] = useState('');
  const selectedTier = SIGNAGE_PRICING_TIERS.find((tier) => tier.quantity === quantity);
  const whatsappMessage = encodeURIComponent(
    `Hello BRANDORA! I would like an enquiry for ${product.name}${quantity > 0 ? `, quantity ${quantity}` : ''}. Please share availability and a quotation.`
  );
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  const handleQuantityChange = (value: string) => {
    if (value === 'custom') {
      setQuantity(0);
      setCustomQuantity('');
      return;
    }
    setQuantity(Number(value));
    setCustomQuantity('');
  };

  const handleCustomQuantityChange = (value: string) => {
    setCustomQuantity(value);
    setQuantity(value ? Number(value) : 0);
  };

  const handleOrderNow = () => {
    if (!selectedTier) return;
    onOrderNow({
      product,
      quantity: selectedTier.quantity,
      selectedColor: 'Standard',
      unitPrice: selectedTier.pricePerUnit,
      totalPrice: selectedTier.totalPrice,
    });
  };

  return (
    <section className="min-h-screen bg-slate-50 py-8 text-left">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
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
            Event &amp; brand displays
          </span>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-7">
            <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
              <img
                src={product.images[0]}
                alt="Signage, marketing and standees"
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm">
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Exact quantity pricing
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                'High-impact event displays',
                'Transparent quantity tiers',
                'Custom bulk quotations',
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
                Signage &amp; event branding
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                Signage, Marketing &amp; Standees
              </h1>
              <p className="text-sm leading-6 text-slate-600">
                Make your brand stand out at retail locations, exhibitions, launches, and
                corporate events. Select a listed quantity to see its exact total and
                per-unit price.
              </p>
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
                value={selectedTier ? String(quantity) : 'custom'}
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

              {!selectedTier && (
                <div className="mt-3 space-y-2">
                  <label
                    htmlFor="signage-custom-quantity"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    Enter a quantity for a custom quote
                  </label>
                  <input
                    id="signage-custom-quantity"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={customQuantity}
                    onChange={(event) => handleCustomQuantityChange(event.target.value)}
                    placeholder="Enter quantity"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>
              )}

              {selectedTier ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Total price
                    </span>
                    <strong className="mt-1 block text-xl font-black text-slate-950">
                      {formatPrice(selectedTier.totalPrice)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Price per unit
                    </span>
                    <strong className="mt-1 block text-xl font-black text-slate-950">
                      {formatPrice(selectedTier.pricePerUnit)}
                    </strong>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm font-bold text-orange-800" role="status">
                  Contact us for a custom quotation.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleOrderNow}
                disabled={!selectedTier}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4 w-4" />
                Order Now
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
            <h2 className="text-lg font-extrabold text-slate-950">
              Quantity-based pricing
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Select a row to apply that exact price tier.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Total price</th>
                  <th className="px-4 py-3">Price per unit</th>
                  <th className="px-4 py-3 text-right">Select</th>
                </tr>
              </thead>
              <tbody>
                {SIGNAGE_PRICING_TIERS.map((tier) => {
                  const isSelected = quantity === tier.quantity;
                  return (
                    <tr
                      key={tier.quantity}
                      className={`border-b border-slate-100 last:border-0 ${
                        isSelected ? 'bg-orange-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3 font-bold text-slate-800">
                        {tier.quantity}
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-slate-800">
                        {formatPrice(tier.totalPrice)}
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-slate-600">
                        {formatPrice(tier.pricePerUnit)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(String(tier.quantity))}
                          aria-label={`Select quantity ${tier.quantity}`}
                          aria-pressed={isSelected}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                            isSelected
                              ? 'bg-orange-600 text-white'
                              : 'bg-white text-slate-600 hover:bg-orange-100 hover:text-orange-700'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Select'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
