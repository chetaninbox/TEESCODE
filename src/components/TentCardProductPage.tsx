import { useState } from 'react';
import { ArrowLeft, Check, Maximize2, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { Product, CartItem, TentCardConfig } from '../types';
import { handleProductImageError } from '../utils/productImage';

interface TentCardProductPageProps {
  config: TentCardConfig;
  product: Product;
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
  onBuyNow: (item: CartItem) => void;
}

const WHATSAPP_NUMBER = '919123456789';
const formatPrice = (amount: number) =>
  `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;

export default function TentCardProductPage({
  config,
  product,
  onBack,
  onAddToCart,
  onBuyNow,
}: TentCardProductPageProps) {
  const defaultTier =
    config.quantityTiers.find((tier) => tier.quantity === 25) ?? config.quantityTiers[0];
  const [selectedQuantity, setSelectedQuantity] = useState(defaultTier?.quantity ?? 25);
  const [selectedFinish, setSelectedFinish] = useState(config.finishes[0] ?? 'Glossy');
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const selectedTier =
    config.quantityTiers.find((tier) => tier.quantity === selectedQuantity) ??
    config.quantityTiers[0];
  const currentImage = config.images[selectedImage] ?? config.images[0];
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent([
    `Hello, I would like to enquire about ${config.name}.`,
    `Quantity: ${selectedTier?.quantity ?? 'Not available'}`,
    `Total price: ${formatPrice(selectedTier?.totalPrice ?? 0)}`,
    `Price per unit: ${formatPrice(selectedTier?.pricePerUnit ?? 0)}`,
    `Finish: ${selectedFinish}`,
  ].join('\n'))}`;

  const createCartItem = (): CartItem | null => {
    if (!selectedTier || !selectedFinish) return null;
    return {
      product,
      quantity: selectedTier.quantity,
      selectedColor: selectedFinish,
      selectedSize: config.printedSidesSize,
      unitPrice: selectedTier.pricePerUnit,
      totalPrice: selectedTier.totalPrice,
      isTaxInclusive: true,
      tentCardConfig: {
        finish: selectedFinish,
        exactTierTotal: selectedTier.totalPrice,
        pricePerUnit: selectedTier.pricePerUnit,
      },
    };
  };

  const handleAddToCart = () => {
    const item = createCartItem();
    if (item) onAddToCart(item);
  };

  const handleBuyNow = () => {
    const item = createCartItem();
    if (item) onBuyNow(item);
  };

  return (
    <section className="min-h-screen bg-slate-50 py-8 text-left">
      <div className="mx-auto max-w-7xl space-y-8 px-4 pb-10 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-orange-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </button>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {config.images.length > 0 && (
            <div className="space-y-4 lg:col-span-7">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Zoom tent card product image"
                className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8"
              >
                {currentImage && (
                  <img
                    src={currentImage}
                    alt={`${config.name} product view ${selectedImage + 1}`}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    referrerPolicy="no-referrer"
                    onError={handleProductImageError}
                  />
                )}
                <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-sm">
                  <Maximize2 className="h-3.5 w-3.5" />
                  View larger
                </span>
              </button>

              {config.images.length > 1 && (
                <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                  {config.images.map((image, index) => (
                    <button
                      type="button"
                      key={`${image}-${index}`}
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View tent card image ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      className={`flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border bg-white p-2 transition-colors ${
                        selectedImage === index
                          ? 'border-blue-500 ring-2 ring-blue-100'
                          : 'border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${config.name} thumbnail ${index + 1}`}
                        className="h-full w-full object-contain"
                        referrerPolicy="no-referrer"
                        onError={handleProductImageError}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div
            className={`space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 ${
              config.images.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
            }`}
          >
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
                Signage &amp; Marketing
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                {config.name}
              </h1>
              <p className="text-base font-semibold text-slate-600">{config.tagline}</p>
              <p className="text-sm leading-6 text-slate-600">{config.description}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="block text-slate-500">Selected quantity</span>
                  <strong className="mt-1 block text-sm text-slate-900">
                    {selectedTier?.quantity.toLocaleString('en-IN') ?? '—'} units
                  </strong>
                </div>
                <div className="text-right">
                  <span className="block text-slate-500">Price per unit</span>
                  <strong className="mt-1 block text-sm text-slate-900">
                    {formatPrice(selectedTier?.pricePerUnit ?? 0)}
                  </strong>
                </div>
              </div>
              <div className="mt-4 flex items-end justify-between border-t border-slate-200 pt-3">
                <span className="text-sm font-bold text-slate-700">Total price</span>
                <strong className="text-2xl font-black text-slate-950">
                  {formatPrice(selectedTier?.totalPrice ?? 0)}
                </strong>
              </div>
              <p className="mt-1 text-right text-[10px] text-slate-500">
                MRP inclusive of all applicable taxes
              </p>
            </div>

            <fieldset>
              <legend className="mb-3 text-sm font-bold text-slate-900">Select quantity</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {config.quantityTiers.map((tier) => (
                  <button
                    type="button"
                    key={tier.quantity}
                    aria-pressed={selectedQuantity === tier.quantity}
                    onClick={() => setSelectedQuantity(tier.quantity)}
                    className={`relative rounded-xl border p-3 text-left transition-colors ${
                      selectedQuantity === tier.quantity
                        ? 'border-blue-500 bg-blue-50 text-blue-950 ring-1 ring-blue-200'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300'
                    }`}
                  >
                    {tier.quantity === 50 && (
                      <span className="absolute -top-2 right-2 rounded-full bg-orange-600 px-2 py-0.5 text-[8px] font-black tracking-wide text-white">
                        RECOMMENDED
                      </span>
                    )}
                    <span className="block text-sm font-bold">
                      {tier.quantity.toLocaleString('en-IN')} units
                    </span>
                    <span className="mt-1 block text-xs font-semibold">
                      {formatPrice(tier.totalPrice)}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-500">
                      {formatPrice(tier.pricePerUnit)} / unit
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-bold text-slate-900">Choose finish</legend>
              <div className="grid grid-cols-2 gap-3">
                {config.finishes.map((finish) => (
                  <button
                    type="button"
                    key={finish}
                    aria-pressed={selectedFinish === finish}
                    onClick={() => setSelectedFinish(finish)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                      selectedFinish === finish
                        ? 'border-blue-500 bg-blue-50 text-blue-950 ring-1 ring-blue-200'
                        : 'border-slate-200 text-slate-700 hover:border-blue-300'
                    }`}
                  >
                    {finish}
                    {selectedFinish === finish && <Check className="h-4 w-4 text-blue-700" />}
                  </button>
                ))}
              </div>
            </fieldset>

            <p className="text-xs text-slate-500">
              Finish: <strong className="text-slate-800">{selectedFinish}</strong>
              {' · '}Cash on Delivery available
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!selectedTier || !selectedFinish}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4 w-4" />
                ADD TO CART
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!selectedTier || !selectedFinish}
                className="rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                BUY NOW
              </button>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              WHATSAPP ENQUIRY
            </a>
          </div>
        </div>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-extrabold text-slate-950">Product Specifications</h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              {[
                ['Printed sides measure', config.printedSidesSize],
                ['Printing', config.printing],
                ['Card stock', config.cardStock],
                ['Available finishes', config.finishes.join(' and ')],
                ['Payment', 'Cash on Delivery available'],
                ['Taxes', 'All displayed prices are MRP, inclusive of all taxes'],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
                  <dt className="font-semibold text-slate-500">{label}</dt>
                  <dd className="font-semibold text-slate-900 sm:text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-extrabold text-slate-950">
              Volume Pricing That Scales With Your Business
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Whether you are ordering a small batch for a local promotion or stocking up for a nationwide
              campaign, our tiered pricing lets you save more as you scale.
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>
                <strong className="text-slate-900">Low Minimums:</strong> Start with just 25 units for
                {' '}{formatPrice(370)} ({formatPrice(14.8)} each)—ideal for small runs and test batches.
              </li>
              <li>
                <strong className="text-slate-900">Best Starter Value:</strong> Upgrade to our recommended
                50-unit pack at {formatPrice(630)} to get a rate of {formatPrice(12.6)} per unit.
              </li>
              <li>
                <strong className="text-slate-900">Maximum Bulk Savings:</strong> Order 500+ units at rates
                starting from {formatPrice(8.42)} per unit, with quantities available up to 10,000 units.
              </li>
            </ul>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4">
            <h2 className="text-lg font-extrabold text-slate-950">Tent Cards Pricing Guide</h2>
            <p className="mt-1 text-xs text-slate-500">
              Exact tier totals and per-unit rates. Prices include all applicable taxes.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Total price</th>
                  <th className="px-4 py-3">Price per unit</th>
                </tr>
              </thead>
              <tbody>
                {config.quantityTiers.map((tier) => (
                  <tr
                    key={tier.quantity}
                    className={`border-b border-slate-100 last:border-0 ${
                      selectedQuantity === tier.quantity ? 'bg-orange-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-3 font-bold text-slate-800">
                      {tier.quantity.toLocaleString('en-IN')} units
                      {tier.quantity === 50 && (
                        <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-[9px] font-black text-orange-700">
                          RECOMMENDED
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-slate-800">
                      {formatPrice(tier.totalPrice)}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums text-slate-600">
                      {formatPrice(tier.pricePerUnit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {zoomOpen && currentImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tent card image zoom"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            aria-label="Close zoomed image"
            onClick={() => setZoomOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={currentImage}
            alt={`${config.name} enlarged view`}
            className="max-h-full max-w-full object-contain"
            referrerPolicy="no-referrer"
            onError={handleProductImageError}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
