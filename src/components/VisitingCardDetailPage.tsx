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
  Star,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  X,
  MessageCircle,
  Send,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';
import {
  VisitingCardProduct,
  VisitingCardReview,
  CartItem,
  CustomShapeQuoteRequest,
} from '../types';
import {
  CUSTOM_SHAPE_PRESETS,
  resolveExactTierPricing,
} from '../visitingCardsData';
import { OrangeStarRating, VisitingCardVisual } from './VisitingCardsPage';
import { applySEOToDocument } from '../utils/seoUtils';

interface VisitingCardDetailPageProps {
  card: VisitingCardProduct;
  allCards: VisitingCardProduct[];
  isWishlisted: boolean;
  onBack: () => void;
  onNavigateHome: () => void;
  onSelectOtherCard: (card: VisitingCardProduct) => void;
  onToggleWishlist: (card: VisitingCardProduct) => void;
  onAddToCart: (params: {
    card: VisitingCardProduct;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    config: NonNullable<CartItem['visitingCardConfig']>;
    openCheckoutNow: boolean;
  }) => void;
  onAddReview: (cardId: string, review: Omit<VisitingCardReview, 'id' | 'date'>) => void;
  onSubmitCustomQuote: (quote: Omit<CustomShapeQuoteRequest, 'id' | 'status' | 'createdAt'>) => void;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.svg', '.ai', '.eps'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
const WHATSAPP_NUMBER = '919123456789';

interface UploadedFileInfo {
  name: string;
  type: string;
  size: string;
  dataUrl?: string;
  isImage: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readUploadedFile(
  file: File,
  onSuccess: (info: UploadedFileInfo) => void,
  onError: (msg: string) => void
) {
  const lowerName = file.name.toLowerCase();
  if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
    onError('Unsupported format. Please upload PDF, JPG, PNG, SVG, AI, or EPS files.');
    return;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    onError('File exceeds 25 MB limit. Please upload a compressed print-ready file.');
    return;
  }

  const isImage = file.type.startsWith('image/');
  const formattedSize = formatFileSize(file.size);

  if (isImage || file.size <= 4 * 1024 * 1024) {
    const reader = new FileReader();
    reader.onload = () => {
      onSuccess({
        name: file.name,
        type: file.type || (isImage ? 'image/png' : 'application/pdf'),
        size: formattedSize,
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        isImage,
      });
    };
    reader.readAsDataURL(file);
  } else {
    onSuccess({
      name: file.name,
      type: file.type || 'application/pdf',
      size: formattedSize,
      isImage: false,
    });
  }
}

export const VisitingCardDetailPage: React.FC<VisitingCardDetailPageProps> = ({
  card,
  allCards,
  isWishlisted,
  onBack,
  onNavigateHome,
  onSelectOtherCard,
  onToggleWishlist,
  onAddToCart,
  onAddReview,
  onSubmitCustomQuote,
}) => {
  const isCustomQuote = card.pricingMode === 'custom_quote';
  const isSpotUvCard = card.id === 'vc-finish-spot-uv';

  // Gallery & Interactive Zoom State
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [hoverZoomActive, setHoverZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  // Selected Fixed Quantity Tier (defaults to first row: 100 cards)
  const [selectedTierId, setSelectedTierId] = useState<string>(
    card.quantityTiers[0]?.id || ''
  );

  // Optional Print Specification Upgrades (defaults are Base ₹0 so table price is exact)
  const [showPrintOptions, setShowPrintOptions] = useState(isSpotUvCard);
  const [selectedSizeId, setSelectedSizeId] = useState(card.availableSizes[0]?.id || '');
  const [selectedPaperId, setSelectedPaperId] = useState(card.paperQualities[0]?.id || '');
  const [selectedGsmId, setSelectedGsmId] = useState(card.gsmOptions[0]?.id || '');
  const [selectedFinishId, setSelectedFinishId] = useState(card.finishes[0]?.id || '');
  const [selectedSideId, setSelectedSideId] = useState(card.printingSides[0]?.id || '');

  // Standard Product Design Upload vs Custom Design Request
  const [designMode, setDesignMode] = useState<'upload' | 'custom-request'>('upload');
  const [uploadedFile, setUploadedFile] = useState<UploadedFileInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [designBrief, setDesignBrief] = useState('');
  const [actionToast, setActionToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Custom Shape Quotation State (for product #8: Custom Shape Visiting Cards)
  const [customShapeChoice, setCustomShapeChoice] = useState<string>(CUSTOM_SHAPE_PRESETS[0]);
  const [customShapeQty, setCustomShapeQty] = useState<number>(500);
  const [refFile, setRefFile] = useState<UploadedFileInfo | null>(null);
  const [printArtworkFile, setPrintArtworkFile] = useState<UploadedFileInfo | null>(null);
  const [quoteName, setQuoteName] = useState('');
  const [quoteCompany, setQuoteCompany] = useState('');
  const [quoteEmail, setQuoteEmail] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteSuccessId, setQuoteSuccessId] = useState<string | null>(null);
  const refInputRef = useRef<HTMLInputElement | null>(null);
  const artworkInputRef = useRef<HTMLInputElement | null>(null);

  // Review Form State
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewCompany, setReviewCompany] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Sync defaults & SEO whenever the active card changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveImageIdx(0);
    setLightboxOpen(false);
    setLightboxZoomed(false);
    setSelectedTierId(card.quantityTiers[0]?.id || '');
    setSelectedSizeId(card.availableSizes[0]?.id || '');
    setSelectedPaperId(card.paperQualities[0]?.id || '');
    setSelectedGsmId(card.gsmOptions[0]?.id || '');
    setSelectedFinishId(card.finishes[0]?.id || '');
    setSelectedSideId(card.printingSides[0]?.id || '');
    setShowPrintOptions(card.id === 'vc-finish-spot-uv');
    setUploadError(null);
    setActionToast(null);
    setQuoteError(null);
    setQuoteSuccessId(null);
    setReviewSubmitted(false);

    applySEOToDocument({
      title: card.seo?.metaTitle || `${card.name} | teescode.store`,
      description: card.seo?.metaDescription || card.description,
      canonicalUrl: card.seo?.canonicalUrl || `https://teescode.store/visiting-cards/${card.slug}`,
      ogTitle: card.seo?.ogTitle || `${card.name} | teescode.store Print`,
      ogDescription: card.seo?.ogDescription || card.description,
      ogImage: card.images[0],
    });
  }, [card]);

