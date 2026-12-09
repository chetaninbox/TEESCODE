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
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  X,
  Banknote,
  Info,
  Ruler,
  Mail,
  Lock,
  Sparkles,
  Globe,
  Tag,
} from 'lucide-react';
import { CartItem, EnvelopeConfig } from '../types';
import {
  ENVELOPE_IMAGE_URL,
  getEnvelopeTiersForPaper,
} from '../envelopeData';
import { OrangeStarRating } from './VisitingCardsPage';
import { applySEOToDocument } from '../utils/seoUtils';

interface EnvelopeDetailPageProps {
  config: EnvelopeConfig;
  isWishlisted: boolean;
  onBack: () => void;
  onNavigateHome: () => void;
  onToggleWishlist: () => void;
  onAddToCart: (params: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    envelopeConfig: NonNullable<CartItem['envelopeConfig']>;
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

export const EnvelopeDetailPage: React.FC<EnvelopeDetailPageProps> = ({
  config,
  isWishlisted,
  onBack,
  onNavigateHome,
  onToggleWishlist,
  onAddToCart,
}) => {
  const enabledPapers = useMemo(
    () => config.paperOptions.filter((p) => p.enabled),
    [config.paperOptions]
  );
  const enabledSizes = useMemo(
    () => config.sizeOptions.filter((s) => s.enabled),
    [config.sizeOptions]
  );

  // Gallery & Zoom state
  const galleryImages = config.images.length > 0 ? config.images : [ENVELOPE_IMAGE_URL];
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [hoverZoom, setHoverZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);

  // Configuration state
  const [selectedPaperId, setSelectedPaperId] = useState<string>(enabledPapers[0]?.id || '');
  const [selectedSizeId, setSelectedSizeId] = useState<string>(enabledSizes[0]?.id || '');
  const [securityTint, setSecurityTint] = useState<boolean>(false);
  const [prePrintedReturnAddress, setPrePrintedReturnAddress] = useState<boolean>(false);
  const [returnAddressText, setReturnAddressText] = useState('');
  const [recipientAddressText, setRecipientAddressText] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Quantity tiers for selected paper
  const activeTiers = useMemo(
    () => getEnvelopeTiersForPaper(config, selectedPaperId),
    [config, selectedPaperId]
  );
  const [selectedTierId, setSelectedTierId] = useState<string>(activeTiers[0]?.id || '');

  // Artwork upload / Custom design
  const [uploadedDesign, setUploadedDesign] = useState<UploadedFileInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [requestCustomDesign, setRequestCustomDesign] = useState<boolean>(false);
  const [designBrief, setDesignBrief] = useState('');

  const [addedToast, setAddedToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep selections valid if admin updates options
  useEffect(() => {
    if (!enabledPapers.some((p) => p.id === selectedPaperId)) {
      setSelectedPaperId(enabledPapers[0]?.id || '');
    }
  }, [enabledPapers, selectedPaperId]);

  useEffect(() => {
    if (!enabledSizes.some((s) => s.id === selectedSizeId)) {
      setSelectedSizeId(enabledSizes[0]?.id || '');
    }
  }, [enabledSizes, selectedSizeId]);

  useEffect(() => {
    if (!activeTiers.some((t) => t.id === selectedTierId)) {
      setSelectedTierId(activeTiers[0]?.id || '');
    }
  }, [activeTiers, selectedTierId]);

  useEffect(() => {
    if (activeImageIdx >= galleryImages.length) {
      setActiveImageIdx(0);
    }
  }, [activeImageIdx, galleryImages.length]);

  // SEO sync
  useEffect(() => {
    applySEOToDocument({
      title:
        config.seo?.metaTitle ||
        `Custom ${config.name} Printing Online | teescode.store Stationery`,
      description: config.seo?.metaDescription || config.tagline,
      canonicalUrl: config.seo?.canonicalUrl || 'https://teescode.store/#/stationery/envelopes',
      ogTitle: config.seo?.ogTitle || `${config.name} — teescode.store Stationery`,
      ogDescription: config.seo?.ogDescription || config.tagline,
      ogImage: galleryImages[0],
    });
  }, [config, galleryImages]);

  const activePaper = enabledPapers.find((p) => p.id === selectedPaperId) || enabledPapers[0];
  const activeSize = enabledSizes.find((s) => s.id === selectedSizeId) || enabledSizes[0];
  const activeTier = activeTiers.find((t) => t.id === selectedTierId) || activeTiers[0];

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setUploadError(`Unsupported file type. Allowed: ${ALLOWED_EXTENSIONS.join(', ').toUpperCase()}`);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File exceeds the 25 MB limit.');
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
      setRequestCustomDesign(false);
    };
    reader.readAsDataURL(file);
  };

  const handleCommitToCart = (openCheckoutNow: boolean) => {
    if (!activeTier || !activePaper || !activeSize) return;

    onAddToCart({
      quantity: activeTier.quantity,
      unitPrice: activeTier.pricePerUnit,
      totalPrice: activeTier.totalPrice,
      envelopeConfig: {
        paperStock: activePaper.name,
        sizeLabel: activeSize.label,
        securityTint,
        prePrintedReturnAddress,
        returnAddressText: prePrintedReturnAddress ? returnAddressText.trim() || undefined : undefined,
        recipientAddressText: prePrintedReturnAddress ? recipientAddressText.trim() || undefined : undefined,
        templateCategory: selectedTemplate || undefined,
        codEligible: config.codEnabled,
        exactTierTotal: activeTier.totalPrice,
        designFileName: uploadedDesign?.name,
        designFileType: uploadedDesign?.type,
        designFileSize: uploadedDesign?.sizeLabel,
        designFileUrl: uploadedDesign?.dataUrl,
        requestCustomDesign,
        designBrief: requestCustomDesign ? designBrief.trim() || undefined : undefined,
      },
      openCheckoutNow,
    });

    if (!openCheckoutNow) {
      setAddedToast(
        `${activeTier.quantity} × ${config.name} (${activeSize.label}) added to cart — ${formatInr(activeTier.totalPrice)}`
      );
      setTimeout(() => setAddedToast(null), 3500);
    }
  };

  const currentImage = galleryImages[activeImageIdx] || ENVELOPE_IMAGE_URL;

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

      {/* Main Two-Column Configurator */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
          {/* LEFT COLUMN: Sticky Image Gallery & Live Specs */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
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
                alt={`${config.name} — Custom Printed Envelopes`}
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

              <div className="absolute top-4 left-4 flex flex-wrap gap-2 pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-slate-900/90 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                  Stationery · Envelopes
                </span>
                {securityTint && (
                  <span className="px-2.5 py-1 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    <span>Security Tint</span>
                  </span>
                )}
              </div>

              <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200 text-[11px] font-semibold text-slate-700 flex items-center gap-1.5 shadow-xs pointer-events-none">
                <ZoomIn className="w-3.5 h-3.5 text-orange-600" />
                <span>Click to zoom</span>
              </div>
            </div>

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

            {/* Compact Spec Summary Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Paper Stock
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {activePaper?.name.split(' ')[0]} gsm Acid-Free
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
                    {activeSize?.label || '14.6 x 11 cm'}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Interior Privacy
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {securityTint ? 'Security Tint' : 'Standard White'}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Country of Origin
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {config.countryOfOrigin}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Pre-Printed Address Envelope Mockup */}
            {prePrintedReturnAddress && (returnAddressText.trim() || recipientAddressText.trim()) && (
              <div className="p-4 rounded-2xl border border-orange-200 bg-orange-50/40 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Pre-Printed Envelope Address Preview ({activeSize?.label})</span>
                </span>
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs min-h-[120px] flex flex-col justify-between gap-4">
                  <div className="text-[11px] text-slate-700 leading-snug max-w-[65%] whitespace-pre-line">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      Return Address
                    </span>
                    {returnAddressText.trim() || 'Your sender / return address'}
                  </div>
                  {recipientAddressText.trim() && (
                    <div className="self-center text-xs font-semibold text-slate-900 leading-snug whitespace-pre-line border-t border-dashed border-slate-200 pt-2 w-full text-center">
                      {recipientAddressText.trim()}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Options & Exact 20-Tier Quantity Pricing */}
          <div className="lg:col-span-7 space-y-6">
            {/* Title, Tagline, Rating & Highlights */}
            <div className="border-b border-slate-100 pb-5 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                    Stationery / Custom Envelopes
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {config.name}
                  </h1>
                  <p className="text-sm sm:text-base font-medium text-slate-600">
                    {config.tagline}
                  </p>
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
                {config.codEnabled && (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1">
                    <Banknote className="w-3.5 h-3.5" />
                    <span>Cash on Delivery available</span>
                  </span>
                )}
              </div>

              {/* Exact Highlights List */}
              <ul className="pt-2 space-y-1.5 text-sm text-slate-700">
                {config.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Folding Edge Print Note */}
              <div className="mt-3 p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                  {config.foldingEdgeNote}
                </p>
              </div>
            </div>

            {/* 1. Paper Stock Selector (90 gsm / 120 gsm) */}
            <div className="space-y-2.5">
              <label className="text-sm font-extrabold text-slate-900 block">
                Paper Stock Option
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {enabledPapers.map((paper) => {
                  const selected = activePaper?.id === paper.id;
                  return (
                    <button
                      key={paper.id}
                      type="button"
                      onClick={() => setSelectedPaperId(paper.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-1 ${
                        selected
                          ? 'border-orange-600 bg-orange-50/60 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900">{paper.name}</span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            selected
                              ? 'border-orange-600 bg-orange-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                      </div>
                      {paper.description && (
                        <p className="text-[11px] text-slate-500 leading-snug">{paper.description}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Envelope Size Selector (14.6 x 11 cm to 22.9 x 16.2 cm) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-slate-900">
                  Envelope Size (14.6 x 11 cm – 22.9 x 16.2 cm)
                </label>
                <span className="text-xs text-slate-500">
                  Selected: <strong className="text-slate-900">{activeSize?.label}</strong>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {enabledSizes.map((size) => {
                  const selected = activeSize?.id === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSizeId(size.id)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-1 ${
                        selected
                          ? 'border-orange-600 bg-orange-50/60 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-slate-900">{size.label}</span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            selected
                              ? 'border-orange-600 bg-orange-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                      </div>
                      {size.description && (
                        <p className="text-[10px] text-slate-500 leading-snug">{size.description}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Security Tint & Pre-Printed Address Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {config.securityTintAvailable && (
                <button
                  type="button"
                  onClick={() => setSecurityTint((v) => !v)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    securityTint
                      ? 'border-orange-600 bg-orange-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-orange-600" />
                      <span>Exclusive Security Tint</span>
                    </span>
                    <span className="text-[11px] text-slate-500 block leading-snug">
                      Safeguard sensitive correspondence &amp; invoices from prying eyes
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      securityTint ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {securityTint ? 'Added' : 'Optional'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPrePrintedReturnAddress((v) => !v)}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                  prePrintedReturnAddress
                    ? 'border-orange-600 bg-orange-50/50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-orange-600" />
                    <span>Pre-Printed Address / Return Address</span>
                  </span>
                  <span className="text-[11px] text-slate-500 block leading-snug">
                    Pre-print self-addressed or sender details directly on envelopes
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                    prePrintedReturnAddress
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {prePrintedReturnAddress ? 'Enabled' : 'Optional'}
                </span>
              </button>
            </div>

            {prePrintedReturnAddress && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Return / Sender Address
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Company / Sender name & full return address..."
                    value={returnAddressText}
                    onChange={(e) => setReturnAddressText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Self-Addressed / Recipient Line (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Leave blank if mailing to multiple recipients..."
                    value={recipientAddressText}
                    onChange={(e) => setRecipientAddressText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            )}

            {/* 4. EXACT 20-TIER QUANTITY PRICING SELECTOR */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-slate-900">
                  Select Quantity ({activeTiers.length} Fixed Price Tiers)
                </label>
                <span className="text-xs text-slate-500">
                  Selected: <strong className="text-slate-900">{activeTier?.quantity.toLocaleString('en-IN')} Envelopes</strong>
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs">
                <div className="grid grid-cols-12 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <span className="col-span-4">Quantity</span>
                  <span className="col-span-4 text-right">Total Price</span>
                  <span className="col-span-4 text-right">Price Per Unit</span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {activeTiers.map((tier) => {
                    const isSelected = activeTier?.id === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTierId(tier.id)}
                        className={`w-full grid grid-cols-12 items-center px-4 py-3 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-orange-50/90 text-slate-950'
                            : 'bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="col-span-4 flex items-center gap-2.5">
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-orange-600 bg-orange-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                          <span className="text-sm font-extrabold tabular-nums">
                            {tier.quantity.toLocaleString('en-IN')}
                          </span>
                          {tier.isRecommended && (
                            <span className="px-2 py-0.5 rounded-full bg-orange-600 text-white text-[9px] font-extrabold uppercase tracking-wider">
                              Recommended
                            </span>
                          )}
                        </div>

                        <div className="col-span-4 text-right font-mono text-sm font-black text-slate-900 tabular-nums">
                          {formatInr(tier.totalPrice)}
                        </div>

                        <div className="col-span-4 text-right font-mono text-xs font-semibold text-slate-500 tabular-nums">
                          {formatInr(tier.pricePerUnit)} each
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Price Summary Card */}
              {activeTier && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-orange-400 block">
                      Exact Selected Total (MRP Incl. All Taxes)
                    </span>
                    <div className="flex items-baseline gap-2.5 mt-0.5">
                      <span className="text-2xl sm:text-3xl font-black font-mono tabular-nums">
                        {formatInr(activeTier.totalPrice)}
                      </span>
                      <span className="text-xs text-slate-300 font-mono tabular-nums">
                        ({formatInr(activeTier.pricePerUnit)} each × {activeTier.quantity.toLocaleString('en-IN')})
                      </span>
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-300 space-y-0.5">
                    <span className="block font-semibold text-white">{activePaper?.name}</span>
                    <span className="block">
                      {activeSize?.label}
                      {securityTint ? ' · Security Tint' : ''}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Industry Template Style & Artwork Upload */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-orange-600" />
                  <span>Template Theme / Occasion (Optional)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {config.industryTemplates.map((tpl) => {
                    const active = selectedTemplate === tpl;
                    return (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => setSelectedTemplate(active ? '' : tpl)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          active
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300'
                        }`}
                      >
                        {tpl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">
                    Upload Envelope Artwork or Request Custom Design (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => setRequestCustomDesign((v) => !v)}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer flex items-center gap-1 ${
                      requestCustomDesign
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-orange-300'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{requestCustomDesign ? 'Custom Design Selected' : 'Need Design Help?'}</span>
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_EXTENSIONS.join(',')}
                  onChange={handleFileChange}
                  className="hidden"
                />

                {!uploadedDesign ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-5 px-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-orange-500 hover:bg-orange-50/40 transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer"
                  >
                    <Upload className="w-5 h-5 text-orange-600" />
                    <span className="text-xs font-bold text-slate-800">
                      Upload print-ready envelope artwork (PDF, JPG, PNG, SVG, AI, EPS)
                    </span>
                    <span className="text-[11px] text-slate-500">Max 25 MB</span>
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {uploadedDesign.isImage ? (
                        <img
                          src={uploadedDesign.dataUrl}
                          alt={uploadedDesign.name}
                          className="w-11 h-11 rounded-lg object-cover border border-emerald-200 bg-white shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-white border border-emerald-200 flex items-center justify-center shrink-0">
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
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {uploadError && <p className="text-xs font-semibold text-rose-600">{uploadError}</p>}

                {requestCustomDesign && (
                  <textarea
                    rows={2}
                    placeholder="Share your brand colors, wedding/Shagun theme, or matching invitation details..."
                    value={designBrief}
                    onChange={(e) => setDesignBrief(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-amber-50/40 text-xs focus:outline-none focus:border-orange-500"
                  />
                )}
              </div>
            </div>

            {/* 6. ADD TO CART & BUY NOW */}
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
                  <span>
                    Add to Cart · {activeTier ? formatInr(activeTier.totalPrice) : '₹179.00'}
                  </span>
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
                  <span>Exact fixed quantity pricing · Inclusive of all taxes</span>
                </span>
                {config.codEnabled && (
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <Banknote className="w-3.5 h-3.5 text-orange-600" />
                    <span>Cash on Delivery available</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* BELOW-THE-FOLD: PRODUCT DESCRIPTION, CREATIVE USES & SOURCING */}
        <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Editorial Overview */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Custom-Printed Envelopes
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                Professional Correspondence, Shagun &amp; Wedding Envelopes
              </h2>
            </div>

            <div className="space-y-3.5 text-sm text-slate-600 leading-relaxed">
              {config.descriptionParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Print Quality Note */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="font-semibold leading-relaxed">{config.foldingEdgeNote}</p>
            </div>
          </div>

          {/* Right: Creative Industry Uses & Sourcing Info */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3.5">
              <h3 className="text-sm font-black text-slate-900">
                Creative ways to use your envelopes.
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you looking for something specific? Check out on-trend templates for top industries:
              </p>
              <div className="flex flex-wrap gap-2">
                {config.industryTemplates.map((industry) => (
                  <button
                    key={industry}
                    type="button"
                    onClick={() => {
                      setSelectedTemplate(industry);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-orange-400 hover:text-orange-600 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    {industry}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-white space-y-2.5 text-xs text-slate-600 leading-relaxed">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-orange-600" />
                <span>Manufacturing &amp; Country of Origin</span>
              </h3>
              <p>{config.sourcingDisclosure}</p>
              <p className="font-bold text-slate-900 pt-1">
                Country of origin: {config.countryOfOrigin}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="flex items-center gap-2 mb-4" onClick={(e) => e.stopPropagation()}>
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

export default EnvelopeDetailPage;
