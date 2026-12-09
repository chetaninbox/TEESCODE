import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  Star,
  ChevronRight,
  SlidersHorizontal,
  ArrowRight,
  Upload,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { VisitingCardProduct } from '../types';
import { applySEOToDocument } from '../utils/seoUtils';

interface VisitingCardsPageProps {
  cards: VisitingCardProduct[];
  wishlistIds: string[];
  onSelectCard: (card: VisitingCardProduct) => void;
  onToggleWishlist: (card: VisitingCardProduct) => void;
  onNavigateHome: () => void;
  onNavigateAllProducts: () => void;
  onOpenBulkQuote: () => void;
}

/**
 * Reusable studio visual for any Visiting Card product.
 * Displays real mockup photography when available, and renders a crisp
 * multi-shape die-cut studio composition for Custom Shape Visiting Cards
 * when no custom image URL has been attached yet.
 */
export const VisitingCardVisual: React.FC<{
  card: VisitingCardProduct;
  imageIndex?: number;
  className?: string;
  imgClassName?: string;
}> = ({ card, imageIndex = 0, className = '', imgClassName = '' }) => {
  const activeImage = card.images && card.images.length > 0 ? card.images[imageIndex] || card.images[0] : null;

  if (activeImage) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={activeImage}
          alt={`${card.name} visiting card mockup`}
          referrerPolicy="no-referrer"
          className={`w-full h-full ${card.id === 'vc-finish-spot-uv' ? 'object-contain' : 'object-cover'} transition-transform duration-500 ease-out ${imgClassName}`}
        />
      </div>
    );
  }

  // Bespoke studio die-cut composition for Custom Shape Visiting Cards (or empty image fallback)
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-slate-100 via-stone-50 to-orange-50/40 flex items-center justify-center p-6 ${className}`}
    >
      {/* Subtle cutting-mat registration grid */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle, #94a3b8 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />
      {/* Multi-shape die-cut cards studio layout */}
      <svg
        viewBox="0 0 360 250"
        className="relative z-10 w-full h-full max-w-[300px] drop-shadow-md transition-transform duration-500 ease-out group-hover:scale-105"
        role="img"
        aria-label={`${card.name} custom die-cut shapes preview`}
      >
        <defs>
          <linearGradient id="vcObsidian" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="vcCopper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <filter id="cardShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#0f172a" floodOpacity="0.14" />
          </filter>
        </defs>

        {/* Hexagon Die-Cut Card (back left) */}
        <g transform="translate(30, 34) rotate(-6)" filter="url(#cardShadow)">
          <polygon
            points="65,4 126,38 126,106 65,140 4,106 4,38"
            fill="#ffffff"
            stroke="#e2e8f0"
            strokeWidth="1.5"
          />
          <polygon
            points="65,14 116,43 116,101 65,130 14,101 14,43"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text x="65" y="66" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800" letterSpacing="1.6">
            HEXAGON
          </text>
          <text x="65" y="83" textAnchor="middle" fill="#64748b" fontSize="8" fontWeight="600">
            DIE-CUT 400 GSM
          </text>
          <circle cx="65" cy="100" r="5" fill="url(#vcCopper)" />
        </g>

        {/* Arch Silhouette Card (center foreground) */}
        <g transform="translate(115, 22)" filter="url(#cardShadow)">
          <path
            d="M 10,178 L 10,68 A 60,60 0 0 1 130,68 L 130,178 Z"
            fill="url(#vcObsidian)"
          />
          <path
            d="M 18,170 L 18,68 A 52,52 0 0 1 122,68 L 122,170 Z"
            fill="none"
            stroke="#f97316"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <circle cx="70" cy="68" r="14" fill="url(#vcCopper)" />
          <path d="M 65 68 L 70 62 L 75 68 L 70 74 Z" fill="#ffffff" />
          <text x="70" y="110" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800" letterSpacing="2">
            teescode.store
          </text>
          <text x="70" y="126" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontWeight="600" letterSpacing="1.2">
            BESPOKE DIE-LINE
          </text>
          <rect x="44" y="142" width="52" height="2.5" rx="1.25" fill="#f97316" />
        </g>

        {/* Shield / Ticket Stub Card (right) */}
        <g transform="translate(232, 74) rotate(7)" filter="url(#cardShadow)">
          <path
            d="M 10,8 L 96,8 L 96,74 C 96,104 53,126 53,126 C 53,126 10,104 10,74 Z"
            fill="#fff7ed"
            stroke="#fed7aa"
            strokeWidth="1.5"
          />
          <text x="53" y="54" textAnchor="middle" fill="#ea580c" fontSize="10" fontWeight="800" letterSpacing="1.2">
            CUSTOM
          </text>
          <text x="53" y="69" textAnchor="middle" fill="#9a3412" fontSize="8" fontWeight="700">
            CONTOUR
          </text>
          <line x1="32" y1="84" x2="74" y2="84" stroke="#fdba74" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Renders 5 crisp orange stars supporting fractional fill (e.g., 4.3, 4.7).
 */
export const OrangeStarRating: React.FC<{
  rating: number;
  reviewsCount?: number;
  size?: 'sm' | 'md';
}> = ({ rating, reviewsCount, size = 'sm' }) => {
  if (reviewsCount === 0) {
    return <span className="text-xs text-slate-500">No reviews yet</span>;
  }

  const starSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const fillPercent = Math.max(0, Math.min(100, (rating - (star - 1)) * 100));
          return (
            <span key={star} className={`relative inline-block ${starSize}`}>
              <Star className={`${starSize} text-slate-200 fill-slate-200`} />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star className={`${starSize} text-orange-500 fill-orange-500`} />
              </span>
            </span>
          );
        })}
      </div>
      <span className="text-xs font-bold text-slate-800 tabular-nums">
        {rating.toFixed(1)}
      </span>
      {typeof reviewsCount === 'number' && (
        <span className="text-xs text-slate-500 tabular-nums">
          ({reviewsCount.toLocaleString('en-IN')})
        </span>
      )}
    </div>
  );
};

export const VisitingCardsPage: React.FC<VisitingCardsPageProps> = ({
  cards,
  wishlistIds,
  onSelectCard,
  onToggleWishlist,
  onNavigateHome,
  onNavigateAllProducts,
  onOpenBulkQuote,
}) => {
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating'>('popular');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applySEOToDocument({
      title: 'Visiting Cards — Shapes & Finishes | teescode.store',
      description:
        'Shop custom visiting cards in eight signature shapes and specialty finishes, including Spot UV. Choose a quantity tier and upload print-ready artwork.',
      canonicalUrl: 'https://teescode.store/visiting-cards',
      ogTitle: 'Visiting Cards | Shapes & Finishes — teescode.store',
      ogDescription:
        'Premium 300–400 GSM visiting card printing in India. Upload your print-ready PDF/PNG/JPG or request custom design.',
    });
  }, []);

  const sortedCards = useMemo(() => {
    const enabledList = cards.filter((c) => c.enabled !== false);
    const getSortPrice = (c: VisitingCardProduct) => {
      if (c.pricingMode === 'custom_quote') return Number.MAX_SAFE_INTEGER;
      return c.quantityTiers[0]?.totalPrice ?? c.startingPrice;
    };
    if (sortBy === 'price-asc') {
      return [...enabledList].sort((a, b) => getSortPrice(a) - getSortPrice(b));
    }
    if (sortBy === 'price-desc') {
      return [...enabledList].sort((a, b) => {
        const pa = a.pricingMode === 'custom_quote' ? -1 : getSortPrice(a);
        const pb = b.pricingMode === 'custom_quote' ? -1 : getSortPrice(b);
        return pb - pa;
      });
    }
    if (sortBy === 'rating') {
      return [...enabledList].sort((a, b) => b.rating - a.rating);
    }
    return enabledList;
  }, [cards, sortBy]);

  return (
    <div className="bg-white min-h-screen text-slate-900">
      {/* Compact Breadcrumb & Editorial Category Header */}
      <section className="border-b border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-slate-500 mb-5"
          >
            <button
              onClick={onNavigateHome}
              className="hover:text-orange-600 transition-colors font-medium"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <button
              onClick={onNavigateAllProducts}
              className="hover:text-orange-600 transition-colors font-medium"
            >
              Products
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-slate-900 font-semibold">Visiting Cards</span>
          </nav>

          {/* Main Heading Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-orange-600 mb-2">
                Visiting Cards Collection
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Choose a Card Shape or Finish.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
                Browse signature card shapes and specialty finishes. Open a style to view quantity pricing, choose print options, upload artwork, and order online.
              </p>
            </div>

            {/* Clean Sort Controls */}
            <div className="flex items-center gap-3 self-start md:self-end shrink-0">
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {sortedCards.length} {sortedCards.length === 1 ? 'Style' : 'Styles'}
              </span>
              <div className="h-4 w-px bg-slate-200" />
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                <label htmlFor="vc-sort-select" className="sr-only">
                  Sort visiting cards
                </label>
                <select
                  id="vc-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
                >
                  <option value="popular">Featured Order</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Responsive 8-Card Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        {sortedCards.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-slate-200 rounded-2xl">
            <p className="text-base font-bold text-slate-800">No visiting card styles available</p>
            <p className="text-sm text-slate-500 mt-1">
              Enable or add visiting card products from the Admin Panel to display them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sortedCards.map((card) => {
              const isWishlisted = wishlistIds.includes(card.id);
              const isCustomQuote = card.pricingMode === 'custom_quote';
              const firstTier = card.quantityTiers[0];
              const baseStartPrice = firstTier ? firstTier.totalPrice : card.startingPrice;
              const basePerUnit = firstTier ? firstTier.pricePerUnit : card.pricePerUnit;
              const baseQty = firstTier ? firstTier.quantity : 100;
              const hasDiscount = !isCustomQuote && (card.discountPercent || 0) > 0;
              const effectiveStartingPrice = hasDiscount
                ? Math.round(baseStartPrice * (1 - (card.discountPercent || 0) / 100))
                : baseStartPrice;
              const effectivePerUnit = hasDiscount
                ? Number((effectiveStartingPrice / baseQty).toFixed(2))
                : basePerUnit;

              return (
                <article
                  key={card.id}
                  onClick={() => onSelectCard(card)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCard(card);
                    }
                  }}
                  className="group relative bg-white border border-slate-200/80 rounded-2xl overflow-hidden flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {/* Product Mockup Visual Area */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50">
                    <VisitingCardVisual
                      card={card}
                      imgClassName="group-hover:scale-105"
                    />

                    {/* NEW Badge (e.g., Custom Shape Visiting Cards) */}
                    {card.isNew && (
                      <span className="absolute top-3 left-3 z-20 inline-flex items-center px-2.5 py-1 rounded-md bg-orange-600 text-white text-[11px] font-extrabold tracking-wider uppercase shadow-sm">
                        NEW
                      </span>
                    )}

                    {/* Optional Admin Discount Badge */}
                    {hasDiscount && (
                      <span
                        className={`absolute ${
                          card.isNew ? 'top-11' : 'top-3'
                        } left-3 z-20 inline-flex items-center px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold tracking-wide`}
                      >
                        {card.discountPercent}% OFF
                      </span>
                    )}

                    {/* Wishlist Heart Icon */}
                    <button
                      type="button"
                      aria-label={
                        isWishlisted
                          ? `Remove ${card.name} from wishlist`
                          : `Add ${card.name} to wishlist`
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(card);
                      }}
                      className={`absolute top-3 right-3 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm ${
                        isWishlisted
                          ? 'bg-rose-500 text-white scale-105'
                          : 'bg-white/95 text-slate-600 hover:text-rose-500 hover:bg-white'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>

                  {/* Card Details Body */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between text-left">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors leading-snug">
                        {card.name}
                      </h2>

                      {/* Orange Star Rating & Review Count */}
                      <div className="mt-2">
                        <OrangeStarRating
                          rating={card.rating}
                          reviewsCount={card.reviewsCount}
                          size="sm"
                        />
                      </div>
                    </div>

                    {/* Pricing Block */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100">
                      {isCustomQuote ? (
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            Price: Depends on design
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <p className="text-xs font-medium text-slate-500">
                              Admin-approved custom quote
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 group-hover:translate-x-0.5 transition-transform shrink-0">
                              Get Quote
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="text-xs text-slate-500 font-medium">
                              {baseQty} starting at
                            </span>
                            <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                              ₹{effectiveStartingPrice.toLocaleString('en-IN')}
                            </span>
                            {hasDiscount && (
                              <span className="text-xs text-slate-400 line-through tabular-nums">
                                ₹{baseStartPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>

                          <div className="mt-1 flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-600 tabular-nums">
                              ₹{effectivePerUnit.toFixed(2)} / unit
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 group-hover:translate-x-0.5 transition-transform">
                              Select Qty
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Clean Value Proposition Strip (Print House Trust & Bulk Inquiry) */}
      <section className="border-t border-slate-100 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/70 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Upload Print-Ready Artwork</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Attach PDF, JPG, PNG, SVG, or vector files directly on any product page with free pre-press bleed &amp; resolution check.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/70 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Need a Designer? We Got You</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Select &ldquo;Request Custom Design&rdquo; inside any card configurator and our studio will craft a brand-aligned proof.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/70 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">GST Invoice &amp; Pan-India Dispatch</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Automatic volume pricing up to 40% off for corporate teams, complete with GST billing and protective hard-case boxes.
                </p>
              </div>
            </div>
          </div>

          {/* Enterprise / Multi-Employee Bulk Card Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-orange-400 text-xs font-bold uppercase tracking-wider mb-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Corporate Team Orders</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Ordering visiting cards for 10+ employees or multiple branches?
              </h3>
              <p className="text-sm text-slate-300 mt-1.5">
                Share a single Excel sheet of team names and designations. We batch-print every individual name on consistent Pantone-calibrated stock.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBulkQuote}
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold transition-colors shadow-lg shadow-orange-600/20"
            >
              <span>Request Team Quote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VisitingCardsPage;
