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
  Clock,
  Layers,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  X,
  MapPin,
  Truck,
  Banknote,
  Info,
  Ruler,
  Magnet,
  Building2,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react';
import { BillBookConfig, CartItem } from '../types';
import {
  BILL_BOOK_IMAGE_URL,
  BillBookPinCheckResult,
  evaluateBillBookPinDelivery,
  formatBillBookCutoffTime,
} from '../billBookData';
import { OrangeStarRating } from './VisitingCardsPage';
import { applySEOToDocument } from '../utils/seoUtils';

interface BillBookDetailPageProps {
  config: BillBookConfig;
  isWishlisted: boolean;
  onBack: () => void;
  onNavigateHome: () => void;
  onToggleWishlist: () => void;
  onAddToCart: (params: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    billBookConfig: NonNullable<CartItem['billBookConfig']>;
    openCheckoutNow: boolean;
  }) => void;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.svg', '.ai', '.eps'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
const PAD_QUANTITY_PRESETS = [1, 2, 5, 10, 25, 50];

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

export const BillBookDetailPage: React.FC<BillBookDetailPageProps> = ({
  config,
  isWishlisted,
  onBack,
  onNavigateHome,
  onToggleWishlist,
  onAddToCart,
}) => {
  const enabledSizes = useMemo(
    () => config.sizes.filter((s) => s.enabled),
    [config.sizes]
  );

  const defaultSize = useMemo(
    () => enabledSizes.find((s) => s.isDefault) || enabledSizes[0],
    [enabledSizes]
  );

  // Gallery & Zoom state
  const galleryImages = config.images.length > 0 ? config.images : [BILL_BOOK_IMAGE_URL];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);

  // Product options state
  const [selectedSizeId, setSelectedSizeId] = useState<string>(defaultSize?.id || '');
  const [magneticOption, setMagneticOption] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);

  // Delivery PIN Code state
  const [pinInput, setPinInput] = useState('');
  const [pinResult, setPinResult] = useState<BillBookPinCheckResult | null>(null);
  const [selectedDeliverySpeed, setSelectedDeliverySpeed] = useState<
    'Next Day Delivery' | 'Following Working Day Delivery' | 'Standard Delivery'
  >('Standard Delivery');

  // Customization state
  const [customizationMode, setCustomizationMode] = useState<'upload' | 'logo_address'>('upload');
  const [uploadedDesign, setUploadedDesign] = useState<UploadedFileInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Customize with Logo & Address state
  const [businessName, setBusinessName] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessPhone, setBusinessPhone] = useState('');
  const [businessGst, setBusinessGst] = useState('');
  const [uploadedLogo, setUploadedLogo] = useState<UploadedFileInfo | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const [addedToast, setAddedToast] = useState<string | null>(null);

  const designInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const detailsSectionRef = useRef<HTMLDivElement>(null);

  // Keep selected size valid if admin updates config
  useEffect(() => {
    if (!enabledSizes.some((s) => s.id === selectedSizeId)) {
      setSelectedSizeId(defaultSize?.id || '');
    }
  }, [enabledSizes, selectedSizeId, defaultSize]);

  // Keep gallery index valid
  useEffect(() => {
    if (activeImageIdx >= galleryImages.length) {
      setActiveImageIdx(0);
    }
  }, [activeImageIdx, galleryImages.length]);

  // Re-evaluate PIN if admin modifies delivery settings
  useEffect(() => {
    if (pinResult && pinResult.valid) {
      const updated = evaluateBillBookPinDelivery(pinResult.pinCode, config.delivery);
      setPinResult(updated);
      if (updated.eligibleForNextDay) {
        setSelectedDeliverySpeed(updated.deliverySpeed);
      } else {
        setSelectedDeliverySpeed('Standard Delivery');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.delivery]);

  // SEO metadata
  useEffect(() => {
    applySEOToDocument({
      title:
        config.seo?.metaTitle ||
        `${config.name} Printing Online (${formatInr(config.basePrice)}) | teescode.store Stationery`,
      description: config.seo?.metaDescription || config.description,
      canonicalUrl: config.seo?.canonicalUrl || 'https://teescode.store/#/stationery/bill-book',
      ogTitle: config.seo?.ogTitle || `${config.name} — teescode.store Stationery`,
      ogDescription: config.seo?.ogDescription || config.description,
      ogImage: galleryImages[0],
    });
  }, [config, galleryImages]);

  const activeSize =
    enabledSizes.find((s) => s.id === selectedSizeId) || defaultSize || enabledSizes[0];

  const sizeAddon = activeSize ? activeSize.addonPrice : 0;
  const magneticAddon = magneticOption ? config.magneticAddonPrice : 0;
  const unitMrp = Number((config.basePrice + sizeAddon + magneticAddon).toFixed(2));
  const totalMrp = Number((unitMrp * quantity).toFixed(2));

  const cutoffLabel = formatBillBookCutoffTime(
    config.delivery.cutoffHour,
    config.delivery.cutoffMinute
  );

  const scrollToDetails = () => {
    detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCheckPin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const res = evaluateBillBookPinDelivery(pinInput, config.delivery);
    setPinResult(res);
    if (res.valid && res.eligibleForNextDay) {
      setSelectedDeliverySpeed(res.deliverySpeed);
    } else {
      setSelectedDeliverySpeed('Standard Delivery');
    }
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleDesignFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setUploadError(`Unsupported format. Allowed: ${ALLOWED_EXTENSIONS.join(', ').toUpperCase()}`);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File exceeds the 25 MB upload limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setUploadedDesign({
        name: file.name,
        type: file.type || 'application/octet-stream',
        sizeLabel: formatBytes(file.size),
        dataUrl,
        isImage: file.type.startsWith('image/'),
      });
    };
    reader.readAsDataURL(file);
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('Please upload a PNG, JPG, SVG, or WebP image for your logo.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setLogoError('Logo image exceeds 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setUploadedLogo({
        name: file.name,
        type: file.type,
        sizeLabel: formatBytes(file.size),
        dataUrl,
        isImage: true,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCommitToCart = (openCheckoutNow: boolean) => {
    if (!activeSize) return;

    const effectiveCustomMode: 'upload' | 'logo_address' | 'none' =
      customizationMode === 'upload' && uploadedDesign
        ? 'upload'
        : customizationMode === 'logo_address' &&
            (businessName.trim() || businessAddress.trim() || uploadedLogo)
          ? 'logo_address'
          : 'none';

    onAddToCart({
      quantity,
      unitPrice: unitMrp,
      totalPrice: totalMrp,
      billBookConfig: {
        sizeLabel: activeSize.label,
        sizeAddon: activeSize.addonPrice,
        magneticOption,
        magneticAddon,
        sheetsPerPad: config.specifications.sheetsPerPad,
        paperSpec: config.specifications.paperWeight,
        deliverySpeed: selectedDeliverySpeed,
        pinCode: pinResult?.valid ? pinResult.pinCode : undefined,
        codEligible: config.delivery.codEnabled,
        unitMrp,
        exactTotal: totalMrp,
        customizationMode: effectiveCustomMode,
        designFileName: effectiveCustomMode === 'upload' ? uploadedDesign?.name : undefined,
        designFileType: effectiveCustomMode === 'upload' ? uploadedDesign?.type : undefined,
        designFileSize: effectiveCustomMode === 'upload' ? uploadedDesign?.sizeLabel : undefined,
        designFileUrl: effectiveCustomMode === 'upload' ? uploadedDesign?.dataUrl : undefined,
        businessName: effectiveCustomMode === 'logo_address' ? businessName.trim() || undefined : undefined,
        businessAddress: effectiveCustomMode === 'logo_address' ? businessAddress.trim() || undefined : undefined,
        businessPhone: effectiveCustomMode === 'logo_address' ? businessPhone.trim() || undefined : undefined,
        businessGst: effectiveCustomMode === 'logo_address' ? businessGst.trim() || undefined : undefined,
        logoFileName: effectiveCustomMode === 'logo_address' ? uploadedLogo?.name : undefined,
        logoDataUrl: effectiveCustomMode === 'logo_address' ? uploadedLogo?.dataUrl : undefined,
      },
      openCheckoutNow,
    });

    if (!openCheckoutNow) {
      setAddedToast(
        `${quantity} × ${config.name} (${activeSize.label}) added to cart — ${formatInr(totalMrp)}`
      );
      setTimeout(() => setAddedToast(null), 3500);
    }
  };

  const currentImage = galleryImages[activeImageIdx] || BILL_BOOK_IMAGE_URL;

  return (
    <div className="bg-white min-h-screen text-left">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-100 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav className="flex items-center gap-1.5 text-slate-500">
            <button
              onClick={onNavigateHome}
              className="hover:text-orange-600 font-medium transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button
              onClick={onBack}
              className="hover:text-orange-600 font-medium transition-colors cursor-pointer"
            >
              Stationery
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-bold text-slate-900">{config.name}</span>
          </nav>

          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-orange-600 font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Stationery</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Product Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
          {/* LEFT COLUMN: Product Gallery & Spec Highlights */}
          <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24 space-y-4">
            {/* Primary Image Showcase with Hover Zoom */}
            <div
              className="relative aspect-[4/3] sm:aspect-square bg-slate-50 rounded-3xl border border-slate-200/80 overflow-hidden cursor-zoom-in group shadow-xs"
              onMouseEnter={() => setHoverZoom(true)}
              onMouseLeave={() => setHoverZoom(false)}
              onMouseMove={handleImageMouseMove}
              onClick={() => {
                setLightboxScale(1);
                setLightboxOpen(true);
              }}
            >
              <img
                src={currentImage}
                alt={`${config.name} — Custom Stationery & Notepads`}
                referrerPolicy="no-referrer"
                style={
                  hoverZoom
                    ? {
                        transform: 'scale(1.65)',
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : undefined
                }
                className="w-full h-full object-contain p-4 transition-transform duration-200 ease-out"
              />

              {/* Top-left badge */}
              <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-slate-900/90 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                  Stationery · Bill Book
                </span>
                {magneticOption && (
                  <span className="px-2.5 py-1 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs flex items-center gap-1">
                    <Magnet className="w-3 h-3" />
                    <span>Magnetic Option</span>
                  </span>
                )}
              </div>

              {/* Bottom-right zoom pill */}
              <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200 text-[11px] font-semibold text-slate-700 flex items-center gap-1.5 shadow-xs pointer-events-none">
                <ZoomIn className="w-3.5 h-3.5 text-orange-600" />
                <span>Click to zoom</span>
              </div>
            </div>

            {/* Thumbnail Strip (if multiple images configured in Admin) */}
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-slate-50 shrink-0 transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-orange-600 ring-2 ring-orange-100'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${config.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Quick 4-Tile Specification Strip */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Sheets / Pad
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {config.specifications.sheetsPerPad}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <FileText className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Paper Stock
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {config.specifications.paperWeight}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Ruler className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Selected Size
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {activeSize?.label || '4" x 5.5"'}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Magnet className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Backing
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {magneticOption ? 'Magnetic (Fridge / Desk)' : 'Standard Pad'}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Header Preview when customer enters Logo & Address */}
            {customizationMode === 'logo_address' &&
              (businessName.trim() || businessAddress.trim() || uploadedLogo) && (
                <div className="p-4 rounded-2xl border border-orange-200 bg-orange-50/40 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Live Bill Book Header Preview ({activeSize?.label})</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      50 Sheets · 90 GSM
                    </span>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
                    <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {uploadedLogo && (
                          <img
                            src={uploadedLogo.dataUrl}
                            alt="Uploaded company logo"
                            className="w-10 h-10 object-contain rounded border border-slate-100 p-0.5 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-black text-slate-900 truncate">
                            {businessName.trim() || 'Your Business Name'}
                          </p>
                          <p className="text-[11px] text-slate-500 leading-snug">
                            {businessAddress.trim() || 'Your office / store address'}
                          </p>
                          {(businessPhone.trim() || businessGst.trim()) && (
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {[businessPhone.trim(), businessGst.trim() ? `GSTIN: ${businessGst.trim()}` : '']
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                        BILL / MEMO
                      </span>
                    </div>
                    <div className="space-y-1.5 opacity-40">
                      <div className="h-2 bg-slate-200 rounded w-full" />
                      <div className="h-2 bg-slate-200 rounded w-5/6" />
                      <div className="h-2 bg-slate-200 rounded w-2/3" />
                    </div>
                  </div>
                </div>
              )}
          </div>

          {/* RIGHT COLUMN: Product Title, Exact Specs, Size* Selector, PIN Checker & Actions */}
          <div className="lg:col-span-7 xl:col-span-7 space-y-6">
            {/* Title, Rating & Wishlist */}
            <div className="border-b border-slate-100 pb-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                    Stationery / Bill Book
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {config.name}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={onToggleWishlist}
                  aria-label="Toggle wishlist"
                  className={`p-2.5 rounded-full border transition-all cursor-pointer shrink-0 ${
                    isWishlisted
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-rose-200 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500' : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <OrangeStarRating rating={config.rating} reviewsCount={config.reviewsCount} />
                <span className="text-slate-300">|</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>50 Sheets / Pad · 90 GSM Acid-Free</span>
                </span>
              </div>

              {/* Exact Product Highlights Bullet List */}
              <ul className="pt-2 space-y-1.5 text-sm text-slate-700">
                {config.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Crucial Notice: No Carbon Copy / Pink-Yellow Copies / Serial Numbers */}
              <div className="mt-3 p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                  {config.disclaimerNotice}
                </p>
              </div>
            </div>

            {/* Delivery & COD Info Block */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs text-slate-700">
              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-slate-900">
                    {config.specifications.deliverySummary}
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    Place your orders before <strong>{cutoffLabel}</strong> for next day delivery. Orders placed post {cutoffLabel} under the next day delivery option will be delivered the following working day.
                  </p>
                </div>
              </div>
              {config.delivery.codEnabled && (
                <div className="flex items-center gap-2 pt-1 text-emerald-700 font-bold">
                  <Banknote className="w-4 h-4 shrink-0" />
                  <span>Cash on Delivery available</span>
                </div>
              )}
            </div>

            {/* Live MRP Price Display + See Details link */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-black text-slate-900 tabular-nums tracking-tight">
                    {formatInr(totalMrp)}
                  </span>
                  {quantity > 1 && (
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      ({formatInr(unitMrp)} / pad × {quantity} pads)
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>Price below is MRP (inclusive of all taxes)</span>
                  <span className="text-slate-300">·</span>
                  <button
                    type="button"
                    onClick={scrollToDetails}
                    className="text-orange-600 hover:text-orange-700 font-bold underline underline-offset-2 cursor-pointer"
                  >
                    See Details
                  </button>
                </div>
              </div>

              <div className="text-right text-[11px] text-slate-500 space-y-0.5">
                <span className="block font-semibold text-slate-700">
                  Base: {formatInr(config.basePrice)}
                </span>
                {sizeAddon > 0 && (
                  <span className="block text-orange-700 font-semibold">
                    Size ({activeSize?.label}): +{formatInr(sizeAddon)}
                  </span>
                )}
                {magneticAddon > 0 && (
                  <span className="block text-orange-700 font-semibold">
                    Magnetic Backing: +{formatInr(magneticAddon)}
                  </span>
                )}
              </div>
            </div>

            {/* REQUIRED SIZE* SELECTOR */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-slate-900 flex items-center gap-1">
                  <span>Size</span>
                  <span className="text-rose-600">*</span>
                </label>
                <span className="text-xs text-slate-500">
                  Selected: <strong className="text-slate-900">{activeSize?.label}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {enabledSizes.map((sizeOpt) => {
                  const isSelected = activeSize?.id === sizeOpt.id;
                  const optionPadPrice = config.basePrice + sizeOpt.addonPrice;
                  return (
                    <button
                      key={sizeOpt.id}
                      type="button"
                      onClick={() => setSelectedSizeId(sizeOpt.id)}
                      className={`relative p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'border-orange-600 bg-orange-50/60 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-black text-slate-900 tabular-nums">
                          {sizeOpt.label}
                        </span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'border-orange-600 bg-orange-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span
                          className={`text-xs font-bold block tabular-nums ${
                            sizeOpt.addonPrice > 0 ? 'text-orange-700' : 'text-emerald-700'
                          }`}
                        >
                          {sizeOpt.addonPrice > 0
                            ? `+${formatInr(sizeOpt.addonPrice)}`
                            : 'Included'}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums block">
                          {formatInr(optionPadPrice)} / pad
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MAGNETIC BACKING OPTION */}
            <div className="space-y-2.5">
              <label className="text-sm font-extrabold text-slate-900 block">
                Pad Backing Option
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMagneticOption(false)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    !magneticOption
                      ? 'border-orange-600 bg-orange-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <span className="text-xs font-extrabold text-slate-900 block">
                      Standard Pad Backing
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Sturdy chipboard back for billing desks &amp; notepads
                    </span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 shrink-0">Included</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMagneticOption(true)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    magneticOption
                      ? 'border-orange-600 bg-orange-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Magnet className="w-3.5 h-3.5 text-orange-600" />
                      <span>Magnetic Option</span>
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Magnetic backing for fridges or metal desks
                    </span>
                  </div>
                  <span className="text-xs font-bold text-orange-700 shrink-0 tabular-nums">
                    {config.magneticAddonPrice > 0
                      ? `+${formatInr(config.magneticAddonPrice)}`
                      : 'Included'}
                  </span>
                </button>
              </div>
            </div>

            {/* QUANTITY (NUMBER OF PADS) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-slate-900">
                  Quantity (Pads — 50 Sheets Each)
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
                  Total sheets: <strong className="text-slate-900">{(quantity * 50).toLocaleString('en-IN')}</strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={5000}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-16 text-center text-sm font-black text-slate-900 py-1.5 focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(5000, q + 1))}
                    className="px-3 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {PAD_QUANTITY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuantity(preset)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer tabular-nums ${
                        quantity === preset
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                      }`}
                    >
                      {preset} {preset === 1 ? 'Pad' : 'Pads'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* DELIVERY PIN CODE CHECKER */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  <span>Check Next Day Delivery Availability (Mumbai PIN Codes)</span>
                </span>
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Cutoff: {cutoffLabel}</span>
                </span>
              </div>

              <form onSubmit={handleCheckPin} className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN code"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Check
                </button>
              </form>

              {pinResult && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                    !pinResult.valid
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : pinResult.eligibleForNextDay
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <p className="font-bold">{pinResult.headline}</p>
                  <p className="text-[11px] opacity-90 leading-relaxed">{pinResult.subtext}</p>

                  {pinResult.valid && pinResult.eligibleForNextDay && (
                    <div className="pt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedDeliverySpeed(pinResult.deliverySpeed)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          selectedDeliverySpeed === pinResult.deliverySpeed
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-emerald-800 border-emerald-300'
                        }`}
                      >
                        {pinResult.deliverySpeed}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedDeliverySpeed('Standard Delivery')}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          selectedDeliverySpeed === 'Standard Delivery'
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        Standard Delivery
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* CUSTOMIZATION SECTION: Upload Own Design OR Customize with Logo & Address */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Personalize Your Bill Book (Optional)
                </h2>
                <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setCustomizationMode('upload')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      customizationMode === 'upload'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Upload Your Own Design
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomizationMode('logo_address')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      customizationMode === 'logo_address'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Logo &amp; Address
                  </button>
                </div>
              </div>

              {customizationMode === 'upload' ? (
                <div className="space-y-3">
                  <input
                    ref={designInputRef}
                    type="file"
                    accept={ALLOWED_EXTENSIONS.join(',')}
                    onChange={handleDesignFileChange}
                    className="hidden"
                  />

                  {!uploadedDesign ? (
                    <button
                      type="button"
                      onClick={() => designInputRef.current?.click()}
                      className="w-full py-6 px-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-orange-500 hover:bg-orange-50/40 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
                    >
                      <Upload className="w-6 h-6 text-orange-600" />
                      <span className="text-xs font-bold text-slate-800">
                        Click to upload your bill book or notepad design
                      </span>
                      <span className="text-[11px] text-slate-500">
                        PDF, JPG, PNG, SVG, AI, EPS · Max 25 MB
                      </span>
                    </button>
                  ) : (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {uploadedDesign.isImage ? (
                          <img
                            src={uploadedDesign.dataUrl}
                            alt={uploadedDesign.name}
                            className="w-12 h-12 rounded-lg object-cover border border-emerald-200 bg-white shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-white border border-emerald-200 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-emerald-700" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-emerald-950 truncate">
                            {uploadedDesign.name}
                          </p>
                          <p className="text-[11px] text-emerald-700">{uploadedDesign.sizeLabel}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadedDesign(null);
                          if (designInputRef.current) designInputRef.current.value = '';
                        }}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Remove file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {uploadError && (
                    <p className="text-xs font-semibold text-rose-600">{uploadError}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        Business / Brand Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. TeesCode Enterprises"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        Phone / Email
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. +91 98200 11223"
                        value={businessPhone}
                        onChange={(e) => setBusinessPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">
                      Business Address
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Shop / Office address to print on your bill book header..."
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 27AAAAA1111A1Z5"
                        value={businessGst}
                        onChange={(e) => setBusinessGst(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono uppercase focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoFileChange}
                        className="hidden"
                      />
                      {uploadedLogo ? (
                        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={uploadedLogo.dataUrl}
                              alt="Logo"
                              className="w-6 h-6 object-contain rounded bg-white"
                            />
                            <span className="truncate font-semibold text-emerald-900">
                              {uploadedLogo.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setUploadedLogo(null);
                              if (logoInputRef.current) logoInputRef.current.value = '';
                            }}
                            className="text-rose-600 p-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => logoInputRef.current?.click()}
                          className="w-full py-2 px-3 rounded-xl border border-slate-300 hover:border-orange-500 hover:bg-orange-50/40 font-bold text-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Building2 className="w-3.5 h-3.5 text-orange-600" />
                          <span>Upload Business Logo</span>
                        </button>
                      )}
                    </div>
                  </div>
                  {logoError && <p className="text-xs font-semibold text-rose-600">{logoError}</p>}
                </div>
              )}
            </div>

            {/* ADD TO CART / BUY NOW BUTTONS */}
            <div className="space-y-3 pt-1">
              {addedToast && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{addedToast}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleCommitToCart(false)}
                  className="w-full py-4 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 text-orange-400" />
                  <span>Add to Cart · {formatInr(totalMrp)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCommitToCart(true)}
                  className="w-full py-4 px-5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-1">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>MRP inclusive of all taxes · No hidden fees</span>
                </span>
                {config.delivery.codEnabled && (
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <Banknote className="w-3.5 h-3.5 text-orange-600" />
                    <span>Cash on Delivery available</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* BELOW-THE-FOLD: PRODUCT DETAILS, SPECIFICATIONS & DELIVERY POLICY */}
        <div
          id="billbook-details"
          ref={detailsSectionRef}
          className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Specifications Table */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Product Details
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                Bill Book Specifications &amp; Sizing
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">{config.description}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
              <table className="w-full text-xs sm:text-sm text-left divide-y divide-slate-100">
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <th className="py-3.5 px-4 bg-slate-50 font-bold text-slate-700 w-44">
                      Sheets per Pad
                    </th>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">
                      {config.specifications.sheetsPerPad}
                    </td>
                  </tr>
                  <tr>
                    <th className="py-3.5 px-4 bg-slate-50 font-bold text-slate-700">
                      Paper Stock
                    </th>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">
                      {config.specifications.paperWeight} — {config.specifications.paperQuality}
                    </td>
                  </tr>
                  <tr>
                    <th className="py-3.5 px-4 bg-slate-50 font-bold text-slate-700">
                      Available Sizes
                    </th>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">
                      <div className="flex flex-wrap gap-2">
                        {enabledSizes.map((s) => (
                          <span
                            key={s.id}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-semibold text-xs tabular-nums"
                          >
                            {s.label} ({formatInr(config.basePrice + s.addonPrice)})
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <th className="py-3.5 px-4 bg-slate-50 font-bold text-slate-700">
                      Magnetic Option
                    </th>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">
                      {config.specifications.magneticOption}
                    </td>
                  </tr>
                  <tr>
                    <th className="py-3.5 px-4 bg-slate-50 font-bold text-slate-700">
                      Multi-Purpose Use
                    </th>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">
                      {config.specifications.usageNote}
                    </td>
                  </tr>
                  <tr>
                    <th className="py-3.5 px-4 bg-slate-50 font-bold text-slate-700">
                      Pricing &amp; Taxes
                    </th>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">
                      Price displayed is MRP (inclusive of all taxes). Starting at{' '}
                      <strong>{formatInr(config.basePrice)}</strong>.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Delivery Policy & Important Notice Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-orange-600" />
                <span>Delivery &amp; Payment Information</span>
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Next Day Delivery:</strong> Available on select pin codes in Mumbai.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>
                    Place your orders before <strong>{cutoffLabel}</strong> for next day delivery. Orders placed post {cutoffLabel} under the next day delivery option will be delivered the following working day.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Standard Delivery:</strong> {config.delivery.standardDeliveryEstimate}.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Cash on Delivery:</strong>{' '}
                    {config.delivery.codEnabled
                      ? 'Cash on Delivery available.'
                      : 'Currently disabled by store administrator.'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl border border-amber-200 bg-amber-50/80 space-y-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-900 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-700" />
                <span>Important Product Note</span>
              </h3>
              <p className="text-xs font-bold text-amber-950 leading-relaxed">
                {config.disclaimerNotice}
              </p>
              <p className="text-[11px] text-amber-900/90 leading-relaxed">
                Each pad contains 50 single-sheet 90 GSM acid-free white leaves ideal for custom bill books, order slips, memo pads, and branded desk or fridge notepads.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Image Zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="flex items-center gap-2 mb-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxScale((s) => (s > 1 ? 1 : 2))}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {lightboxScale > 1 ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              <span>{lightboxScale > 1 ? 'Reset Zoom (1x)' : 'Zoom In (2x)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Close zoom preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="max-w-4xl max-h-[80vh] overflow-auto rounded-2xl bg-white p-4 flex items-center justify-center"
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

export default BillBookDetailPage;
