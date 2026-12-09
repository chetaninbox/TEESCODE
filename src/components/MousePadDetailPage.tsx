import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  Upload,
  FileText,
  Trash2,
  ShoppingCart,
  Zap,
  Check,
  CheckCircle2,
  ShieldCheck,
  Layers,
  ZoomIn,
  ZoomOut,
  X,
  Truck,
  MapPin,
  Clock,
  Banknote,
  Calendar,
  Sparkles,
  Ruler,
  Palette,
  Info,
  Minus,
  Plus,
  Send,
} from 'lucide-react';
import { CartItem, MousePadConfig } from '../types';
import {
  MOUSE_PAD_IMAGE_URL,
  evaluateMousePadPinCode,
  isBeforeMousePadCutoff,
} from '../mousePadData';
import { OrangeStarRating } from './VisitingCardsPage';
import { applySEOToDocument } from '../utils/seoUtils';

interface MousePadDetailPageProps {
  config: MousePadConfig;
  isWishlisted: boolean;
  onBack: () => void;
  onNavigateHome: () => void;
  onToggleWishlist: () => void;
  onRequestBulkQuote: () => void;
  onAddToCart: (params: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    mousePadConfig: NonNullable<CartItem['mousePadConfig']>;
    openCheckoutNow: boolean;
  }) => void;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.svg', '.ai', '.eps'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
const QUICK_QUANTITIES = [1, 5, 10, 25, 50, 100, 200];

interface UploadedFileInfo {
  name: string;
  type: string;
  sizeLabel: string;
  dataUrl: string;
  isImage: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const MousePadDetailPage: React.FC<MousePadDetailPageProps> = ({
  config,
  isWishlisted,
  onBack,
  onNavigateHome,
  onToggleWishlist,
  onRequestBulkQuote,
  onAddToCart,
}) => {
  const enabledThicknesses = useMemo(
    () => config.thicknessOptions.filter((t) => t.enabled),
    [config.thicknessOptions]
  );

  const defaultThickness =
    enabledThicknesses.find((t) => t.isDefault) || enabledThicknesses[0];

  // Image gallery & zoom
  const galleryImages = config.images.length > 0 ? config.images : [MOUSE_PAD_IMAGE_URL];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);

