import { ChangeEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  FileImage,
  FileText,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import {
  MarketingPosterCartConfig,
  MarketingPosterConfig,
  Product,
  CartItem,
} from '../types';

interface MarketingPosterPageProps {
  config: MarketingPosterConfig;
  product: Product;
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
  onBuyNow: (item: CartItem) => void;
}

interface DesignFile {
  name: string;
  type: string;
  size: string;
  dataUrl: string;
}

const WHATSAPP_NUMBER = '919123456789';
const formatPrice = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const addCalendarDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const getNextWorkingDay = (date: Date) => {
  const result = new Date(date);
  do {
    result.setDate(result.getDate() + 1);
  } while (result.getDay() === 0 || result.getDay() === 6);
  return result;
};

const formatDeliveryDate = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
  }).format(date);

const formatFileSize = (size: number) =>
  size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;

export default function MarketingPosterPage({
  config,
  product,
  onBack,
  onAddToCart,
  onBuyNow,
}: MarketingPosterPageProps) {
  const defaultSize = config.sizes.find((size) => size.isDefault) || config.sizes[0];
  const defaultPaper = config.paperOptions.find((paper) => paper.available);
  const [selectedSizeId, setSelectedSizeId] = useState(defaultSize?.id || '');
  const [selectedPaperId, setSelectedPaperId] = useState(defaultPaper?.id || '');
  const [quantityChoice, setQuantityChoice] = useState('1');
  const [customQuantity, setCustomQuantity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [checkedPinCode, setCheckedPinCode] = useState('');
  const [pinError, setPinError] = useState('');
  const [selectedDelivery, setSelectedDelivery] = useState<'fastest' | 'standard'>('standard');
  const [designFile, setDesignFile] = useState<DesignFile | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [showPricingGuide, setShowPricingGuide] = useState(false);

  const selectedSize = config.sizes.find((size) => size.id === selectedSizeId) || defaultSize;
  const selectedPaper =
    config.paperOptions.find((paper) => paper.id === selectedPaperId && paper.available) ||
    defaultPaper;
  const quantity =
    quantityChoice === 'custom' ? Number(customQuantity) || 0 : Number(quantityChoice);
  const activeTier = useMemo(
    () =>
      [...config.quantityTiers]
        .sort((a, b) => b.minQuantity - a.minQuantity)
        .find((tier) => quantity >= tier.minQuantity),
    [config.quantityTiers, quantity]
  );
  const unitPrice =
    (activeTier?.pricePerUnit ?? config.basePrice) +
    (selectedSize?.priceAdjustment ?? 0) +
    (selectedPaper?.priceAdjustment ?? 0);
  const productSubtotal = unitPrice * quantity;

  const cityForPin = checkedPinCode && config.delivery.sameDayEnabled
    ? config.delivery.sameDayCities.find((city) => city.pinCodes.includes(checkedPinCode))
    : undefined;
  const fastestAvailable =
    checkedPinCode.length === 6 &&
    (config.delivery.fastestEligiblePinCodes.includes(checkedPinCode) || Boolean(cityForPin));
  const beforeSameDayCutoff = (() => {
    const now = new Date();
    return (
      now.getHours() < config.delivery.cutoffHour ||
      (now.getHours() === config.delivery.cutoffHour &&
        now.getMinutes() < config.delivery.cutoffMinute)
    );
  })();
  const fastestDate = (() => {
    const now = new Date();
    if (config.delivery.sameDayEnabled && cityForPin) {
      return beforeSameDayCutoff ? now : getNextWorkingDay(now);
    }
    return addCalendarDays(now, config.delivery.fastestDeliveryDays);
  })();
  const standardDate = addCalendarDays(new Date(), config.delivery.standardDeliveryDays);
  const deliveryCharge =
    selectedDelivery === 'fastest'
      ? config.delivery.fastestCharge
      : config.delivery.standardCharge;
  const totalPrice = productSubtotal + deliveryCharge;
  const canOrder =
    Number.isInteger(quantity) &&
    quantity > 0 &&
    Number.isFinite(unitPrice) &&
    unitPrice >= 0 &&
    Boolean(selectedSize && selectedPaper);

  const getCartItem = (): CartItem | null => {
    if (!canOrder || !selectedSize || !selectedPaper) return null;
    const deliveryDate = selectedDelivery === 'fastest' ? fastestDate : standardDate;
    const codEligible =
      selectedDelivery === 'standard' && config.delivery.codEnabled;
    const posterConfig: MarketingPosterCartConfig = {
      sizeName: selectedSize.name,
      sizeDimensions: selectedSize.dimensions,
      sizePriceAdjustment: selectedSize.priceAdjustment,
      paperFinish: selectedPaper.name,
      paperPriceAdjustment: selectedPaper.priceAdjustment,
      deliveryType: selectedDelivery,
      deliveryLabel:
        selectedDelivery === 'fastest' && cityForPin && config.delivery.sameDayEnabled
          ? beforeSameDayCutoff
            ? 'Same Day Delivery'
            : 'Next Working Day Delivery'
          : selectedDelivery === 'fastest'
            ? 'Fastest Delivery'
            : 'Standard Delivery',
      deliveryCharge,
      estimatedDeliveryDate: formatDeliveryDate(deliveryDate),
      pinCode: checkedPinCode || undefined,
      codEligible,
      productSubtotal,
      designFileName: designFile?.name,
      designFileType: designFile?.type,
      designFileSize: designFile?.size,
      designFileDataUrl: designFile?.dataUrl,
    };

    return {
      product,
      quantity,
      selectedColor: selectedPaper.name,
      unitPrice,
      totalPrice: productSubtotal,
      isTaxInclusive: true,
      marketingPosterConfig: posterConfig,
    };
  };

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setUploadError('');
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png'];
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(extension)) {
      setUploadError('Choose a print-ready PDF, JPG or PNG file.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setUploadError('The selected artwork could not be read. Please try the upload again.');
    };
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setUploadError('The selected artwork could not be read. Please try the upload again.');
        return;
      }
      setDesignFile({
        name: file.name,
        type: file.type || `image/${extension.slice(1)}`,
        size: formatFileSize(file.size),
        dataUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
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

  const handleOrder = (orderNow: boolean) => {
    const item = getCartItem();
    if (!item) return;
    (orderNow ? onBuyNow : onAddToCart)(item);
  };

  const pricingGuideHref =
    config.quantityTiers.length > 0
      ? [...config.quantityTiers].sort((a, b) => a.minQuantity - b.minQuantity)
      : [];
  const sameDayCities = config.delivery.sameDayCities.map((city) => city.name).join(', ');
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello, I would like a custom quotation for ${config.name}. Please contact me about quantity, size and paper options.`
  )}`;

  return (
    <section className="min-h-screen bg-slate-50 pb-28 pt-6 text-left sm:pb-10">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </button>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:sticky lg:top-6 lg:col-span-6">
            <div className="flex min-h-[360px] max-h-[720px] items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:min-h-[560px] sm:p-8">
              <img
                src={config.images[0]}
                alt="Custom Marketing Posters"
                className="max-h-[660px] w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                'Eight selectable poster sizes',
                'Print-ready artwork upload',
                'PIN-based delivery estimates',
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 text-xs font-semibold text-slate-700"
                >
                  <PackageCheck className="h-4 w-4 shrink-0 text-blue-600" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-6">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                Signage, Marketing / Posters
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                {config.name}
              </h1>
              <p className="text-base font-semibold text-slate-600">{config.tagline}</p>
              <div className="flex flex-wrap items-end justify-between gap-2 pt-2">
                <div>
                  <span className="block text-xs font-semibold text-slate-500">Price per unit</span>
                  <strong className="text-3xl font-black text-slate-950">
                    {formatPrice(unitPrice)}
                  </strong>
                  <span className="ml-1 text-xs text-slate-500">incl. applicable taxes</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPricingGuide(true)}
                  className="text-sm font-bold text-blue-700 underline decoration-blue-200 underline-offset-4 hover:text-blue-900"
                >
                  Show Pricing Guide
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="poster-quantity" className="text-sm font-bold text-slate-800">
                  Quantity
                </label>
                <span className="text-xs text-slate-500">Bulk prices apply only if configured</span>
              </div>
              <select
                id="poster-quantity"
                value={quantityChoice}
                onChange={(event) => {
                  setQuantityChoice(event.target.value);
                  if (event.target.value !== 'custom') setCustomQuantity('');
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {[1, 2, 3, 4, 5, 10, 25, 50, 100].map((option) => (
                  <option value={option} key={option}>
                    {option} {option === 1 ? 'poster' : 'posters'}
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
                  aria-label="Custom poster quantity"
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              )}
              {activeTier && (
                <p className="text-xs font-semibold text-emerald-700">
                  Configured bulk rate: {formatPrice(activeTier.pricePerUnit)} per unit
                </p>
              )}
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-bold text-slate-800">Choose poster size</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {config.sizes.map((size) => {
                  const selected = size.id === selectedSize?.id;
                  return (
                    <button
                      type="button"
                      key={size.id}
                      aria-pressed={selected}
                      onClick={() => setSelectedSizeId(size.id)}
                      className={`min-h-[82px] rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? 'border-blue-500 bg-blue-50 text-blue-900 ring-1 ring-blue-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      <span className="block text-sm font-bold">{size.name}</span>
                      <span className="mt-1 block text-[10px] leading-4 text-slate-500">
                        {size.name === size.dimensions ? size.dimensions : size.dimensions}
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold text-blue-700">
                        {size.priceAdjustment === 0
                          ? 'Base price'
                          : `${size.priceAdjustment > 0 ? '+' : '−'}${formatPrice(Math.abs(size.priceAdjustment))}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="text-sm font-bold text-slate-800">Paper finish</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {config.paperOptions.map((paper) => {
                  const selected = paper.id === selectedPaper?.id;
                  return (
                    <button
                      type="button"
                      key={paper.id}
                      disabled={!paper.available}
                      aria-pressed={selected}
                      onClick={() => setSelectedPaperId(paper.id)}
                      className={`relative min-h-[76px] rounded-xl border p-3 text-left transition-colors ${
                        paper.available
                          ? selected
                            ? 'border-blue-500 bg-blue-50 text-blue-900 ring-1 ring-blue-200'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                          : 'cursor-not-allowed border-dashed border-slate-300 bg-slate-50 text-slate-400'
                      }`}
                    >
                      <span className="block pr-8 text-sm font-bold">{paper.name}</span>
                      {paper.available ? (
                        <span className="mt-1 block text-[10px] text-slate-500">
                          {paper.priceAdjustment === 0
                            ? 'Available'
                            : `${paper.priceAdjustment > 0 ? '+' : '−'}${formatPrice(Math.abs(paper.priceAdjustment))}`}
                        </span>
                      ) : (
                        <span className="mt-1 block text-[10px] font-semibold text-slate-400">
                          Currently unavailable
                        </span>
                      )}
                      {paper.isNew && (
                        <span className="absolute right-2 top-2 rounded-full bg-blue-600 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-white">
                          New
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-blue-700" />
                <h2 className="text-sm font-bold text-slate-900">Delivery information</h2>
              </div>
              <p className="text-xs leading-5 text-slate-600">
                {config.delivery.sameDayEnabled
                  ? `Same-day delivery is available on select PIN codes in ${sameDayCities}. Orders before ${String(config.delivery.cutoffHour).padStart(2, '0')}:${String(config.delivery.cutoffMinute).padStart(2, '0')} may qualify; later orders are estimated for the next working day.`
                  : 'Same-day delivery is not currently available.'}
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
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                <p className="text-xs font-semibold text-emerald-700" role="status">
                  {fastestAvailable
                    ? `Delivery options available for PIN ${checkedPinCode}.`
                    : `Standard delivery is available for PIN ${checkedPinCode}. Fastest delivery is not configured for this PIN.`}
                </p>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!fastestAvailable}
                  onClick={() => setSelectedDelivery('fastest')}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selectedDelivery === 'fastest'
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                      : 'border-slate-200 bg-white'
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                    Fastest Delivery
                    {selectedDelivery === 'fastest' && <Check className="h-4 w-4 text-blue-700" />}
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                    <CalendarDays className="h-3 w-3" />
                    {formatDeliveryDate(fastestDate)} · {formatPrice(config.delivery.fastestCharge)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDelivery('standard')}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selectedDelivery === 'standard'
                      ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900">
                    Standard Delivery
                    {selectedDelivery === 'standard' && <Check className="h-4 w-4 text-blue-700" />}
                  </span>
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                    <CalendarDays className="h-3 w-3" />
                    {formatDeliveryDate(standardDate)} ·{' '}
                    {config.delivery.standardCharge === 0
                      ? 'FREE'
                      : formatPrice(config.delivery.standardCharge)}
                  </span>
                  <span className="mt-1 block text-[10px] font-semibold text-emerald-700">
                    {config.delivery.codEnabled ? 'Cash on Delivery available' : 'Prepaid order'}
                  </span>
                </button>
              </div>
              {selectedDelivery === 'fastest' && (
                <p className="flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                  <Clock3 className="h-3.5 w-3.5" />
                  Cash on Delivery is unavailable with Fastest Delivery.
                </p>
              )}
            </div>

            <div className="space-y-2 rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
              <label
                htmlFor="poster-artwork"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-bold text-blue-800 transition-colors hover:bg-blue-50"
              >
                <Upload className="h-4 w-4" />
                {designFile ? 'Replace Your Design' : 'Upload Your Design'}
                <input
                  id="poster-artwork"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={handleUpload}
                  className="sr-only"
                />
              </label>
              <p className="text-center text-[11px] text-slate-500">
                Print-ready PDF, JPG or PNG. Artwork is kept in its original file format.
              </p>
              {uploadError && <p className="text-center text-xs font-semibold text-red-600">{uploadError}</p>}
              {designFile && (
                <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs text-slate-700">
                  {designFile.type === 'application/pdf' ? (
                    <FileText className="h-4 w-4 shrink-0 text-blue-700" />
                  ) : (
                    <FileImage className="h-4 w-4 shrink-0 text-blue-700" />
                  )}
                  <span className="min-w-0 flex-1 truncate font-semibold">
                    {designFile.name} · {designFile.size}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove uploaded design"
                    onClick={() => setDesignFile(null)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4">
              <div className="flex justify-between text-sm text-slate-600">
                <span>{formatPrice(unitPrice)} × {quantity || 0} posters</span>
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

            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={!canOrder}
                onClick={() => handleOrder(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-600 bg-white px-4 py-3.5 text-sm font-bold text-blue-800 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={!canOrder}
                onClick={() => handleOrder(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Order Now
              </button>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </a>
          </div>
        </div>

        <section className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:grid-cols-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-950">Product description</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">{config.description}</p>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-950">Specifications</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Available sizes</dt>
                <dd className="mt-1 font-semibold text-slate-800">{config.sizes.length} options</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Available finishes</dt>
                <dd className="mt-1 font-semibold text-slate-800">
                  {config.paperOptions.filter((option) => option.available).map((option) => option.name).join(', ') || 'Contact for options'}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Artwork formats</dt>
                <dd className="mt-1 font-semibold text-slate-800">PDF, JPG, PNG</dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Tax status</dt>
                <dd className="mt-1 font-semibold text-slate-800">Included in displayed price</dd>
              </div>
            </dl>
          </div>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-semibold text-slate-500">Total order price</span>
            <strong className="block truncate text-lg font-black text-slate-950">{formatPrice(totalPrice)}</strong>
          </div>
          <button
            type="button"
            disabled={!canOrder}
            onClick={() => handleOrder(false)}
            className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            Add to Cart
          </button>
        </div>
      </div>

      {showPricingGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowPricingGuide(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="poster-pricing-guide-title"
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="poster-pricing-guide-title" className="text-xl font-black text-slate-950">
                  Poster pricing guide
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Base rate is {formatPrice(config.basePrice)} per unit, inclusive of applicable taxes. Size and paper adjustments apply.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close pricing guide"
                onClick={() => setShowPricingGuide(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {pricingGuideHref.length > 0 ? (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[360px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                      <th className="py-2 pr-3">Minimum quantity</th>
                      <th className="py-2 pr-3">Price per unit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricingGuideHref.map((tier) => (
                      <tr
                        key={tier.minQuantity}
                        className={`border-b border-slate-100 ${
                          activeTier?.minQuantity === tier.minQuantity ? 'bg-blue-50 font-bold' : ''
                        }`}
                      >
                        <td className="py-3 pr-3">{tier.minQuantity} posters</td>
                        <td className="py-3 pr-3">{formatPrice(tier.pricePerUnit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                No bulk pricing tiers are configured. The base unit price remains {formatPrice(config.basePrice)} before size and paper adjustments. Contact us for a custom quotation for bulk orders.
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
