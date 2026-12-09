import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  Upload,
  FileText,
  RefreshCw,
  Trash2,
  Sparkles,
  ShoppingCart,
  Zap,
  Check,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Layers,
  AlertTriangle,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  X,
  MapPin,
  Truck,
  Banknote,
  Info,
  Printer,
  Ruler,
} from 'lucide-react';
import { CartItem, LetterheadConfig } from '../types';
import {
  LETTERHEAD_IMAGE_URL,
  evaluatePinCodeDelivery,
  formatCutoffTime,
  getLetterheadTiersForPaper,
  PinCodeCheckResult,
} from '../letterheadData';
import { OrangeStarRating } from './VisitingCardsPage';
import { applySEOToDocument } from '../utils/seoUtils';

interface LetterheadDetailPageProps {
  config: LetterheadConfig;
  isWishlisted: boolean;
  onBack: () => void;
  onNavigateHome: () => void;
  onToggleWishlist: () => void;
  onAddToCart: (params: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    letterheadConfig: NonNullable<CartItem['letterheadConfig']>;
    openCheckoutNow: boolean;
  }) => void;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.svg', '.ai', '.eps'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

interface UploadedFileInfo {
  name: string;
  type: string;
  sizeLabel: string;
  dataUrl: string;
}

function formatInrExact(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const LetterheadDetailPage: React.FC<LetterheadDetailPageProps> = ({
  config,
  isWishlisted,
  onBack,
  onNavigateHome,
  onToggleWishlist,
  onAddToCart,
}) => {
  const galleryImages = useMemo(
    () => (config.images.length > 0 ? config.images : [LETTERHEAD_IMAGE_URL]),
    [config.images]
  );

  const enabledPapers = useMemo(
    () => config.paperOptions.filter((p) => p.enabled),
    [config.paperOptions]
  );

  // Gallery & Zoom state
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);

  // Paper & Quantity selection (Default: first enabled paper, 10 units)
  const [selectedPaperId, setSelectedPaperId] = useState<string>(
    enabledPapers[0]?.id || config.paperOptions[0]?.id || ''
  );

  const activeTiers = useMemo(
    () => getLetterheadTiersForPaper(config, selectedPaperId),
    [config, selectedPaperId]
  );

  const [selectedTierId, setSelectedTierId] = useState<string>(
    activeTiers[0]?.id || ''
  );

  // Ensure selected paper & tier stay valid if admin modifies options live
  useEffect(() => {
    if (enabledPapers.length > 0 && !enabledPapers.some((p) => p.id === selectedPaperId)) {
      setSelectedPaperId(enabledPapers[0].id);
    }
  }, [enabledPapers, selectedPaperId]);

  useEffect(() => {
    if (activeTiers.length > 0 && !activeTiers.some((t) => t.id === selectedTierId)) {
      setSelectedTierId(activeTiers[0].id);
    }
  }, [activeTiers, selectedTierId]);

  const selectedPaper =
    enabledPapers.find((p) => p.id === selectedPaperId) ||
    enabledPapers[0] ||
    config.paperOptions[0];

  const selectedTier =
    activeTiers.find((t) => t.id === selectedTierId) || activeTiers[0];

  // Delivery PIN Code Checker & Delivery Speed
  const [pinInput, setPinInput] = useState('');
  const [pinResult, setPinResult] = useState<PinCodeCheckResult | null>(null);
  const [selectedDeliverySpeed, setSelectedDeliverySpeed] = useState<
    'Same Day Delivery' | 'Next Working Day Delivery' | 'Standard Delivery'
  >('Standard Delivery');

  // Re-evaluate checked PIN automatically if Admin updates delivery config
  useEffect(() => {
    if (pinResult && pinResult.pinCode.length === 6) {
      const updated = evaluatePinCodeDelivery(pinResult.pinCode, config.delivery);
      setPinResult(updated);
      setSelectedDeliverySpeed(updated.recommendedSpeed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.delivery]);

  // Artwork Upload / Custom Design
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [designMode, setDesignMode] = useState<'none' | 'upload' | 'custom'>('none');
  const [uploadedFile, setUploadedFile] = useState<UploadedFileInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [customDesignBrief, setCustomDesignBrief] = useState('');
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  // Sync SEO
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const startTier = config.quantityTiers[0];
    applySEOToDocument({
      title: config.seo?.metaTitle || `${config.name} Printing | Starting ₹${startTier?.totalPrice ?? 230} | teescode.store`,
      description: config.seo?.metaDescription || `${config.tagline} ${config.description}`,
      canonicalUrl: config.seo?.canonicalUrl || `https://teescode.store/#/stationery/${config.slug}`,
      ogImage: galleryImages[0],
    });
  }, [config, galleryImages]);

  const handleCheckPinCode = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const res = evaluatePinCodeDelivery(pinInput, config.delivery);
    setPinResult(res);
    if (res.valid) {
      setSelectedDeliverySpeed(res.recommendedSpeed);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const isExtValid = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!isExtValid) {
      setUploadError('Unsupported file format. Please upload PDF, JPG, PNG, SVG, AI, or EPS.');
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
        sizeLabel: formatFileSize(file.size),
        dataUrl: typeof reader.result === 'string' ? reader.result : '',
      });
      setDesignMode('upload');
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected file. Please try again.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleSubmitCart = (openCheckoutNow: boolean) => {
    if (!selectedTier || !selectedPaper) return;

    const isStandardDelivery = selectedDeliverySpeed === 'Standard Delivery';
    const codEligible = Boolean(config.delivery.codEnabled && isStandardDelivery);

    onAddToCart({
      quantity: selectedTier.quantity,
      unitPrice: selectedTier.pricePerUnit,
      totalPrice: selectedTier.totalPrice,
      letterheadConfig: {
        paperType: selectedPaper.name,
        size: config.specifications.size,
        printing: config.specifications.printing,
        deliverySpeed: selectedDeliverySpeed,
        pinCode: pinResult?.valid ? pinResult.pinCode : undefined,
        codEligible,
        exactTierTotal: selectedTier.totalPrice,
        designFileName: designMode === 'upload' ? uploadedFile?.name : undefined,
        designFileType: designMode === 'upload' ? uploadedFile?.type : undefined,
        designFileSize: designMode === 'upload' ? uploadedFile?.sizeLabel : undefined,
        designFileUrl: designMode === 'upload' ? uploadedFile?.dataUrl : undefined,
        requestCustomDesign: designMode === 'custom',
        designBrief: designMode === 'custom' ? customDesignBrief.trim() : undefined,
      },
      openCheckoutNow,
    });

    if (!openCheckoutNow) {
      setAddedBanner(
        `Added ${selectedTier.quantity.toLocaleString('en-IN')} × ${config.name} (${selectedPaper.name}) — ${formatInrExact(selectedTier.totalPrice)} to cart.`
      );
      setTimeout(() => setAddedBanner(null), 4000);
    }
  };

  const cutoffLabel = formatCutoffTime(config.delivery.cutoffHour, config.delivery.cutoffMinute);
  const currentImage = galleryImages[activeImageIndex] || galleryImages[0];

  return (
    <div className="bg-white min-h-screen text-left">
      {/* Top Breadcrumb Bar */}
      <div className="bg-slate-50/90 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav className="flex items-center gap-1.5 text-slate-500">
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-orange-600 transition-colors font-medium cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <button
              type="button"
              onClick={onBack}
              className="hover:text-orange-600 transition-colors font-medium cursor-pointer"
            >
              Stationery, Letterheads &amp; Notebooks
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="font-bold text-slate-900">{config.name}</span>
          </nav>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-orange-600 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Stationery</span>
          </button>
        </div>
      </div>

      {/* Main Product Section (Left: Gallery + Zoom, Right: Paper, 11-Tier Pricing, PIN Checker, CTA) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: PROMINENT LETTERHEAD IMAGE + GALLERY + SPECS HIGHLIGHTS */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div
              onMouseEnter={() => setIsHoverZooming(true)}
              onMouseLeave={() => setIsHoverZooming(false)}
              onMouseMove={handleImageMouseMove}
              onClick={() => {
                setLightboxScale(1);
                setLightboxOpen(true);
              }}
              className="relative aspect-[4/3] sm:aspect-square rounded-3xl overflow-hidden bg-slate-50 border border-slate-200/90 shadow-sm cursor-zoom-in group"
            >
              <img
                src={currentImage}
                alt={`${config.name} — Full Colour Printing`}
                referrerPolicy="no-referrer"
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: isHoverZooming ? 'scale(1.8)' : 'scale(1)',
                }}
                className="w-full h-full object-contain p-3 sm:p-5 transition-transform duration-200 ease-out"
              />

              {/* Top Badges */}
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2 pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-slate-900/90 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                  Stationery · Letter Head
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/95 border border-slate-200 text-slate-800 text-[10px] font-bold shadow-xs">
                  {config.specifications.size}
                </span>
              </div>

              {/* Zoom Hint Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxScale(1);
                  setLightboxOpen(true);
                }}
                className="absolute bottom-3.5 right-3.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-slate-800 border border-slate-200 shadow-sm text-[11px] font-bold inline-flex items-center gap-1.5 transition-all"
              >
                <ZoomIn className="w-3.5 h-3.5 text-orange-600" />
                <span>Zoom</span>
              </button>
            </div>

            {/* Thumbnail Strip (when additional gallery images exist) */}
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-18 h-18 rounded-xl overflow-hidden border-2 shrink-0 bg-slate-50 p-1 transition-all cursor-pointer ${
                      activeImageIndex === idx
                        ? 'border-orange-600 ring-2 ring-orange-500/20'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${config.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Key Print Spec Pills */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Ruler className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Sheet Size
                  </span>
                  <span className="text-xs font-extrabold text-slate-900">
                    {config.specifications.size}
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Printer className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Print Quality
                  </span>
                  <span className="text-xs font-extrabold text-slate-900">
                    {config.specifications.printing}
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Paper Quality
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {config.specifications.paperQuality}
                  </span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Fast Dispatch
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {config.specifications.deliverySummary}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: DETAILS, PAPER SELECTOR, 11-TIER FIXED PRICING, PIN CHECKER, CTAs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Title, Tagline, Rating & Wishlist */}
            <div className="space-y-2.5 border-b border-slate-100 pb-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-orange-600">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{config.category}</span>
                  </span>
                  <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
                    {config.name}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 font-medium mt-1.5">
                    &ldquo;{config.tagline}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onToggleWishlist}
                  aria-label="Save Letter Head to wishlist"
                  className={`p-2.5 rounded-2xl border transition-all shrink-0 cursor-pointer ${
                    isWishlisted
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <OrangeStarRating rating={config.rating} reviewsCount={config.reviewsCount} />
                <span className="text-xs text-slate-500 font-medium">
                  Size: <strong className="text-slate-800">{config.specifications.size}</strong>
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  <strong className="text-slate-800">{config.specifications.printing}</strong>
                </span>
              </div>
            </div>

            {/* 1. PAPER TYPE SELECTOR */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-orange-600" />
                  <span>1. Select Paper Type</span>
                </h2>
                <span className="text-[11px] font-semibold text-slate-500">
                  Acid-free paper for durability
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {enabledPapers.map((paper, idx) => {
                  const isSelected = selectedPaper?.id === paper.id;
                  return (
                    <button
                      key={paper.id}
                      type="button"
                      onClick={() => setSelectedPaperId(paper.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-orange-600 bg-orange-50/40 ring-2 ring-orange-500/15'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-600 block mb-0.5">
                            Option {idx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-extrabold text-slate-900 block">
                            {paper.name}
                          </span>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-orange-600 text-white'
                              : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                      </div>
                      {paper.description && (
                        <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                          {paper.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. QUANTITY & EXACT FIXED PRICING TABLE (11 EXACT TIERS) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">
                  2. Select Quantity &amp; Fixed Price
                </h2>
                <span className="text-[11px] font-semibold text-slate-500">
                  MRP (Inclusive of all taxes)
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs">
                <div className="grid grid-cols-12 bg-slate-50 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <div className="col-span-4">Quantity</div>
                  <div className="col-span-4 text-right">Total Price</div>
                  <div className="col-span-4 text-right">Price / Unit</div>
                </div>

                <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
                  {activeTiers.map((tier) => {
                    const isSelected = selectedTier?.id === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`w-full grid grid-cols-12 items-center px-4 py-3 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-orange-50/90 ring-1 ring-inset ring-orange-500'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="col-span-4 flex flex-wrap items-center gap-2">
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-orange-600 text-white'
                                : 'border border-slate-300 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                            {tier.quantity.toLocaleString('en-IN')}
                          </span>
                          {tier.isRecommended && (
                            <span className="px-2 py-0.5 rounded-full bg-orange-600 text-white text-[9px] font-extrabold uppercase tracking-wider">
                              Recommended
                            </span>
                          )}
                          {isSelected && !tier.isRecommended && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[9px] font-bold uppercase tracking-wider">
                              Selected
                            </span>
                          )}
                        </div>

                        <div className="col-span-4 text-right">
                          <span
                            className={`font-mono text-sm font-black tabular-nums ${
                              isSelected ? 'text-orange-600' : 'text-slate-900'
                            }`}
                          >
                            {formatInrExact(tier.totalPrice)}
                          </span>
                        </div>

                        <div className="col-span-4 text-right">
                          <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                            {formatInrExact(tier.pricePerUnit)} / unit
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* LIVE TOTAL PRICE & PER-UNIT SUMMARY BOX */}
            {selectedTier && (
              <div className="p-5 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orange-400 block">
                    Selected Configuration
                  </span>
                  <div className="text-xs sm:text-sm font-bold text-white">
                    {selectedTier.quantity.toLocaleString('en-IN')} Sheets · {selectedPaper?.name}
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Price displayed is MRP (inclusive of all taxes).
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="text-2xl sm:text-3xl font-black font-mono text-white tabular-nums">
                    {formatInrExact(selectedTier.totalPrice)}
                  </div>
                  <div className="text-xs font-mono text-orange-300 font-bold tabular-nums">
                    {formatInrExact(selectedTier.pricePerUnit)} per sheet
                  </div>
                </div>
              </div>
            )}

            {/* 3. DELIVERY PIN CODE CHECKER & DELIVERY SPEED */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  <span>3. Check Delivery PIN Code &amp; Speed</span>
                </h2>
                <span className="text-[11px] font-semibold text-slate-500 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  <span>Same-day cutoff: {cutoffLabel}</span>
                </span>
              </div>

              <form onSubmit={handleCheckPinCode} className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN code (e.g. 400001)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  Check Delivery
                </button>
              </form>

              {pinResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                    !pinResult.valid
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : pinResult.sameDayEligible
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : pinResult.recommendedSpeed === 'Next Working Day Delivery'
                          ? 'bg-blue-50 border-blue-200 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="font-extrabold flex items-center gap-1.5">
                    {pinResult.valid ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    )}
                    <span>{pinResult.headline}</span>
                  </div>
                  <p className="text-[11px] opacity-90">{pinResult.details}</p>
                  <p className="text-[11px] font-semibold flex items-center gap-1.5 pt-0.5">
                    <Banknote className="w-3.5 h-3.5 shrink-0" />
                    <span>{pinResult.codNote}</span>
                  </p>
                </div>
              )}

              {/* Selectable Delivery Speed Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedDeliverySpeed('Standard Delivery')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedDeliverySpeed === 'Standard Delivery'
                      ? 'border-orange-600 bg-white ring-2 ring-orange-500/15'
                      : 'border-slate-200 bg-white/70 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">Standard Delivery</span>
                    {selectedDeliverySpeed === 'Standard Delivery' && (
                      <Check className="w-3.5 h-3.5 text-orange-600 stroke-[3]" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {config.delivery.standardDeliveryEstimate} ·{' '}
                    {config.delivery.codEnabled ? 'COD Eligible' : 'Prepaid'}
                  </span>
                </button>

                {pinResult?.valid && pinResult.recommendedSpeed !== 'Standard Delivery' ? (
                  <button
                    type="button"
                    onClick={() => setSelectedDeliverySpeed(pinResult.recommendedSpeed)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedDeliverySpeed === pinResult.recommendedSpeed
                        ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/15'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-emerald-900">
                        {pinResult.recommendedSpeed}
                      </span>
                      {selectedDeliverySpeed === pinResult.recommendedSpeed && (
                        <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      )}
                    </div>
                    <span className="text-[11px] text-emerald-800 block mt-0.5">
                      PIN {pinResult.pinCode} · Prepaid Only (No COD)
                    </span>
                  </button>
                ) : (
                  <div className="p-3 rounded-xl border border-dashed border-slate-300 bg-slate-100/60 text-left">
                    <span className="text-xs font-bold text-slate-600 block">
                      Same Day Delivery (Select Mumbai PINs)
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Order before {cutoffLabel}. Enter an eligible PIN above to unlock.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 4. OPTIONAL ARTWORK UPLOAD OR CUSTOM DESIGN */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">
                  4. Upload Artwork (Optional)
                </h2>
                <span className="text-[10px] font-bold text-slate-400 uppercase">
                  PDF, JPG, PNG, SVG, AI, EPS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-3 rounded-xl border-2 border-dashed text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    designMode === 'upload' && uploadedFile
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 hover:border-orange-500 text-slate-700 hover:text-orange-600'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{uploadedFile ? 'Replace Print Artwork' : 'Upload Your Design'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDesignMode((prev) => (prev === 'custom' ? 'none' : 'custom'))
                  }
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    designMode === 'custom'
                      ? 'border-amber-500 bg-amber-50 text-amber-900'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Request Custom Design</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.svg,.ai,.eps"
                onChange={handleFileChange}
                className="hidden"
              />

              {uploadError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </p>
              )}

              {designMode === 'upload' && uploadedFile && (
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div className="min-w-0">
                      <span className="font-bold text-emerald-950 block truncate">
                        {uploadedFile.name}
                      </span>
                      <span className="text-[10px] text-emerald-700">
                        {uploadedFile.sizeLabel} · Ready to attach to cart
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                      title="Replace file"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedFile(null);
                        setDesignMode('none');
                      }}
                      className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="Remove file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {designMode === 'custom' && (
                <textarea
                  rows={2}
                  value={customDesignBrief}
                  onChange={(e) => setCustomDesignBrief(e.target.value)}
                  placeholder="Share company name, header/footer details, brand colours, and layout notes..."
                  className="w-full px-3.5 py-2.5 text-xs border border-amber-200 bg-amber-50/40 rounded-xl focus:outline-none focus:border-amber-500"
                />
              )}

              <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Do not upload designs containing signatures or content from Government entities, banks or financial institutions.
                </span>
              </p>
            </div>

            {addedBanner && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{addedBanner}</span>
              </div>
            )}

            {/* PRIMARY ACTION BUTTONS: ADD TO CART & BUY NOW */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleSubmitCart(false)}
                className="py-4 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-orange-400" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => handleSubmitCart(true)}
                className="py-4 px-6 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-extrabold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>
                  Buy Now · {selectedTier ? formatInrExact(selectedTier.totalPrice) : ''}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BELOW MAIN PRODUCT AREA: DESCRIPTION, PAPER SPECS, DELIVERY POLICY, IMPORTANT CUSTOMER NOTICE */}
      <section className="bg-slate-50 border-t border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Product Description */}
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600 block">
                Product Description
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                {config.name} — {config.tagline}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{config.description}</p>
            </div>

            {/* 2. Paper Specifications */}
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600 block">
                Paper Specifications
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Technical &amp; Print Details
              </h3>
              <dl className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-semibold text-slate-500">Size</dt>
                  <dd className="font-bold text-slate-900 text-right">{config.specifications.size}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-semibold text-slate-500">Printing</dt>
                  <dd className="font-bold text-slate-900 text-right">{config.specifications.printing}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-semibold text-slate-500">Paper Options</dt>
                  <dd className="font-bold text-slate-900 text-right">
                    {enabledPapers.map((p) => p.name).join(' · ')}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-semibold text-slate-500">Paper Quality</dt>
                  <dd className="font-bold text-slate-900 text-right">{config.specifications.paperQuality}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="font-semibold text-slate-500">Delivery</dt>
                  <dd className="font-bold text-slate-900 text-right">{config.specifications.deliverySummary}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* 3. Delivery Policy */}
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 block">
                  Delivery Policy
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Same Day Delivery &amp; Cash on Delivery Rules
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <span>Same Day Delivery</span>
                </h4>
                <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
                  <li>
                    Order before {cutoffLabel} for same-day delivery, subject to eligible pin codes in Mumbai.
                  </li>
                  <li>
                    Orders placed after {cutoffLabel} will be delivered the next working day.
                  </li>
                  <li>
                    Same-day delivery availability is strictly based on eligible pin codes configured for service.
                  </li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Banknote className="w-4 h-4 text-emerald-600" />
                  <span>Cash on Delivery</span>
                </h4>
                <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
                  <li>
                    Cash on Delivery available only for Standard delivery speed.
                  </li>
                  <li>
                    Same Day Delivery and Next Working Day orders require online prepaid payment.
                  </li>
                  <li>
                    Standard delivery across serviceable PIN codes takes {config.delivery.standardDeliveryEstimate}.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* 4. Important Customer Notice */}
          <div className="bg-amber-50/70 p-6 sm:p-7 rounded-3xl border border-amber-200/90 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 block">
                  Important Customer Notice
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Design Guidelines, Liability &amp; MRP Pricing
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-white border border-amber-200/70 space-y-1.5">
                <h4 className="font-extrabold text-slate-900">Design Restrictions</h4>
                <p className="text-slate-600 leading-relaxed">
                  Do not upload designs containing signatures or content from Government entities, banks or financial institutions.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-amber-200/70 space-y-1.5">
                <h4 className="font-extrabold text-slate-900">Customer Responsibility</h4>
                <p className="text-slate-600 leading-relaxed">
                  You are solely accountable/liable for the product and its utilization in the event that it is found to be offensive, harmful, harassing, libelous, threatening, obscene, malicious, or otherwise objectionable or illegal.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-amber-200/70 space-y-1.5">
                <h4 className="font-extrabold text-slate-900">Pricing Information</h4>
                <p className="text-slate-700 font-semibold leading-relaxed">
                  Price displayed is MRP (inclusive of all taxes).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULLSCREEN IMAGE ZOOM LIGHTBOX */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="w-full max-w-4xl flex items-center justify-between text-white mb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-sm font-bold">{config.name} — High-Resolution Preview</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxScale((s) => (s > 1 ? 1 : 2))}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {lightboxScale > 1 ? (
                  <>
                    <ZoomOut className="w-4 h-4" />
                    <span>1x</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="w-4 h-4" />
                    <span>2x Zoom</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                aria-label="Close zoom modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="max-w-4xl max-h-[82vh] overflow-auto rounded-2xl bg-white p-4 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImage}
              alt={config.name}
              referrerPolicy="no-referrer"
              style={{ transform: `scale(${lightboxScale})`, transformOrigin: 'center center' }}
              className="max-h-[75vh] object-contain transition-transform duration-200 cursor-zoom-in"
              onClick={() => setLightboxScale((s) => (s > 1 ? 1 : 2))}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LetterheadDetailPage;
