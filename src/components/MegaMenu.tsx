import { ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import { Category } from '../types';

export interface MegaMenuProps {
  categories?: Category[];
  activeCategory?: Category | null;
  category?: Category; // Backward compatibility
  isOpen: boolean;
  onClose: () => void;
  onSelectItem?: (categoryName: string, itemName: string) => void;
  onSelectCategory?: (categoryId: string) => void;
  onSelectSubCategory?: (categoryId: string, subId: string) => void;
  onHoverCategory?: (category: Category) => void;
}

export default function MegaMenu({
  categories = [],
  activeCategory,
  category: fallbackCategory,
  isOpen,
  onClose,
  onSelectItem,
  onSelectCategory,
  onSelectSubCategory,
  onHoverCategory,
}: MegaMenuProps) {
  const currentCategory = activeCategory || fallbackCategory || (categories.length > 0 ? categories[0] : null);

  if (!isOpen || !currentCategory) return null;

  const columns = currentCategory.columns || [];
  const hasFeatured = !!currentCategory.featuredImage;

  return (
    <div 
      id={`mega-menu-${currentCategory.id}`}
      className="absolute top-full left-0 w-full bg-white border-b border-slate-200/95 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150 text-left font-sans"
      onMouseEnter={() => {
        // Keep open while hovering the mega menu
      }}
      onMouseLeave={onClose}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
        
        {/* Main Grid: Columns layout */}
        <div className={`grid gap-6 sm:gap-7 ${
          hasFeatured 
            ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' 
            : columns.length >= 6 
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' 
              : columns.length === 5 
                ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5' 
                : 'grid-cols-2 sm:grid-cols-4'
        }`}>

          {columns.map((col, cIdx) => (
            <div key={cIdx} className="space-y-4">
              
              {/* Primary Column Header */}
              <div>
                <h4 className="text-[13px] sm:text-[14px] font-bold text-slate-900 tracking-tight flex items-center gap-1.5 pb-1">
                  <span>{col.title}</span>
                  {col.isNew && (
                    <span className="bg-[#0070ba] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase leading-none shadow-2xs">
                      NEW
                    </span>
                  )}
                </h4>

                {/* Primary Column Items */}
                <ul className="space-y-1 mt-1.5">
                  {col.items.map((item, iIdx) => (
                    <li key={iIdx}>
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectItem) {
                            onSelectItem(currentCategory.name, item.name);
                          } else if (onSelectCategory) {
                            onSelectCategory(currentCategory.id);
                          }
                          onClose();
                        }}
                        className="group text-left w-full py-0.5 text-[12px] sm:text-[12.5px] text-slate-600 hover:text-orange-600 transition-colors flex items-center justify-between"
                      >
                        <span className="truncate pr-1 group-hover:translate-x-0.5 transition-transform">
                          {item.name}
                        </span>
                        {item.isNew && (
                          <span className="bg-[#0070ba] text-white text-[8px] font-extrabold px-1.5 py-0.2 rounded-full uppercase shrink-0 leading-tight">
                            NEW
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sub-sections within this column (if any) */}
              {col.subSections && col.subSections.map((subSec, sIdx) => (
                <div key={sIdx} className="pt-2 border-t border-slate-100">
                  <h5 className="text-[12px] sm:text-[13px] font-bold text-slate-900 tracking-tight flex items-center gap-1.5 pb-1">
                    <span>{subSec.title}</span>
                    {subSec.isNew && (
                      <span className="bg-[#0070ba] text-white text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase leading-none">
                        NEW
                      </span>
                    )}
                  </h5>

                  <ul className="space-y-1 mt-1.5">
                    {subSec.items.map((item, subIdx) => (
                      <li key={subIdx}>
                        <button
                          type="button"
                          onClick={() => {
                            if (onSelectItem) {
                              onSelectItem(currentCategory.name, item.name);
                            } else if (onSelectCategory) {
                              onSelectCategory(currentCategory.id);
                            }
                            onClose();
                          }}
                          className="group text-left w-full py-0.5 text-[12px] sm:text-[12.5px] text-slate-600 hover:text-orange-600 transition-colors flex items-center justify-between"
                        >
                          <span className="truncate pr-1 group-hover:translate-x-0.5 transition-transform">
                            {item.name}
                          </span>
                          {item.isNew && (
                            <span className="bg-[#0070ba] text-white text-[8px] font-extrabold px-1.5 py-0.2 rounded-full uppercase shrink-0 leading-tight">
                              NEW
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

            </div>
          ))}

          {/* Featured Visual Column (if category has featured card like Polo T-shirts or Winter Wear or Kits) */}
          {hasFeatured && currentCategory.featuredImage && (
            <div className="flex flex-col items-center justify-center space-y-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-100/80 text-center">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden shadow-sm border border-slate-200">
                <img 
                  src={currentCategory.featuredImage.image} 
                  alt={currentCategory.featuredImage.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (onSelectCategory) onSelectCategory(currentCategory.id);
                    onClose();
                  }}
                  className="text-xs sm:text-sm font-bold text-slate-900 hover:text-orange-600 transition-colors flex items-center justify-center gap-1"
                >
                  <span>{currentCategory.featuredImage.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-orange-600" />
                </button>
                {currentCategory.featuredImage.subtitle && (
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {currentCategory.featuredImage.subtitle}
                  </span>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Bottom Quick-Action Bar */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">Explore {currentCategory.name}</span>
            <span className="text-slate-300">|</span>
            <span className="hidden sm:inline">100% Quality &amp; Reprint Guarantee · Free Vector Proof · GST Invoicing</span>
          </div>

          <div className="flex items-center gap-4">
            {currentCategory.subcategories && currentCategory.subcategories.length > 0 && (
              <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-600">
                <span className="text-slate-400">Popular:</span>
                {currentCategory.subcategories.slice(0, 3).map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => {
                      if (onSelectSubCategory) {
                        onSelectSubCategory(currentCategory.id, sub.id);
                      } else if (onSelectCategory) {
                        onSelectCategory(currentCategory.id);
                      }
                      onClose();
                    }}
                    className="hover:text-orange-600 transition-colors underline"
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                if (onSelectCategory) onSelectCategory(currentCategory.id);
                onClose();
              }}
              className="text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1 transition-colors"
            >
              <span>View All {currentCategory.name}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