  // Resolved option objects
  const selectedSize =
    card.availableSizes.find((o) => o.id === selectedSizeId) || card.availableSizes[0];
  const selectedPaper =
    card.paperQualities.find((o) => o.id === selectedPaperId) || card.paperQualities[0];
  const selectedGsm =
    card.gsmOptions.find((o) => o.id === selectedGsmId) || card.gsmOptions[0];
  const selectedFinish =
    card.finishes.find((o) => o.id === selectedFinishId) || card.finishes[0];
  const selectedSide =
    card.printingSides.find((o) => o.id === selectedSideId) || card.printingSides[0];

  const activeTier =
    card.quantityTiers.find((t) => t.id === selectedTierId) || card.quantityTiers[0];

  const pricing = useMemo(() => {
    if (!activeTier) return null;
    return resolveExactTierPricing({
      card,
      tier: activeTier,
      size: selectedSize,
      paper: selectedPaper,
      gsm: selectedGsm,
      finish: selectedFinish,
      side: selectedSide,
    });
  }, [card, activeTier, selectedSize, selectedPaper, selectedGsm, selectedFinish, selectedSide]);

  const activeImageUrl = card.images[activeImageIdx] || card.images[0] || '';

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleStandardFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    readUploadedFile(file, setUploadedFile, setUploadError);
    e.target.value = '';
  };

  const handlePurchaseAction = (openCheckoutNow: boolean) => {
    if (!pricing || !activeTier) return;
    if (designMode === 'custom-request' && !designBrief.trim()) {
      setUploadError(
        'Please share brief instructions for our designer or switch to Upload Your Design.'
      );
      return;
    }
    setUploadError(null);

    onAddToCart({
      card,
      quantity: pricing.tierQuantity,
      unitPrice: pricing.unitPrice,
      totalPrice: pricing.finalTotal,
      config: {
        size: selectedSize?.label || '89 × 51 mm',
        shape: card.name,
        paperQuality: selectedPaper?.label || 'Standard Art Card',
        gsm: selectedGsm?.label || '300 GSM',
        finish: selectedFinish?.label || 'Matte Lamination',
        printingSide: selectedSide?.label || 'Single-Sided (Front Only)',
        exactTierTotal: pricing.finalTotal,
        designFileName: designMode === 'upload' ? uploadedFile?.name : undefined,
        designFileType: designMode === 'upload' ? uploadedFile?.type : undefined,
        designFileSize: designMode === 'upload' ? uploadedFile?.size : undefined,
        designFileUrl: designMode === 'upload' ? uploadedFile?.dataUrl : undefined,
        requestCustomDesign: designMode === 'custom-request',
        designBrief: designMode === 'custom-request' ? designBrief.trim() : undefined,
      },
      openCheckoutNow,
    });

    if (!openCheckoutNow) {
      setActionToast(
        `Added ${pricing.tierQuantity.toLocaleString('en-IN')} × ${card.name} (₹${pricing.finalTotal.toLocaleString('en-IN')}) to your cart.`
      );
      setTimeout(() => setActionToast(null), 3500);
    }
  };

  const handleCustomQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteError(null);
    if (!quoteName.trim() || !quoteEmail.trim() || !quotePhone.trim()) {
      setQuoteError('Please fill in your Name, Email, and Phone number to receive a custom quotation.');
      return;
    }

    onSubmitCustomQuote({
      productId: card.id,
      productName: card.name,
      customerName: quoteName.trim(),
      customerEmail: quoteEmail.trim(),
      customerPhone: quotePhone.trim(),
      companyName: quoteCompany.trim() || undefined,
      selectedShape: customShapeChoice,
      estimatedQuantity: Math.max(50, customShapeQty),
      paperAndFinish: `${selectedGsm?.label || '350 GSM'} · ${selectedPaper?.label || 'Art Card'} · ${selectedFinish?.label || 'Matte'} · ${selectedSide?.label || 'Single-Sided'}`,
      referenceFileName: refFile?.name,
      referenceFileType: refFile?.type,
      referenceFileSize: refFile?.size,
      referenceFileUrl: refFile?.dataUrl,
      artworkFileName: printArtworkFile?.name,
      artworkFileType: printArtworkFile?.type,
      artworkFileSize: printArtworkFile?.size,
      artworkFileUrl: printArtworkFile?.dataUrl,
      notes: quoteNotes.trim() || undefined,
    });

    setQuoteSuccessId(`Submitted for ${quoteName.trim()}`);
    setQuoteNotes('');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    onAddReview(card.id, {
      author: reviewAuthor.trim(),
      company: reviewCompany.trim() || undefined,
      rating: reviewRating,
      comment: reviewComment.trim(),
      verified: true,
    });
    setReviewAuthor('');
    setReviewCompany('');
    setReviewRating(5);
    setReviewComment('');
    setShowReviewForm(false);
    setReviewSubmitted(true);
  };

  const whatsappMessage = encodeURIComponent(
    `Hello teescode.store! I would like a custom quotation for ${card.name}.\n• Shape: ${customShapeChoice}\n• Estimated Qty: ${customShapeQty} cards\n• Paper/Finish: ${selectedGsm?.label}, ${selectedPaper?.label}, ${selectedFinish?.label}${refFile ? `\n• Reference File: ${refFile.name}` : ''}${printArtworkFile ? `\n• Print Artwork: ${printArtworkFile.name}` : ''}`
  );
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  const otherCards = allCards
    .filter((c) => c.id !== card.id && c.enabled !== false)
    .slice(0, 4);

  return (
    <div className="bg-white min-h-screen text-slate-900">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
            <button onClick={onNavigateHome} className="hover:text-orange-600 transition-colors font-medium">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <button onClick={onBack} className="hover:text-orange-600 transition-colors font-medium">
              Visiting Cards
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-900 font-semibold">{card.name}</span>
          </nav>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Visiting Cards</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Product Detail Layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT SIDE: Prominent Product Image, Hover Zoom + Lightbox, Additional Gallery */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div
              onMouseEnter={() => setHoverZoomActive(true)}
              onMouseLeave={() => setHoverZoomActive(false)}
              onMouseMove={handleImageMouseMove}
              onClick={() => activeImageUrl && setLightboxOpen(true)}
              className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-xs cursor-zoom-in group"
            >
              {activeImageUrl ? (
                <img
                  src={activeImageUrl}
                  alt={card.name}
                  referrerPolicy="no-referrer"
                  style={
                    hoverZoomActive
                      ? {
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                          transform: 'scale(1.85)',
                        }
                      : undefined
                  }
                  className={`w-full h-full ${isSpotUvCard ? 'object-contain' : 'object-cover'} transition-transform duration-150 ease-out`}
                />
              ) : (
                <VisitingCardVisual card={card} imageIndex={activeImageIdx} />
              )}

              {card.isNew && (
                <span className="absolute top-4 left-4 z-20 px-3 py-1 rounded-md bg-orange-600 text-white text-xs font-extrabold tracking-wider uppercase shadow-sm pointer-events-none">
                  NEW
                </span>
              )}

              {/* Wishlist Button */}
              <button
                type="button"
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(card);
                }}
                className={`absolute top-4 right-4 z-20 w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm ${
                  isWishlisted
                    ? 'bg-rose-500 text-white'
                    : 'bg-white/95 text-slate-600 hover:text-rose-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              {/* Click-to-Zoom Indicator */}
              {activeImageUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/75 hover:bg-slate-950 text-white text-[11px] font-semibold backdrop-blur-xs transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Zoom</span>
                </button>
              )}
            </div>

            {/* Additional Product Gallery Thumbnails */}
            {card.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {card.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all bg-slate-50 ${
                      activeImageIdx === idx
                        ? 'border-orange-600 ring-2 ring-orange-500/20'
                        : 'border-slate-200 hover:border-slate-300 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${card.name} gallery ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Uploaded Artwork Preview Card (for fixed-tier cards) */}
            {!isCustomQuote && uploadedFile && designMode === 'upload' && (
              <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 flex items-center gap-3.5">
                {uploadedFile.isImage && uploadedFile.dataUrl ? (
                  <img
                    src={uploadedFile.dataUrl}
                    alt="Uploaded artwork preview"
                    className="w-16 h-12 rounded-lg object-cover border border-emerald-200 bg-white shrink-0"
                  />
                ) : (
                  <div className="w-14 h-12 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">Artwork Attached</span>
                  </p>
                  <p className="text-xs text-slate-700 font-medium truncate mt-0.5">
                    {uploadedFile.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {uploadedFile.size} · Ready for pre-press
                  </p>
                </div>
              </div>
            )}

            {/* Print House Trust Specs */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-left">
                <Clock className="w-4 h-4 text-orange-600 mb-1.5" />
                <p className="text-[11px] font-bold text-slate-900">Turnaround</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{card.productionTime}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-left">
                <Layers className="w-4 h-4 text-orange-600 mb-1.5" />
                <p className="text-[11px] font-bold text-slate-900">Color Press</p>
                <p className="text-[11px] text-slate-500 mt-0.5">HD 4-Color CMYK</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-left">
                <ShieldCheck className="w-4 h-4 text-orange-600 mb-1.5" />
                <p className="text-[11px] font-bold text-slate-900">Quality Check</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Free Bleed Proof</p>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Product Header + Fixed Quantity Pricing Table OR Custom Shape Quotation */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Title, Rating & Description */}
            <div className="border-b border-slate-100 pb-5">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                  Visiting Cards
                </span>
                {card.isNew && (
                  <span className="px-2 py-0.5 rounded bg-orange-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                    NEW
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {card.name}
              </h1>

              <div className="mt-2.5 flex flex-wrap items-center gap-4">
                <OrangeStarRating
                  rating={card.rating}
                  reviewsCount={card.reviewsCount}
                  size="md"
                />
                <span className="text-xs text-slate-300">|</span>
                {isCustomQuote ? (
                  <span className="text-xs font-bold text-orange-600">
                    Price: Depends on design · Admin-approved custom pricing
                  </span>
                ) : pricing ? (
                  <span className="text-xs font-semibold text-slate-600 tabular-nums">
                    Selected: <strong className="text-slate-900">{pricing.tierQuantity.toLocaleString('en-IN')} Cards</strong> ·{' '}
                    <strong className="text-orange-600">₹{pricing.finalTotal.toLocaleString('en-IN')}</strong>{' '}
                    (₹{pricing.unitPrice.toFixed(2)} / card)
                  </span>
                ) : null}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed mt-3.5">
                {card.description}
              </p>
              {isSpotUvCard && (
                <a
                  href="#pricing-guide"
                  className="mt-3 inline-flex text-sm font-bold text-orange-600 hover:text-orange-700"
                >
                  View pricing guide
                </a>
              )}
            </div>

            {isSpotUvCard && (
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    A focused gloss accent for your card
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Spot UV adds a clear, raised shine to selected artwork on the front, set against velvet lamination. Choose the 350 GSM or 400 GSM premium stock in print options.
                  </p>
                </div>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>• Keep the UV effect on the front side and use it to draw attention to key details.</li>
                  <li>• Extend background artwork through the bleed, while keeping important text and logos inside the safe area.</li>
                  <li>• Upload print-ready artwork or choose the custom-design request option below.</li>
                </ul>
                <p className="text-xs leading-relaxed text-slate-500">
                  For security, do not submit signatures or materials belonging to government bodies, banks, or financial institutions. Cash on Delivery may be available at checkout depending on cart eligibility.
                </p>
              </section>
            )}

            {/* ============================================================== */}
            {/* BRANCH A: EXACT FIXED QUANTITY PRICING TABLE                  */}
            {/* ============================================================== */}
            {!isCustomQuote && pricing && activeTier && (
              <>
                {/* Quantity Selection & Exact Pricing Table */}
                <div id="pricing-guide" className="space-y-3 scroll-mt-24">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                        Select Quantity &amp; Pricing
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Click any quantity below to update your total price and per-card rate immediately.
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {card.quantityTiers.length} quantity options
                    </span>
                  </div>

                  {/* Interactive Pricing Table */}
                  <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs">
                    <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <div className="col-span-5">Quantity / Notes</div>
                      <div className="col-span-3 text-right">Total Price</div>
                      <div className="col-span-4 text-right">Price Per Unit</div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {card.quantityTiers.map((tier) => {
                        const isSelected = tier.id === activeTier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => setSelectedTierId(tier.id)}
                            className={`w-full grid grid-cols-12 gap-2 items-center px-4 py-3 text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-orange-50/90 ring-1 ring-inset ring-orange-500'
                                : 'bg-white hover:bg-slate-50'
                            }`}
                          >
                            <div className="col-span-5 flex items-center gap-2.5 flex-wrap">
                              <span
                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'border-orange-600 bg-orange-600 text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              <span
                                className={`text-sm tabular-nums ${
                                  isSelected ? 'font-extrabold text-slate-950' : 'font-bold text-slate-800'
                                }`}
                              >
                                {tier.quantity.toLocaleString('en-IN')} Cards
                              </span>
                              {tier.isRecommended && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-orange-600 text-white text-[10px] font-extrabold uppercase tracking-wide">
                                  Recommended
                                </span>
                              )}
                              {isSelected && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wide">
                                  Selected
                                </span>
                              )}
                              {!isSelected && !tier.isRecommended && (
                                <span className="text-[11px] text-slate-400">—</span>
                              )}
                            </div>

                            <div
                              className={`col-span-3 text-right text-sm tabular-nums ${
                                isSelected ? 'font-black text-orange-600' : 'font-extrabold text-slate-900'
                              }`}
                            >
                              ₹{tier.totalPrice.toLocaleString('en-IN')}
                            </div>

                            <div className="col-span-4 text-right text-xs font-semibold text-slate-600 tabular-nums">
                              ₹{tier.pricePerUnit.toFixed(2)} / card
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Selected Price Summary Banner */}
                <div className="rounded-2xl border-2 border-orange-500/30 bg-orange-50/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700 block">
                      Selected Configuration Total
                    </span>
                    <div className="flex items-baseline gap-3 mt-1 flex-wrap">
                      <span className="text-3xl font-black text-slate-950 tabular-nums">
                        ₹{pricing.finalTotal.toLocaleString('en-IN')}
                      </span>
                      <span className="text-sm font-bold text-slate-700 tabular-nums">
                        ₹{pricing.unitPrice.toFixed(2)} per card
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {pricing.tierQuantity.toLocaleString('en-IN')} Cards
                      {pricing.optionsExtraTotal > 0
                        ? ` (Base ₹${pricing.tierBaseTotal.toLocaleString('en-IN')} + Upgrades ₹${pricing.optionsExtraTotal.toLocaleString('en-IN')})`
                        : ' · Exact tier rate applied'}
                      {pricing.discountAmount > 0
                        ? ` · Store discount -₹${pricing.discountAmount.toLocaleString('en-IN')}`
                        : ''}
                    </p>
                  </div>
                  <div className="text-left sm:text-right text-xs text-slate-600">
                    <span className="font-bold text-slate-900 block">
                      {selectedSize?.label}
                    </span>
                    <span>
                      {isSpotUvCard
                        ? `${selectedGsm?.label} · Spot UV (front only)`
                        : `${selectedGsm?.label} · ${selectedFinish?.label.split(' ')[0]} · ${selectedSide?.label.split(' ')[0]}`}
                    </span>
                  </div>
                </div>

                {/* Optional Print Specifications Drawer (Collapsible so pricing table stays front & center) */}
                <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowPrintOptions(!showPrintOptions)}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <SlidersHorizontal className="w-4 h-4 text-orange-600" />
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">
                          Customize Paper, GSM, Finish &amp; Printing Sides (Optional)
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Current: {selectedPaper?.label} · {selectedGsm?.label} · {selectedFinish?.label} · {selectedSide?.label}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        showPrintOptions ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showPrintOptions && (
                    <div className="p-5 pt-2 border-t border-slate-100 space-y-4">
                      {/* Size */}
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                          Size
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {card.availableSizes.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedSizeId(opt.id)}
                              className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                                selectedSize?.id === opt.id
                                  ? 'border-orange-600 bg-orange-50/50 font-bold text-slate-900'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span className="text-[11px] text-slate-500 tabular-nums">
                                {opt.extraPer100 > 0 ? `+₹${opt.extraPer100}/100` : 'Included'}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Paper Quality */}
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                          Paper Quality
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {card.paperQualities.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedPaperId(opt.id)}
                              className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                                selectedPaper?.id === opt.id
                                  ? 'border-orange-600 bg-orange-50/50 font-bold text-slate-900'
                                  : 'border-slate-200 text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span className="text-[11px] text-slate-500 tabular-nums">
                                {opt.extraPer100 > 0 ? `+₹${opt.extraPer100}/100` : 'Base'}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* GSM, Finish, Sides */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                            Paper GSM
                          </label>
                          <select
                            value={selectedGsm?.id || ''}
                            onChange={(e) => setSelectedGsmId(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
                          >
                            {card.gsmOptions.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label} {opt.extraPer100 > 0 ? `(+₹${opt.extraPer100}/100)` : '(Base)'}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                            Finish
                          </label>
                          <select
                            value={selectedFinish?.id || ''}
                            onChange={(e) => setSelectedFinishId(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
                          >
                            {card.finishes.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label} {opt.extraPer100 > 0 ? `(+₹${opt.extraPer100}/100)` : '(Included)'}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                            Printing Side
                          </label>
                          <select
                            value={selectedSide?.id || ''}
                            onChange={(e) => setSelectedSideId(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-white"
                          >
                            {card.printingSides.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label} {opt.extraPer100 > 0 ? `(+₹${opt.extraPer100}/100)` : '(Included)'}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Upload Your Design & Request Custom Design Section */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      Upload Your Design
                    </span>
                    <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDesignMode('upload');
                          setUploadError(null);
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                          designMode === 'upload'
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Upload Your Design
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDesignMode('custom-request');
                          setUploadError(null);
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                          designMode === 'custom-request'
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Request Custom Design
                      </button>
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.svg,.ai,.eps"
                    onChange={handleStandardFileChange}
                    className="hidden"
                  />

                  {designMode === 'upload' ? (
                    !uploadedFile ? (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-slate-300 hover:border-orange-500 bg-white rounded-xl p-5 flex items-center justify-center gap-3.5 transition-colors group cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <span className="text-sm font-bold text-slate-900 block">
                            Upload Your Design (PDF, JPG, PNG, SVG, AI, EPS)
                          </span>
                          <span className="text-xs text-slate-500">
                            Max 25 MB · Saved automatically with your order
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {uploadedFile.isImage && uploadedFile.dataUrl ? (
                            <img
                              src={uploadedFile.dataUrl}
                              alt={uploadedFile.name}
                              className="w-14 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-11 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {uploadedFile.name}
                            </p>
                            <p className="text-[11px] text-emerald-700 font-semibold mt-0.5 flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              <span>Uploaded ({uploadedFile.size}) · Saved with order</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-orange-500 text-xs font-bold text-slate-700 hover:text-orange-600 transition-colors"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Replace File</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setUploadedFile(null)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors"
                            aria-label="Remove uploaded file"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                      <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-orange-600" />
                        <span>Describe your card details for our design studio</span>
                      </p>
                      <textarea
                        rows={3}
                        value={designBrief}
                        onChange={(e) => setDesignBrief(e.target.value)}
                        placeholder="Share name, designation, company, phone, email, brand colors, and style preferences..."
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500 bg-slate-50/50 focus:bg-white"
                      />
                    </div>
                  )}

                  {uploadError && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{uploadError}</span>
                    </div>
                  )}
                </div>

                {/* Toast & Primary Purchase CTAs */}
                {actionToast && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{actionToast}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handlePurchaseAction(false)}
                    className="w-full py-4 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>
                      Add to Cart · ₹{pricing.finalTotal.toLocaleString('en-IN')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePurchaseAction(true)}
                    className="w-full py-4 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-md shadow-orange-600/20 cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Buy Now</span>
                  </button>
                </div>
              </>
            )}

            {/* ============================================================== */}
            {/* BRANCH B: CUSTOM SHAPE VISITING CARDS (Price: Depends on design) */}
            {/* ============================================================== */}
            {isCustomQuote && (
              <div className="space-y-6">
                {/* Explicit Non-Fixed Pricing Banner */}
                <div className="rounded-2xl border-2 border-orange-500/30 bg-orange-50/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700 block">
                      Custom Die-Cut Pricing
                    </span>
                    <p className="text-2xl font-black text-slate-950 mt-1">
                      Price: Depends on design
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Admin-approved custom pricing based on your exact contour die-line, paper stock, and quantity.
                    </p>
                  </div>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                </div>

                {/* 1. Custom Shape Selection */}
                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-900 block">
                    1. Select Custom Shape Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {CUSTOM_SHAPE_PRESETS.map((shape) => {
                      const active = customShapeChoice === shape;
                      return (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => setCustomShapeChoice(shape)}
                          className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'border-orange-600 bg-orange-50/70 text-slate-950 ring-2 ring-orange-500/15'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {shape}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Estimated Quantity & Stock Preferences */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1.5">
                      Estimated Quantity
                    </label>
                    <select
                      value={customShapeQty}
                      onChange={(e) => setCustomShapeQty(Number(e.target.value))}
                      className="w-full px-3 py-2.5 text-xs font-bold border border-slate-200 rounded-xl bg-white"
                    >
                      {[100, 200, 300, 500, 1000, 1500, 2000, 5000].map((q) => (
                        <option key={q} value={q}>
                          {q.toLocaleString('en-IN')} Cards
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1.5">
                      Paper GSM
                    </label>
                    <select
                      value={selectedGsm?.id || ''}
                      onChange={(e) => setSelectedGsmId(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs font-bold border border-slate-200 rounded-xl bg-white"
                    >
                      {card.gsmOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-1.5">
                      Finish
                    </label>
                    <select
                      value={selectedFinish?.id || ''}
                      onChange={(e) => setSelectedFinishId(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs font-bold border border-slate-200 rounded-xl bg-white"
                    >
                      {card.finishes.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. Dual Upload: Reference Design + Print-Ready Artwork */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Upload Reference Design */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                    <span className="text-xs font-bold text-slate-900 block">
                      Upload Your Reference Design
                    </span>
                    <input
                      ref={refInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.svg,.ai,.eps"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setQuoteError(null);
                        readUploadedFile(file, setRefFile, setQuoteError);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    {!refFile ? (
                      <button
                        type="button"
                        onClick={() => refInputRef.current?.click()}
                        className="w-full py-4 px-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-orange-500 bg-white text-xs font-bold text-slate-700 flex flex-col items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-orange-600" />
                        <span>Upload Sketch / Shape Ref</span>
                        <span className="text-[10px] font-normal text-slate-400">
                          JPG, PNG, PDF, SVG
                        </span>
                      </button>
                    ) : (
                      <div className="bg-white p-3 rounded-xl border border-emerald-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{refFile.name}</p>
                          <p className="text-[10px] text-emerald-700 font-semibold">{refFile.size}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => refInputRef.current?.click()}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-orange-600"
                            title="Replace reference file"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRefFile(null)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600"
                            title="Remove reference file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Upload Print-Ready Artwork */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                    <span className="text-xs font-bold text-slate-900 block">
                      Upload Print-Ready Artwork
                    </span>
                    <input
                      ref={artworkInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.svg,.ai,.eps"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setQuoteError(null);
                        readUploadedFile(file, setPrintArtworkFile, setQuoteError);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    {!printArtworkFile ? (
                      <button
                        type="button"
                        onClick={() => artworkInputRef.current?.click()}
                        className="w-full py-4 px-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-orange-500 bg-white text-xs font-bold text-slate-700 flex flex-col items-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-4 h-4 text-orange-600" />
                        <span>Upload Vector / Print File</span>
                        <span className="text-[10px] font-normal text-slate-400">
                          PDF, AI, EPS, SVG, PNG
                        </span>
                      </button>
                    ) : (
                      <div className="bg-white p-3 rounded-xl border border-emerald-200 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {printArtworkFile.name}
                          </p>
                          <p className="text-[10px] text-emerald-700 font-semibold">
                            {printArtworkFile.size}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => artworkInputRef.current?.click()}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-orange-600"
                            title="Replace print artwork"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintArtworkFile(null)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600"
                            title="Remove print artwork"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Request a Custom Quotation Form */}
                <form
                  onSubmit={handleCustomQuoteSubmit}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs"
                >
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Request a Custom Quotation
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Our print engineers review your shape &amp; artwork and send an admin-approved custom price quote.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={quoteName}
                        onChange={(e) => setQuoteName(e.target.value)}
                        placeholder="e.g. Vikram Rao"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Company Name</label>
                      <input
                        type="text"
                        value={quoteCompany}
                        onChange={(e) => setQuoteCompany(e.target.value)}
                        placeholder="e.g. Apex Studio"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        value={quoteEmail}
                        onChange={(e) => setQuoteEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Phone / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={quotePhone}
                        onChange={(e) => setQuotePhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-semibold text-slate-700 block mb-1">
                        Shape Dimensions &amp; Design Notes
                      </label>
                      <textarea
                        rows={2}
                        value={quoteNotes}
                        onChange={(e) => setQuoteNotes(e.target.value)}
                        placeholder="Describe exact cut contour, special foil/spot UV needs, or target delivery date..."
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  {quoteError && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{quoteError}</span>
                    </div>
                  )}

                  {quoteSuccessId && (
                    <div className="flex items-start gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        Custom quotation request received ({quoteSuccessId})! Our print team will review your files and share your admin-approved pricing shortly.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="submit"
                      className="w-full py-3.5 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-md shadow-orange-600/20 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Request Custom Quotation</span>
                    </button>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp Enquiry</span>
                    </a>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Customer Reviews & Ratings Section */}
      <section className="border-t border-slate-100 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-left">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Verified Print Reviews
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                Customer Reviews &amp; Ratings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowReviewForm(!showReviewForm);
                setReviewSubmitted(false);
              }}
              className="self-start sm:self-auto px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-orange-500 hover:text-orange-600 text-xs font-bold text-slate-800 transition-colors"
            >
              {showReviewForm ? 'Close Review Form' : 'Write a Review'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-6 h-fit">
              {card.reviewsCount > 0 ? (
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-black text-slate-900 tabular-nums">
                    {card.rating.toFixed(1)}
                  </span>
                  <div>
                    <OrangeStarRating rating={card.rating} size="md" />
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      Based on {card.reviewsCount.toLocaleString('en-IN')} verified ratings
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No verified ratings yet.</p>
              )}

              {card.reviewsCount > 0 && !isSpotUvCard && (
                <div className="mt-5 space-y-2 text-xs">
                  {[
                    { stars: 5, pct: 72 },
                    { stars: 4, pct: 18 },
                    { stars: 3, pct: 6 },
                    { stars: 2, pct: 3 },
                    { stars: 1, pct: 1 },
                  ].map((row) => (
                    <div key={row.stars} className="flex items-center gap-2.5">
                      <span className="w-10 text-slate-600 font-semibold tabular-nums">
                        {row.stars} star
                      </span>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-500 tabular-nums">{row.pct}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-8 space-y-4">
              {reviewSubmitted && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Thank you! Your review has been published to this product.</span>
                </div>
              )}

              {showReviewForm && (
                <form
                  onSubmit={handleSubmitReview}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                >
                  <h3 className="text-sm font-bold text-slate-900">
                    Share your experience with {card.name}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={reviewAuthor}
                        onChange={(e) => setReviewAuthor(e.target.value)}
                        placeholder="e.g. Priya Sharma"
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Company / Studio (Optional)
                      </label>
                      <input
                        type="text"
                        value={reviewCompany}
                        onChange={(e) => setReviewCompany(e.target.value)}
                        placeholder="e.g. Horizon Design Co."
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1.5">
                      Rating
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= reviewRating
                                ? 'text-orange-500 fill-orange-500'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      Review Comment *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How did the print sharpness, paper thickness, and delivery turn out?"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                    >
                      Submit Review
                    </button>
                  </div>
                </form>
              )}

              {card.reviews.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                  Be the first to share a detailed review for {card.name}.
                </div>
              ) : (
                card.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-slate-900">{rev.author}</span>
                        {rev.company && (
                          <span className="text-xs text-slate-500 ml-2">· {rev.company}</span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums">{rev.date}</span>
                    </div>
                    <OrangeStarRating rating={rev.rating} size="sm" />
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Explore Other Visiting Card Shapes */}
      {otherCards.length > 0 && (
        <section className="border-t border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-left">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Explore Other Visiting Card Styles
              </h2>
              <button
                type="button"
                onClick={onBack}
                className="text-xs font-bold text-orange-600 hover:text-orange-700"
              >
                View All Visiting Cards →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {otherCards.map((other) => {
                const otherStart = other.quantityTiers[0]?.totalPrice ?? other.startingPrice;
                const otherUnit = other.quantityTiers[0]?.pricePerUnit ?? other.pricePerUnit;
                return (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => onSelectOtherCard(other)}
                    className="group text-left bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all"
                  >
                    <div className="relative aspect-[4/3] bg-slate-50 overflow-hidden">
                      <VisitingCardVisual card={other} imgClassName="group-hover:scale-105" />
                      {other.isNew && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-orange-600 text-white text-[10px] font-extrabold uppercase">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                        {other.name}
                      </h3>
                      <div className="mt-1.5">
                        <OrangeStarRating rating={other.rating} reviewsCount={other.reviewsCount} />
                      </div>
                      {other.pricingMode === 'custom_quote' ? (
                        <p className="text-xs font-bold text-orange-600 mt-2">
                          Price: Depends on design
                        </p>
                      ) : (
                        <p className="text-xs text-slate-600 mt-2 tabular-nums">
                          Starting at <strong className="text-slate-900">₹{otherStart}</strong> · ₹{otherUnit.toFixed(2)}/unit
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Image Zoom Lightbox Modal */}
      {lightboxOpen && activeImageUrl && (
        <div
          onClick={() => {
            setLightboxOpen(false);
            setLightboxZoomed(false);
          }}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">{card.name}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxZoomed(!lightboxZoomed)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" />
                      <span>Reset Zoom</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Zoom 2×</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxOpen(false);
                    setLightboxZoomed(false);
                  }}
                  className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Close zoom modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="relative bg-slate-50 overflow-auto max-h-[75vh] flex items-center justify-center p-4">
              <img
                src={activeImageUrl}
                alt={card.name}
                referrerPolicy="no-referrer"
                onClick={() => setLightboxZoomed(!lightboxZoomed)}
                className={`rounded-xl transition-transform duration-300 ${
                  lightboxZoomed
                    ? 'scale-150 cursor-zoom-out'
                    : 'max-h-[65vh] object-contain cursor-zoom-in'
                }`}
              />
            </div>

            {card.images.length > 1 && (
              <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-center gap-2.5 bg-white">
                {card.images.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveImageIdx(idx);
                      setLightboxZoomed(false);
                    }}
                    className={`w-16 h-12 rounded-lg overflow-hidden border-2 ${
                      activeImageIdx === idx ? 'border-orange-600' : 'border-slate-200 opacity-75'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`View ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VisitingCardDetailPage;
