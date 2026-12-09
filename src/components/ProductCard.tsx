import { useState } from 'react';
import { Heart, Eye, ShoppingCart, Sparkles, Star } from 'lucide-react';
import { Product } from '../types';
import { handleProductImageError } from '../utils/productImage';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number, selectedColor: string, customLogo?: string) => void;
  onOpenQuickView: (product: Product) => void;
  onOpenProductDetail?: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isInWishlist: boolean;
  onOpenBulkQuote: (product: Product) => void;
}

export default function ProductCard({
  product,
  onAddToCart,
  onOpenQuickView,
  onOpenProductDetail,
  onToggleWishlist,
  isInWishlist,
  onOpenBulkQuote,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || '');
  const [hoverImage, setHoverImage] = useState(product.images[0]);
  const isMarketingPoster = product.subCategory === 'posters';
  const isQuoteRequired = product.availabilityStatus === 'quote_required';

  // Find HEX code for selected color
  const activeColorHex = product.colors.find(c => c.name === selectedColor)?.hex || '#ccc';

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 hover:border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden relative p-3">
      
      {/* Absolute Badges */}
      <div className="absolute top-5 left-5 z-10 flex flex-col gap-1.5 pointer-events-none">
        {product.isBestSeller && (
          <span className="px-2.5 py-0.5 bg-slate-900 text-white text-[9px] font-bold rounded-full tracking-wider uppercase flex items-center gap-0.5 shadow-sm">
            <Sparkles className="w-2.5 h-2.5 text-orange-400" /> Best Seller
          </span>
        )}
        {product.isTrending && (
          <span className="px-2.5 py-0.5 bg-orange-500 text-white text-[9px] font-bold rounded-full tracking-wider uppercase flex items-center gap-0.5 shadow-sm animate-pulse">
            Trending
          </span>
        )}
      </div>

      {/* Wishlist Heart Toggle */}
      <button
        onClick={() => onToggleWishlist(product)}
        className={`absolute top-5 right-5 z-10 p-2 rounded-full border shadow-sm transition-all bg-white hover:scale-110 active:scale-95 ${
          isInWishlist 
            ? 'border-red-100 text-red-500 bg-red-50' 
            : 'border-slate-100 text-slate-400 hover:text-red-500'
        }`}
        title={isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
      </button>

      {/* Product Image Section */}
      <div 
        onClick={() => (onOpenProductDetail ? onOpenProductDetail(product) : onOpenQuickView(product))}
        className="w-full aspect-square rounded-xl bg-slate-50 overflow-hidden relative mb-4 cursor-pointer"
      >
        {hoverImage && (
          <img
            src={hoverImage}
            alt={product.name}
            className={`w-full h-full ${
              product.id === 'mkt-signage-standees-03' ||
              product.id === 'mkt-standee-02' ||
              product.id === 'mkt-tent-cards-01' ||
              isMarketingPoster
                ? 'object-contain'
                : 'object-cover'
            } group-hover:scale-105 transition-transform duration-500`}
            referrerPolicy="no-referrer"
            onError={handleProductImageError}
          />
        )}

        {/* Quick Hover Layer (Quick View button) */}
        <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onOpenQuickView(product);
            }}
            className="p-3 bg-white hover:bg-slate-50 text-slate-900 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center cursor-pointer"
            title="Quick View Product Details"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Specs Panel */}
      <div className="px-1 text-left flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1">
            <span>{product.category}</span>
            {product.reviewsCount > 0 && (
              <div className="flex items-center gap-0.5 text-orange-500">
                <Star className="w-3 h-3 fill-current" />
                <span>{product.rating}</span>
              </div>
            )}
          </div>

          {/* Product Name */}
          <h3 
            onClick={() => (onOpenProductDetail ? onOpenProductDetail(product) : onOpenQuickView(product))}
            className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors tracking-tight line-clamp-1 mb-2 cursor-pointer"
            title={product.name}
          >
            {product.name}
          </h3>

          {/* Color Swatches */}
          {product.colors.length > 1 && (
            <div className="flex items-center gap-1.5 mb-3">
              {product.colors.map((col) => (
                <button
                  key={col.name}
                  onClick={() => {
                    setSelectedColor(col.name);
                    // Swap to alternative hover image if we have multiple
                    if (product.images.length > 1) {
                      setHoverImage(product.colors.indexOf(col) % 2 === 0 ? product.images[0] : product.images[1]);
                    }
                  }}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    selectedColor === col.name 
                      ? 'ring-2 ring-slate-900 ring-offset-1 scale-110' 
                      : 'border-slate-200 hover:scale-105'
                  }`}
                  style={{ backgroundColor: col.hex }}
                  title={col.name}
                />
              ))}
              <span className="text-[10px] text-slate-400 font-medium ml-1">
                {selectedColor}
              </span>
            </div>
          )}
        </div>

        {/* Pricing & Cart/Quote CTAs */}
        <div>
          {/* Price Tag */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-base font-extrabold text-slate-950">
              {isQuoteRequired ? 'Price on request' : `₹${product.price}`}
            </span>
            {!isQuoteRequired && product.mrp > product.price && (
              <>
                <span className="text-xs text-slate-400 line-through font-light">
                  ₹{product.mrp}
                </span>
                <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.2 rounded">
                  {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          {/* Bulk Offer pricing table header */}
          {!isQuoteRequired && product.bulkPricing.length > 0 && (
            <div className="bg-slate-50 rounded-lg p-2 mb-4 border border-slate-100">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mb-1">
                <span>Bulk Qty</span>
                <span>Rate Per Unit</span>
              </div>
              <div className="flex justify-between items-center text-[11px] font-bold text-slate-800">
                <span>{product.bulkPricing[0].minQty}+ Units</span>
                <span className="text-orange-600">₹{product.bulkPricing[0].pricePerUnit}</span>
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className={`grid ${isQuoteRequired ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
            {isQuoteRequired ? (
              <button
                onClick={() => onOpenBulkQuote(product)}
                className="py-2 px-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Request a Quote</span>
              </button>
            ) : (
              <button
                onClick={() =>
                  isMarketingPoster
                    ? (onOpenProductDetail ? onOpenProductDetail(product) : onOpenQuickView(product))
                    : onAddToCart(product, 50, selectedColor)
                }
                className="py-2 px-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                {isMarketingPoster ? <Eye className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                <span>{isMarketingPoster ? 'Customize' : 'Add to Cart'}</span>
              </button>
            )}
            {!isQuoteRequired && (
            <button
              onClick={() => onOpenBulkQuote(product)}
              className="py-2 px-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>Get Quote</span>
            </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
