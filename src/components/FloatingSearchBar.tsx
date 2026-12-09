import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, X, ArrowRight, CornerDownLeft, Sparkles, 
  TrendingUp, Star, ChevronRight, History, Layers, Shirt,
  ShoppingBag, Printer, Gift, FileText, PackageCheck
} from 'lucide-react';
import { Product, Category } from '../types';
import { CATEGORIES, PRODUCTS } from '../data';
import { handleProductImageError } from '../utils/productImage';

const STOREFRONT_PRODUCTS = PRODUCTS.filter(
  (product) =>
    product.id !== 'mkt-signage-standees-03' &&
    product.id !== 'mkt-custom-posters-01'
);

interface FloatingSearchBarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (categoryId: string) => void;
  onSearchSubmit: (query: string) => void;
}

const TRENDING_KEYWORDS = [
  'Custom Polo T-Shirts',
  'Welcome Onboarding Kit',
  'Stainless Steel Flask',
  'Magnetic Employee Badges',
  'Cotton Canvas Tote Bag',
  'Visiting Cards & Letterheads',
  'Executive Notebooks',
  'Promo Pen Sets',
];

export default function FloatingSearchBar({
  isOpen,
  onClose,
  onSelectProduct,
  onSelectCategory,
  onSearchSubmit,
}: FloatingSearchBarProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('brandora_recent_searches');
      return saved ? JSON.parse(saved) : ['Polo T-Shirts', 'Welcome Kit', 'Badges'];
    } catch {
      return ['Polo T-Shirts', 'Welcome Kit', 'Badges'];
    }
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Global keydown listeners (Cmd+K / Ctrl+K and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open trigger handled outside
        }
      }
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Save recent search
  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    try {
      const updated = [trimmed, ...recentSearches.filter(s => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('brandora_recent_searches', JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  const removeRecentSearch = (e: React.MouseEvent, term: string) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== term);
    setRecentSearches(updated);
    try {
      localStorage.setItem('brandora_recent_searches', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Filter Categories matching query
  const matchingCategories = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return CATEGORIES.filter(cat => {
      const nameMatch = cat.name.toLowerCase().includes(q);
      const idMatch = cat.id.toLowerCase().includes(q);
      // keyword heuristics for common searches
      const keywordMatch = 
        (q.includes('shirt') || q.includes('tshirt') || q.includes('tee') || q.includes('apparel') || q.includes('hoodie')) && cat.id === 'apparel' ||
        (q.includes('mug') || q.includes('cup') || q.includes('bottle') || q.includes('flask') || q.includes('drink')) && cat.id === 'merchandise' ||
        (q.includes('bag') || q.includes('tote') || q.includes('backpack')) && cat.id === 'bags' ||
        (q.includes('print') || q.includes('calendar') || q.includes('diary')) && cat.id === 'printing' ||
        (q.includes('card') || q.includes('visiting') || q.includes('rounded') || q.includes('oval') || q.includes('circle') || q.includes('leaf') || q.includes('square') || q.includes('custom shape')) && cat.id === 'visiting-cards' ||
        (q.includes('badge') || q.includes('pen') || q.includes('stationery')) && cat.id === 'stationery' ||
        (q.includes('brochure') || q.includes('flyer') || q.includes('pamphlet')) && cat.id === 'flyers' ||
        (q.includes('promo') || q.includes('speaker') || q.includes('powerbank') || q.includes('tech')) && cat.id === 'promotional' ||
        (q.includes('kit') || q.includes('gift') || q.includes('box') || q.includes('welcome')) && cat.id === 'kits';

      return nameMatch || idMatch || keywordMatch;
    }).map(cat => {
      // count matching products in this category
      const count = STOREFRONT_PRODUCTS.filter(p => {
        const pCat = p.category.toLowerCase();
        if (cat.id === 'apparel') return pCat.includes('apparel') || pCat.includes('t-shirt');
        if (cat.id === 'kits') return pCat.includes('kit') || pCat.includes('welcome');
        if (cat.id === 'merchandise') return pCat.includes('merchandise') || pCat.includes('drinkware');
        if (cat.id === 'stationery') return pCat.includes('stationery') || pCat.includes('desk') || pCat.includes('visiting');
        if (cat.id === 'printing') return pCat.includes('printing') || pCat.includes('marketing');
        if (cat.id === 'flyers') return pCat.includes('brochure') || pCat.includes('flyer');
        if (cat.id === 'promotional') return pCat.includes('promotional') || pCat.includes('tech');
        if (cat.id === 'bags') return pCat.includes('bag');
        return false;
      }).length;
      return { ...cat, productCount: count };
    });
  }, [query]);

  // Filter Products matching query
  const matchingProducts = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return STOREFRONT_PRODUCTS.filter(prod => {
      const nameMatch = prod.name.toLowerCase().includes(q);
      const catMatch = prod.category.toLowerCase().includes(q);
      const descMatch = prod.description.toLowerCase().includes(q);
      const featuresMatch = prod.features.some(f => f.toLowerCase().includes(q));
      return nameMatch || catMatch || descMatch || featuresMatch;
    }).slice(0, 6);
  }, [query]);

  // Total selectable items for keyboard arrow navigation
  const totalItems = matchingCategories.length + matchingProducts.length;

  // Handle keyboard navigation inside the floating bar
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (totalItems > 0 ? (prev + 1) % totalItems : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (totalItems > 0 ? (prev - 1 + totalItems) % totalItems : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (totalItems > 0) {
        if (selectedIndex < matchingCategories.length) {
          const selectedCat = matchingCategories[selectedIndex];
          handleCategoryClick(selectedCat.id);
        } else {
          const prodIndex = selectedIndex - matchingCategories.length;
          const selectedProd = matchingProducts[prodIndex];
          if (selectedProd) handleProductClick(selectedProd);
        }
      } else if (query.trim()) {
        handleFullSearchSubmit(query.trim());
      }
    }
  };

  const handleCategoryClick = (catId: string) => {
    saveRecentSearch(query || catId);
    onSelectCategory(catId);
    onClose();
  };

  const handleProductClick = (product: Product) => {
    saveRecentSearch(product.name);
    onSelectProduct(product);
    onClose();
  };

  const handleFullSearchSubmit = (searchTerm: string) => {
    if (!searchTerm.trim()) return;
    saveRecentSearch(searchTerm);
    onSearchSubmit(searchTerm.trim());
    onClose();
  };

  // Helper to highlight matching text
  const highlightMatch = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === highlight.toLowerCase() ? (
        <mark key={i} className="bg-orange-100 text-orange-950 font-bold px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shirt': return <Shirt className="w-4 h-4 text-orange-600" />;
      case 'ShoppingBag': return <ShoppingBag className="w-4 h-4 text-orange-600" />;
      case 'Printer': return <Printer className="w-4 h-4 text-orange-600" />;
      case 'Gift': return <Gift className="w-4 h-4 text-orange-600" />;
      case 'FileText': return <FileText className="w-4 h-4 text-orange-600" />;
      default: return <Layers className="w-4 h-4 text-orange-600" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 sm:px-6 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Floating Modal Card */}
      <div 
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[82vh] transition-all transform animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input Box */}
        <div className="relative flex items-center px-4 py-3.5 border-b border-slate-100 bg-white">
          <Search className="w-5 h-5 text-orange-500 shrink-0 ml-1" />
          
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search products, apparel, merchandise, stationery..."
            className="w-full pl-3 pr-20 py-1.5 text-base text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none font-medium"
          />

          <div className="flex items-center gap-1.5 absolute right-3">
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                title="Clear input"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="text-[11px] font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1"
            >
              <span>ESC</span>
            </button>
          </div>
        </div>

        {/* Scrollable Results Content */}
        <div 
          ref={resultsContainerRef}
          className="flex-1 overflow-y-auto divide-y divide-slate-100 text-left"
        >
          {/* STATE A: Has Query & Matches */}
          {query.trim().length > 0 && (matchingCategories.length > 0 || matchingProducts.length > 0) && (
            <div className="p-3 space-y-4">
              
              {/* Category Suggestions Section */}
              {matchingCategories.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-orange-500" />
                    <span>Suggested Categories ({matchingCategories.length})</span>
                  </div>

                  <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {matchingCategories.map((cat, idx) => {
                      const isSelected = selectedIndex === idx;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => handleCategoryClick(cat.id)}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                            isSelected 
                              ? 'bg-orange-50/80 border-orange-300 shadow-xs' 
                              : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-orange-100/70 flex items-center justify-center shrink-0">
                              {getCategoryIcon(cat.icon)}
                            </div>
                            <div className="truncate">
                              <span className="text-xs font-bold text-slate-900 block truncate">
                                {highlightMatch(cat.name, query)}
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                {cat.productCount > 0 ? `${cat.productCount} products` : 'Browse collection'}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Product Suggestions Section */}
              {matchingProducts.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <PackageCheck className="w-3.5 h-3.5 text-blue-500" />
                    <span>Matching Products ({matchingProducts.length})</span>
                  </div>

                  <div className="mt-1 space-y-1">
                    {matchingProducts.map((prod, idx) => {
                      const globalIdx = matchingCategories.length + idx;
                      const isSelected = selectedIndex === globalIdx;
                      return (
                        <div
                          key={prod.id}
                          onClick={() => handleProductClick(prod)}
                          onMouseEnter={() => setSelectedIndex(globalIdx)}
                          className={`w-full flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all ${
                            isSelected 
                              ? 'bg-slate-100/90 shadow-xs ring-1 ring-slate-200' 
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <img 
                              src={prod.images[0]} 
                              alt={prod.name}
                              className={`w-12 h-12 rounded-lg ${
                                prod.id === 'mkt-signage-standees-03' ||
                                prod.id === 'mkt-standee-02' ||
                                prod.id === 'mkt-tent-cards-01'
                                  ? 'object-contain'
                                  : 'object-cover'
                              } bg-slate-100 border border-slate-200 shrink-0`}
                              onError={handleProductImageError}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900 truncate">
                                  {highlightMatch(prod.name, query)}
                                </span>
                                {prod.isBestSeller && (
                                  <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 shrink-0">
                                    Hot
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {prod.category} • {prod.colors.length} colors
                              </p>
                              <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                                {prod.availabilityStatus === 'quote_required' ? (
                                  <span className="font-bold text-slate-900">Price on request</span>
                                ) : (
                                  <>
                                    <span className="font-bold text-slate-900">₹{prod.price}</span>
                                    {prod.mrp > prod.price && (
                                      <>
                                        <span className="line-through text-slate-400 text-[10px]">₹{prod.mrp}</span>
                                        <span className="text-emerald-600 text-[10px] font-semibold">
                                          Save {Math.round(((prod.mrp - prod.price) / prod.mrp) * 100)}%
                                        </span>
                                      </>
                                    )}
                                  </>
                                )}
                                {prod.reviewsCount > 0 && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-amber-500 flex items-center gap-0.5 text-[10px] font-bold">
                                      <Star className="w-2.5 h-2.5 fill-current" />
                                      {prod.rating}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 flex items-center gap-2 pl-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleProductClick(prod);
                              }}
                              className="text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                            >
                              <span>View</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* STATE B: Has Query but NO Matches */}
          {query.trim().length > 0 && matchingCategories.length === 0 && matchingProducts.length === 0 && (
            <div className="p-8 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  No direct results for &ldquo;{query}&rdquo;
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Try checking your spelling, using broader keywords, or exploring our main categories below.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => handleFullSearchSubmit(query)}
                  className="px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl hover:bg-orange-700 transition-colors shadow-xs"
                >
                  Search Full Catalog for &ldquo;{query}&rdquo;
                </button>
              </div>
            </div>
          )}

          {/* STATE C: Query is Empty -> Show Trending & Recent Searches */}
          {!query.trim() && (
            <div className="p-4 space-y-5">
              
              {/* Recent Searches (if any) */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2 px-1">
                    <History className="w-3.5 h-3.5 text-slate-400" />
                    <span>Recent Searches</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setQuery(term);
                          handleFullSearchSubmit(term);
                        }}
                        className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                      >
                        <Search className="w-3 h-3 text-slate-400 group-hover:text-slate-600" />
                        <span>{term}</span>
                        <span 
                          onClick={(e) => removeRecentSearch(e, term)} 
                          className="text-slate-400 hover:text-slate-700 ml-0.5 rounded-full p-0.5"
                          title="Remove"
                        >
                          <X className="w-3 h-3" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Searches */}
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2 px-1">
                  <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                  <span>Trending Searches</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_KEYWORDS.map((kw, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setQuery(kw);
                        handleFullSearchSubmit(kw);
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50/50 text-slate-700 transition-all flex items-center gap-1.5 shadow-2xs"
                    >
                      <Sparkles className="w-3 h-3 text-orange-400" />
                      <span>{kw}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Category Jump */}
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2 px-1">
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                  <span>Popular teescode.store Categories</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.slice(0, 8).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.id)}
                      className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-orange-300 hover:shadow-xs transition-all text-left flex flex-col justify-between"
                    >
                      <div className="w-7 h-7 rounded-lg bg-orange-100/80 flex items-center justify-center mb-1.5">
                        {getCategoryIcon(cat.icon)}
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 leading-tight">
                        {cat.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Bottom Action Footer with keyboard instructions & Full search button */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px] text-slate-600 shadow-2xs">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px] text-slate-600 shadow-2xs">↓</kbd>
              <span>to navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px] text-slate-600 shadow-2xs">↵</kbd>
              <span>to select</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px] text-slate-600 shadow-2xs">esc</kbd>
              <span>to close</span>
            </span>
          </div>

          {query.trim() && (
            <button
              onClick={() => handleFullSearchSubmit(query)}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold text-xs shadow-xs transition-colors"
            >
              <span>View all results for &ldquo;{query}&rdquo;</span>
              <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