  // Configuration state
  const [selectedThicknessId, setSelectedThicknessId] = useState<string>(
    defaultThickness?.id || 'mp-standard'
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [selectedThemeColor, setSelectedThemeColor] = useState<string>(
    config.themeColors[0]?.name || 'Classic Crisp White'
  );
  const [customMessage, setCustomMessage] = useState('');

  // Delivery & Mumbai Same Day PIN code checker
  const [pinInput, setPinInput] = useState('');
  const [checkedPinResult, setCheckedPinResult] = useState<ReturnType<
    typeof evaluateMousePadPinCode
  > | null>(null);
  const [deliveryPreference, setDeliveryPreference] = useState<'express' | 'standard'>('standard');

  // Artwork upload / Custom design
  const fileInputRef = useRef<HTMLInputElement>(null);
  const detailsSectionRef = useRef<HTMLDivElement>(null);
  const [uploadedFile, setUploadedFile] = useState<UploadedFileInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [requestCustomDesign, setRequestCustomDesign] = useState(false);
  const [designBrief, setDesignBrief] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeThickness =
    enabledThicknesses.find((t) => t.id === selectedThicknessId) ||
    defaultThickness || {
      id: 'mp-standard',
      name: 'Standard Mousepad',
      thicknessLabel: '0.3 cm',
      addonPrice: 0,
      enabled: true,
    };

  const activeThemeObj =
    config.themeColors.find((c) => c.name === selectedThemeColor) ||
    config.themeColors[0] || { name: 'Classic Crisp White', hex: '#FFFFFF' };

  const unitMrp = config.basePrice + activeThickness.addonPrice;
  const exactTotal = unitMrp * quantity;

  const beforeCutoffNow = useMemo(
    () => isBeforeMousePadCutoff(config.delivery.cutoffHour, config.delivery.cutoffMinute),
    [config.delivery.cutoffHour, config.delivery.cutoffMinute]
  );

  const resolvedDeliverySpeed:
    | 'Same Day Delivery'
    | 'Next Working Day Delivery'
    | 'Standard Delivery' = useMemo(() => {
    if (deliveryPreference === 'express' && checkedPinResult?.sameDayEligible) {
      return checkedPinResult.beforeCutoff ? 'Same Day Delivery' : 'Next Working Day Delivery';
    }
    return 'Standard Delivery';
  }, [deliveryPreference, checkedPinResult]);

  const isCodEligible =
    config.delivery.codEnabled && resolvedDeliverySpeed === 'Standard Delivery';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applySEOToDocument({
      title: config.seo?.metaTitle || `${config.name} | teescode.store`,
      description: config.seo?.metaDescription || config.tagline,
      canonicalUrl:
        config.seo?.canonicalUrl || 'https://teescode.store/#/stationery/custom-mouse-pad',
      ogTitle: config.seo?.ogTitle || config.name,
      ogDescription: config.seo?.ogDescription || config.tagline,
      ogImage: config.seo?.ogImage || MOUSE_PAD_IMAGE_URL,
      schemaMarkup: JSON.stringify(
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: config.name,
          image: galleryImages,
          description: config.tagline,
          brand: { '@type': 'Brand', name: 'teescode.store' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'INR',
            price: config.basePrice,
            availability: 'https://schema.org/InStock',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: config.rating,
            reviewCount: config.reviewsCount,
          },
        },
        null,
        2
      ),
    });
  }, [config, galleryImages]);

  const handleCheckPinCode = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const res = evaluateMousePadPinCode(pinInput, config);
    setCheckedPinResult(res);
    if (res.sameDayEligible) {
      setDeliveryPreference('express');
    } else {
      setDeliveryPreference('standard');
    }
  };

  const handleQuantityChange = (nextQty: number) => {
    if (Number.isNaN(nextQty)) return;
    const clamped = Math.max(1, Math.min(config.maxDirectOrderQty, Math.floor(nextQty)));
    setQuantity(clamped);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setUploadError('Unsupported file format. Upload JPG, PNG, PDF, SVG, AI, or EPS artwork.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File exceeds 25 MB limit. Please upload a compressed print-ready file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedFile({
        name: file.name,
        type: file.type || 'application/octet-stream',
        sizeLabel: formatBytes(file.size),
        dataUrl: typeof reader.result === 'string' ? reader.result : '',
        isImage: file.type.startsWith('image/'),
      });
      setRequestCustomDesign(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAction = (openCheckoutNow: boolean) => {
    onAddToCart({
      quantity,
      unitPrice: unitMrp,
      totalPrice: exactTotal,
      mousePadConfig: {
        thicknessName: activeThickness.name,
        thicknessSpec: activeThickness.thicknessLabel,
        thicknessAddon: activeThickness.addonPrice,
        sizeLabel: config.sizeLabel,
        deliverySpeed: resolvedDeliverySpeed,
        pinCode: checkedPinResult?.validFormat ? pinInput.trim() : undefined,
        codEligible: isCodEligible,
        unitMrp,
        exactTotal,
        templateName: selectedTemplate || undefined,
        themeColor: selectedThemeColor,
        customMessage: customMessage.trim() || undefined,
        designFileName: uploadedFile?.name,
        designFileType: uploadedFile?.type,
        designFileSize: uploadedFile?.sizeLabel,
        designFileUrl: uploadedFile?.dataUrl,
        requestCustomDesign,
        designBrief: designBrief.trim() || undefined,
      },
      openCheckoutNow,
    });

    if (!openCheckoutNow) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2400);
    }
  };

  const currentImage = galleryImages[activeImageIdx] || MOUSE_PAD_IMAGE_URL;
  const isDarkTheme = ['#0F172A', '#1E3A8A', '#065F46', '#EA580C'].includes(
    activeThemeObj.hex.toUpperCase()
  );

  return (
    <div className="bg-white min-h-screen text-left">
      {/* Breadcrumb Bar */}
      <div className="border-b border-slate-100 bg-slate-50/70">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-orange-600 transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button
              type="button"
              onClick={onBack}
              className="hover:text-orange-600 transition-colors cursor-pointer"
            >
              Stationery, Letterheads &amp; Notebooks
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-900">{config.name}</span>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-600 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Stationery</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Product Area */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT COLUMN: Gallery, Highlights & Live Desk Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            {/* Main Image Frame with Hover Zoom */}
            <div
              className="relative bg-slate-50 border border-slate-200/80 rounded-2xl overflow-hidden aspect-[4/3] group cursor-zoom-in"
              onMouseEnter={() => setHoverZoom(true)}
              onMouseLeave={() => setHoverZoom(false)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setZoomOrigin({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              onClick={() => {
                setLightboxScale(1);
                setLightboxOpen(true);
              }}
            >
              <img
                src={currentImage}
                alt={config.name}
                referrerPolicy="no-referrer"
                style={
                  hoverZoom
                    ? {
                        transform: 'scale(1.55)',
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : undefined
                }
                className="w-full h-full object-contain p-4 transition-transform duration-200 ease-out"
              />

              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/90 text-white text-[10px] font-bold uppercase tracking-wider">
                Dye-Sublimation · Rounded Corners
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist();
                }}
                aria-label="Toggle wishlist"
                className={`absolute top-3 right-3 p-2 rounded-full border shadow-xs transition-all cursor-pointer ${
                  isWishlisted
                    ? 'bg-rose-500 border-rose-500 text-white'
                    : 'bg-white/95 border-slate-200 text-slate-600 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/90 border border-slate-200 text-[11px] font-semibold text-slate-700 flex items-center gap-1 shadow-2xs">
                <ZoomIn className="w-3.5 h-3.5 text-orange-600" />
                <span>Click to zoom</span>
              </div>
            </div>

            {/* Thumbnail Strip */}
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-slate-50 shrink-0 cursor-pointer transition-all ${
                      activeImageIdx === idx
                        ? 'border-orange-600 ring-2 ring-orange-500/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${config.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Quick Spec Pills */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Dimensions
                </span>
                <span className="font-bold text-slate-900 mt-0.5 block">{config.sizeLabel}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Thickness Options
                </span>
                <span className="font-bold text-slate-900 mt-0.5 block">
                  0.3 cm / 0.6 cm
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Print Technology
                </span>
                <span className="font-bold text-slate-900 mt-0.5 block">
                  Full-Colour Dye-Sublimation
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Calendar Templates
                </span>
                <span className="font-bold text-emerald-700 mt-0.5 block">
                  2026 Templates Ready
                </span>
              </div>
            </div>

            {/* Live Personalised Mouse Pad Preview (when user types message, picks template/color or uploads image) */}
            {(uploadedFile?.isImage || customMessage.trim() || selectedTemplate) && (
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                    <span>Live Mouse Pad Preview ({config.sizeLabel})</span>
                  </span>
                  <span className="text-slate-500 font-medium">
                    {activeThickness.thicknessLabel} · Rounded Corners
                  </span>
                </div>
                <div
                  className="relative w-full aspect-[235/195] rounded-2xl border-2 border-slate-300 shadow-md overflow-hidden flex flex-col items-center justify-center p-5 text-center transition-all"
                  style={{ backgroundColor: activeThemeObj.hex }}
                >
                  {uploadedFile?.isImage && uploadedFile.dataUrl && (
                    <img
                      src={uploadedFile.dataUrl}
                      alt="Uploaded mouse pad preview"
                      className="max-h-[58%] max-w-[78%] object-contain rounded-lg mb-2 drop-shadow-xs"
                    />
                  )}
                  {selectedTemplate && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold mb-1.5 ${
                        isDarkTheme
                          ? 'bg-white/15 text-white'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      <Calendar className="w-3 h-3" />
                      <span>{selectedTemplate}</span>
                    </span>
                  )}
                  {customMessage.trim() && (
                    <p
                      className={`text-sm font-extrabold tracking-tight max-w-[85%] break-words ${
                        isDarkTheme ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {customMessage}
                    </p>
                  )}
                  {selectedTemplate.includes('2026') && (
                    <div
                      className={`mt-2 grid grid-cols-6 gap-1 text-[8px] font-mono opacity-80 ${
                        isDarkTheme ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(
                        (m) => (
                          <span
                            key={m}
                            className={`px-1 py-0.5 rounded ${
                              isDarkTheme ? 'bg-white/10' : 'bg-slate-200/70'
                            }`}
                          >
                            {m}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Key Product Highlights Card */}
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                {config.subHeadline}
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {config.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-orange-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* RIGHT COLUMN: Configurator, Same-Day Mumbai Delivery, Customizer & CTA */}
          <div className="lg:col-span-7 space-y-6">
            {/* Title, Rating & Tagline */}
            <div className="space-y-2.5 border-b border-slate-100 pb-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200/70 text-[11px] font-bold uppercase tracking-wider">
                  Stationery · Custom Gifting
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
                  2026 Calendar Templates Available
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {config.name}
              </h1>

              <p className="text-sm text-slate-600 leading-relaxed">{config.tagline}</p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <OrangeStarRating rating={config.rating} reviewsCount={config.reviewsCount} size="md" />
                <button
                  type="button"
                  onClick={() =>
                    detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="text-xs font-bold text-orange-600 hover:text-orange-700 underline underline-offset-2 cursor-pointer"
                >
                  See Details
                </button>
              </div>
            </div>

            {/* Pricing Banner (Exact ₹300.00 · 1 unit · No setup fee · MRP inclusive of all taxes) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-black text-slate-900 font-mono tabular-nums">
                    {formatInr(exactTotal)}
                  </span>
                  <span className="text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {quantity} {quantity === 1 ? 'unit' : 'units'}
                    {quantity > 1 ? ` (${formatInr(unitMrp)} / unit)` : ''}
                  </span>
                  {config.noSetupFee && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      No setup fee
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Price below is <strong>MRP (inclusive of all taxes)</strong>
              </p>
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 text-xs">
                <span className="text-slate-600">
                  Need more than {config.maxDirectOrderQty}?
                </span>
                <button
                  type="button"
                  onClick={onRequestBulkQuote}
                  className="inline-flex items-center gap-1.5 font-bold text-orange-600 hover:text-orange-700 underline underline-offset-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Get a quote</span>
                </button>
              </div>
            </div>

            {/* Delivery Notice Banner (Mumbai Same Day Delivery + 12 Noon Cutoff + COD Standard Only) */}
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div className="space-y-1 text-slate-700">
                  <p className="font-bold text-slate-900">
                    Same Day Delivery available on select pin codes in Mumbai
                  </p>
                  <p className="leading-relaxed">
                    Order before <strong>12 noon</strong> for same day delivery. Orders placed after
                    12 noon will be delivered the next working day.{' '}
                    <strong>Cash on Delivery available only for Standard delivery speed.</strong>
                  </p>
                </div>
              </div>

              {/* Interactive PIN Code Eligibility Checker */}
              <form onSubmit={handleCheckPinCode} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit PIN code (e.g. 400001 for Mumbai)"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  Check Delivery
                </button>
              </form>

              {checkedPinResult && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-2 ${
                    checkedPinResult.sameDayEligible
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{checkedPinResult.headline}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90">
                    {checkedPinResult.detail}
                  </p>

                  {checkedPinResult.sameDayEligible && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setDeliveryPreference('express')}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          deliveryPreference === 'express'
                            ? 'border-orange-600 bg-orange-50 text-slate-900 ring-1 ring-orange-500/30'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <span className="font-bold block">
                          {beforeCutoffNow ? 'Same Day Delivery' : 'Next Working Day Delivery'}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          Prepaid only (COD unavailable)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryPreference('standard')}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          deliveryPreference === 'standard'
                            ? 'border-orange-600 bg-orange-50 text-slate-900 ring-1 ring-orange-500/30'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <span className="font-bold block">Standard Delivery</span>
                        <span className="text-[10px] text-emerald-700 font-semibold">
                          {config.delivery.codEnabled
                            ? 'Cash on Delivery Eligible'
                            : config.delivery.standardDeliveryEstimate}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Step 1: Select Thickness / Mousepad Type */}
            <div className="space-y-2.5">
              <label className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-orange-600" />
                <span>1. Select Mousepad Thickness *</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {enabledThicknesses.map((opt) => {
                  const isSelected = activeThickness.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedThicknessId(opt.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-500/15'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-slate-900">
                          {opt.name}
                        </span>
                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg ${
                            opt.addonPrice > 0
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {opt.addonPrice > 0 ? `+${formatInr(opt.addonPrice)}` : 'Included'}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-orange-600 block mt-0.5">
                        Thickness: {opt.thicknessLabel} · Size: {config.sizeLabel}
                      </span>
                      {opt.description && (
                        <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                          {opt.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Quantity Selector (1 to 200, Bulk Quote for > 200) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Ruler className="w-4 h-4 text-orange-600" />
                  <span>2. Select Quantity (1 – {config.maxDirectOrderQty} units)</span>
                </label>
                <button
                  type="button"
                  onClick={onRequestBulkQuote}
                  className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
                >
                  Need more than {config.maxDirectOrderQty}? Get a quote →
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="p-2.5 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={config.maxDirectOrderQty}
                    value={quantity}
                    onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || 1)}
                    className="w-16 text-center text-sm font-extrabold text-slate-900 font-mono focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="p-2.5 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUANTITIES.filter((q) => q <= config.maxDirectOrderQty).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuantity(q)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer font-mono ${
                        quantity === q
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 3: Personalise Online (Photo / Logo Upload, 2026 Calendar Templates, Theme Color & Message) */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-orange-600" />
                  <span>3. Personalise Your Mouse Pad</span>
                </h3>
                <span className="text-[11px] font-semibold text-slate-500">
                  Photo · Logo · Message · 2026 Calendar
                </span>
              </div>

              {/* Readymade & 2026 Calendar Templates */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 block">
                  Choose a Readymade / 2026 Calendar Template (Optional)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {config.templateOptions.map((tpl) => {
                    const active = selectedTemplate === tpl;
                    return (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => setSelectedTemplate(active ? '' : tpl)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer ${
                          active
                            ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                        }`}
                      >
                        {tpl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color & Theme Picker */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 block">
                  Background Color &amp; Theme: <strong className="text-slate-900">{selectedThemeColor}</strong>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {config.themeColors.map((col) => {
                    const isSelected = selectedThemeColor === col.name;
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => setSelectedThemeColor(col.name)}
                        title={col.name}
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? 'border-orange-600 ring-2 ring-orange-500/30 scale-110'
                            : 'border-slate-300 hover:scale-105'
                        }`}
                        style={{ backgroundColor: col.hex }}
                      >
                        {isSelected && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              col.hex.toUpperCase() === '#FFFFFF' ||
                              col.hex.toUpperCase() === '#F5EFE6'
                                ? 'text-slate-900'
                                : 'text-white'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personal Name / Message Input */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Add Name, Company Tagline, or Custom Message (Optional)
                </label>
                <input
                  type="text"
                  maxLength={90}
                  placeholder="e.g. TeesCode Studio · Stay Inspired 2026"
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              {/* Upload Photo / Company Logo / Print Artwork */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Upload Photo, Company Logo, or Custom Design
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_EXTENSIONS.join(',')}
                  onChange={handleFileChange}
                  className="hidden"
                />

                {!uploadedFile ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-orange-500 bg-white transition-colors flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer"
                  >
                    <Upload className="w-5 h-5 text-orange-600" />
                    <span className="text-xs font-bold text-slate-800">
                      Click to upload photo, logo, or print-ready file
                    </span>
                    <span className="text-[11px] text-slate-500">
                      JPG, PNG, PDF, SVG, AI, EPS · Max 25 MB · Full-colour dye-sublimation
                    </span>
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {uploadedFile.isImage ? (
                        <img
                          src={uploadedFile.dataUrl}
                          alt={uploadedFile.name}
                          className="w-11 h-11 rounded-lg object-cover border bg-white shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-white border flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5 text-emerald-700" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-emerald-950 truncate">
                          {uploadedFile.name}
                        </p>
                        <p className="text-[11px] text-emerald-700">
                          {uploadedFile.sizeLabel} · Ready for dye-sublimation print
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-white transition-colors cursor-pointer"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {uploadError && (
                  <p className="text-xs font-semibold text-rose-600">{uploadError}</p>
                )}

                <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={requestCustomDesign}
                    onChange={(e) => setRequestCustomDesign(e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-xs font-semibold text-slate-700">
                    Need help designing? Request teescode.store designer assistance
                  </span>
                </label>

                {requestCustomDesign && (
                  <textarea
                    rows={2}
                    placeholder="Share instructions for layout, logo placement, or 2026 calendar styling..."
                    value={designBrief}
                    onChange={(e) => setDesignBrief(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Order Summary & Primary CTAs */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <span className="font-extrabold text-slate-900 block">
                    {activeThickness.name} ({activeThickness.thicknessLabel}) × {quantity}{' '}
                    {quantity === 1 ? 'unit' : 'units'}
                  </span>
                  <span className="text-slate-500 block">
                    {config.sizeLabel} · {resolvedDeliverySpeed} ·{' '}
                    {isCodEligible ? (
                      <strong className="text-emerald-700">COD Available</strong>
                    ) : (
                      <span>Prepaid Only</span>
                    )}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-orange-600 font-mono tabular-nums block">
                    {formatInr(exactTotal)}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    MRP incl. of all taxes · No setup fee
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleAction(false)}
                  className="w-full py-3.5 px-5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  {addedFeedback ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Added to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4 text-orange-400" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleAction(true)}
                  className="w-full py-3.5 px-5 bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Permanent dye-sublimation print
                </span>
                <span className="inline-flex items-center gap-1">
                  <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                  COD on Standard delivery
                </span>
                <span className="inline-flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-orange-600" />
                  No setup fee
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Below-the-fold Detailed Specifications & Editorial Overview */}
        <div
          ref={detailsSectionRef}
          className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Editorial Overview */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-xs font-bold text-orange-600 uppercase tracking-widest block">
                Product Overview
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
                {config.subHeadline}
              </h2>
            </div>

            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              {config.descriptionParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Technical Specifications & Delivery Policy */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Technical Specifications
              </h3>
              <dl className="divide-y divide-slate-200/80 text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Size</dt>
                  <dd className="font-bold text-slate-900 text-right">{config.sizeLabel}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Thickness Options</dt>
                  <dd className="font-bold text-slate-900 text-right">
                    Standard: 0.3 cm · Premium: 0.6 cm
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Printing Technique</dt>
                  <dd className="font-bold text-slate-900 text-right">
                    Full-Colour Dye-Sublimation
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Top Surface</dt>
                  <dd className="font-bold text-slate-900 text-right">
                    Smooth fabric finish, rounded corners
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Bottom Grip</dt>
                  <dd className="font-bold text-slate-900 text-right">
                    Rubber anti-slip bottom
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Templates</dt>
                  <dd className="font-bold text-slate-900 text-right">
                    2026 Calendar &amp; readymade themes
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500 font-medium">Setup Fee</dt>
                  <dd className="font-bold text-emerald-700 text-right">
                    {config.noSetupFee ? 'No setup fee' : 'Standard setup applies'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="p-5 rounded-2xl bg-orange-50/60 border border-orange-200/80 space-y-2 text-xs">
              <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                <Send className="w-4 h-4 text-orange-600" />
                <span>Corporate &amp; Bulk Orders (200+ Units)</span>
              </h4>
              <p className="text-slate-600 leading-relaxed">
                Ordering custom branded mouse pads for employee onboarding kits, client gifting, or
                events above {config.maxDirectOrderQty} units? Request custom enterprise slab pricing
                with GST invoicing.
              </p>
              <button
                type="button"
                onClick={onRequestBulkQuote}
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-colors cursor-pointer"
              >
                <span>Get a Bulk Quote</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-3xl p-4 sm:p-6 overflow-hidden flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">{config.name}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxScale((s) => Math.max(1, s - 0.5))}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxScale((s) => Math.min(2.5, s + 0.5))}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-900 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="w-full max-h-[75vh] overflow-auto flex items-center justify-center bg-slate-50 rounded-2xl p-4">
              <img
                src={currentImage}
                alt={config.name}
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${lightboxScale})`,
                  transformOrigin: 'center center',
                }}
                className="max-h-[70vh] object-contain transition-transform duration-200 cursor-zoom-in"
                onClick={() => setLightboxScale((s) => (s > 1 ? 1 : 2))}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MousePadDetailPage;
