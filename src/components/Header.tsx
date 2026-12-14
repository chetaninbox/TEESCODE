import { useState, useRef } from 'react';
import { 
  Search, ShoppingCart, Heart, User, Menu, X, ChevronDown, ChevronRight,
  Sparkles, ShieldCheck, Phone, Mail, Award, Check
} from 'lucide-react';
import { CATEGORIES } from '../data';
import { CartItem, Product, AnnouncementConfig, Category } from '../types';
import FloatingSearchBar from './FloatingSearchBar';
import MegaMenu from './MegaMenu';

interface HeaderProps {
  activePage: string;
  setActivePage: (page: string) => void;
  cart: CartItem[];
  wishlist: Product[];
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  setSelectedCategory: (cat: string | null) => void;
  setSearchCatalogQuery?: (query: string) => void;
  onSelectProduct?: (product: Product) => void;
  announcement?: AnnouncementConfig;
  categories?: Category[];
  onSelectVisitingCardItem?: (itemName: string) => void;
  onSelectLetterhead?: () => void;
  onSelectBillBook?: () => void;
  onSelectEnvelope?: () => void;
  onSelectMousePad?: () => void;
}

export default function Header({
  activePage,
  setActivePage,
  cart,
  wishlist,
  onOpenCart,
  onOpenWishlist,
  setSelectedCategory,
  setSearchCatalogQuery,
  onSelectProduct,
  announcement,
  categories = CATEGORIES,
  onSelectVisitingCardItem,
  onSelectLetterhead,
  onSelectBillBook,
  onSelectEnvelope,
  onSelectMousePad,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [activeMegaCategory, setActiveMegaCategory] = useState<Category | null>(categories[0] || null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>(null);

  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const navigationCategories = categories.filter((category) => category.id !== 'labels-packaging');

  const handleCategorySelect = (catId: string) => {
    if (catId === 'visiting-cards') {
      setSelectedCategory('visiting-cards');
      if (setSearchCatalogQuery) setSearchCatalogQuery('');
      setActivePage('visiting-cards');
      setMegaMenuOpen(false);
      return;
    }
    setSelectedCategory(catId);
    if (setSearchCatalogQuery) setSearchCatalogQuery('');
    setActivePage('all-products');
    setMegaMenuOpen(false);
  };

  const handleSubCategorySelect = (catId: string, subId: string) => {
    if (catId === 'visiting-cards' || subId === 'visiting-cards-print') {
      setSelectedCategory('visiting-cards');
      setActivePage('visiting-cards');
      setMegaMenuOpen(false);
      return;
    }
    if (subId === 'letter-head' && onSelectLetterhead) {
      onSelectLetterhead();
      setMegaMenuOpen(false);
      return;
    }
    if ((subId === 'bill-book' || subId === 'envelopes-billbooks') && onSelectBillBook) {
      onSelectBillBook();
      setMegaMenuOpen(false);
      return;
    }
    if (subId === 'envelopes' && onSelectEnvelope) {
      onSelectEnvelope();
      setMegaMenuOpen(false);
      return;
    }
    if (subId === 'custom-mouse-pad' && onSelectMousePad) {
      onSelectMousePad();
      setMegaMenuOpen(false);
      return;
    }
    setSelectedCategory(catId);
    setActivePage('all-products');
    setMegaMenuOpen(false);
  };

  const handleSelectItem = (catName: string, itemName: string) => {
    const itemLower = itemName.toLowerCase();
    if (
      (itemLower.includes('letter head') || itemLower.includes('letterhead')) &&
      onSelectLetterhead
    ) {
      onSelectLetterhead();
      setMegaMenuOpen(false);
      return;
    }
    if (
      (itemLower === 'bill book' || itemLower === 'bill books' || itemLower.includes('bill book')) &&
      onSelectBillBook
    ) {
      onSelectBillBook();
      setMegaMenuOpen(false);
      return;
    }
    if (
      (itemLower === 'envelopes' || itemLower === 'envelope') &&
      onSelectEnvelope
    ) {
      onSelectEnvelope();
      setMegaMenuOpen(false);
      return;
    }
    if (
      (itemLower.includes('mouse pad') || itemLower.includes('mousepad')) &&
      onSelectMousePad
    ) {
      onSelectMousePad();
      setMegaMenuOpen(false);
      return;
    }
    if (itemLower === 'tent cards' && catName.toLowerCase().includes('sign')) {
      setSelectedCategory('signs-marketing');
      setActivePage('tent-card');
      setMegaMenuOpen(false);
      return;
    }
    if (itemLower === 'banners' && catName.toLowerCase().includes('sign')) {
      setSelectedCategory('signs-marketing');
      setActivePage('marketing-banner');
      setMegaMenuOpen(false);
      return;
    }
    if (itemLower === 'standees' && catName.toLowerCase().includes('sign')) {
      setSelectedCategory('signs-marketing');
      if (setSearchCatalogQuery) {
        setSearchCatalogQuery('standee');
      }
      setActivePage('all-products');
      setMegaMenuOpen(false);
      return;
    }
    const matchedCategory = categories.find(c => c.name.toLowerCase() === catName.toLowerCase());
    if (
      matchedCategory?.id === 'visiting-cards' ||
      catName.toLowerCase().includes('visiting card') ||
      itemLower.includes('visiting card')
    ) {
      if (onSelectVisitingCardItem) {
        onSelectVisitingCardItem(itemName);
      } else {
        setSelectedCategory('visiting-cards');
        setActivePage('visiting-cards');
      }
      setMegaMenuOpen(false);
      return;
    }
    if (matchedCategory) {
      setSelectedCategory(matchedCategory.id);
    }
    if (setSearchCatalogQuery) {
      setSearchCatalogQuery(itemName);
    }
    setActivePage('all-products');
    setMegaMenuOpen(false);
  };

  const handleCategoryToggle = (cat: Category) => {
    if (megaMenuOpen && activeMegaCategory?.id === cat.id) {
      setMegaMenuOpen(false);
      return;
    }

    setActiveMegaCategory(cat);
    setMegaMenuOpen(true);
  };

  const handleMobileCategoryToggle = (catId: string) => {
    setMobileExpandedCat((current) => current === catId ? null : catId);
  };

  const handleMouseLeaveNav = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 120);
  };

  const handleMouseEnterMegaMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const currentAnnouncement = announcement || {
    text: '✨ Nationwide Delivery Across 24,000+ PIN Codes | Free Sample Kit with Bulk Inquiries | 100% Quality & Reprint Guarantee',
    linkText: 'Request Bulk Quote',
    linkPage: 'bulk-order',
    enabled: true,
  };

  return (
    <header 
      className="w-full sticky top-0 z-50 bg-white border-b border-slate-200/90 shadow-2xs backdrop-blur-md transition-all duration-200 select-none"
      onMouseLeave={handleMouseLeaveNav}
    >
      
      {/* 1. Configurable Announcement Bar */}
      {currentAnnouncement.enabled && !announcementDismissed && (
        <div className="bg-slate-950 text-white py-2 px-4 text-[11px] sm:text-xs font-medium tracking-wide flex items-center justify-between border-b border-slate-900 select-none relative z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center flex-1 truncate px-2">
            <span className="truncate">{currentAnnouncement.text}</span>
            {currentAnnouncement.linkText && (
              <button
                onClick={() => setActivePage(currentAnnouncement.linkPage || 'bulk-order')}
                className="text-orange-400 hover:text-orange-300 font-bold underline shrink-0 transition-colors ml-1 cursor-pointer"
              >
                {currentAnnouncement.linkText} →
              </button>
            )}
          </div>
          <button
            onClick={() => setAnnouncementDismissed(true)}
            className="p-1 text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
            title="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. Primary Header Bar (Logo, Search, Bulk B2B, Actions) */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 min-h-[92px] sm:min-h-[108px] py-1.5 flex items-center justify-between gap-4 relative">
        
        {/* Brand Logo */}
        <div 
          onClick={() => {
            setSelectedCategory(null);
            if (setSearchCatalogQuery) setSearchCatalogQuery('');
            setActivePage('home');
          }}
          className="flex items-center cursor-pointer group shrink-0 select-none"
        >
          <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 group-hover:scale-[1.03] transition-transform duration-300">
            teescode.store
          </span>
        </div>

        {/* Center Search Bar Trigger (High-profile, prominent) */}
        <div className="flex-1 max-w-xl mx-2 hidden md:block">
          <button 
            type="button"
            onClick={() => setSearchOpen(true)}
            className="w-full flex items-center justify-between pl-4 pr-3 py-2 bg-slate-100 hover:bg-slate-200/70 border border-slate-200/90 rounded-full text-xs text-slate-500 transition-all shadow-2xs group focus:outline-none cursor-pointer"
          >
            <div className="flex items-center gap-2.5 truncate">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-orange-500 transition-colors shrink-0" />
              <span className="text-slate-600 truncate font-medium">
                Search 500+ products, visiting cards, apparel, bottles, boxes...
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <kbd className="hidden lg:inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold bg-white text-slate-500 border border-slate-200 rounded shadow-2xs">
                ⌘K
              </kbd>
            </div>
          </button>
        </div>

        {/* Right Actions: B2B Quote Button, Account, Wishlist, Cart, Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* Mobile search button */}
          <button 
            onClick={() => setSearchOpen(true)}
            className="md:hidden p-2 text-slate-700 hover:text-orange-600 transition-colors"
            title="Search Products"
          >
            <Search className="w-5 h-5 stroke-[1.8]" />
          </button>

          {/* Dedicated Bulk Orders Link */}
          <button
            onClick={() => setActivePage('bulk-order')}
            className={`hidden sm:flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activePage === 'bulk-order' 
                ? 'bg-orange-600 text-white shadow-xs' 
                : 'text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200/60'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
            <span>Bulk Orders (B2B)</span>
          </button>

          {/* Customer Account Button */}
          <button 
            onClick={() => setActivePage('account')}
            className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
              activePage === 'account' ? 'text-orange-600 bg-orange-50' : 'text-slate-700 hover:text-orange-600'
            }`}
            title="Customer Account Portal"
          >
            <User className="w-5 h-5 stroke-[1.8]" />
            <span className="hidden xl:inline">Account</span>
          </button>

          {/* Wishlist Button */}
          <button 
            onClick={onOpenWishlist}
            className="p-2 text-slate-700 hover:text-orange-600 transition-colors relative cursor-pointer"
            title="Saved Wishlist"
          >
            <Heart className="w-5 h-5 stroke-[1.8]" />
            {wishlist.length > 0 && (
              <span className="absolute 0 top-0.5 right-0.5 w-4 h-4 text-[9.5px] font-bold bg-orange-600 text-white rounded-full flex items-center justify-center select-none shadow-xs">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Shopping Cart Button */}
          <button 
            onClick={onOpenCart}
            className="p-2 text-slate-700 hover:text-orange-600 transition-colors relative cursor-pointer"
            title="Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5 stroke-[1.8]" />
            <span className="absolute top-0.5 right-0.5 w-4 h-4 text-[9.5px] font-bold bg-slate-900 text-white rounded-full flex items-center justify-center select-none shadow-xs">
              {totalCartQty}
            </span>
          </button>

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:text-orange-600 transition-colors ml-1 cursor-pointer"
            title="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* 3. Secondary Category Navigation Bar (All 12 Categories - Exactly like Vistaprint) */}
      <div className="hidden lg:block bg-white border-t border-slate-100 relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <nav className="flex items-center justify-between gap-0.5 xl:gap-1.5 overflow-x-auto no-scrollbar py-0">
            {navigationCategories.map((cat) => {
              const isPanelOpen = megaMenuOpen && activeMegaCategory?.id === cat.id;
              const isVisitingCardsActive =
                (cat.id === 'visiting-cards' &&
                  (activePage === 'visiting-cards' || activePage === 'visiting-card-detail')) ||
                (cat.id === 'stationery-notebooks' &&
                  (activePage === 'letterhead-detail' ||
                    activePage === 'billbook-detail' ||
                    activePage === 'envelope-detail' ||
                    activePage === 'mousepad-detail'));

              return (
                <div
                  key={cat.id}
                  className="relative group py-2.5 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => handleCategoryToggle(cat)}
                    aria-expanded={isPanelOpen}
                    aria-controls={`mega-menu-${cat.id}`}
                    className={`px-2 xl:px-2.5 py-1 text-[12px] xl:text-[13px] font-medium transition-all duration-150 rounded-md cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                      isPanelOpen || isVisitingCardsActive
                        ? 'text-orange-600 font-bold bg-orange-50/70'
                        : 'text-slate-700 hover:text-orange-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat.shortName || cat.name}</span>
                    <ChevronDown className={`w-3 h-3 text-slate-400 group-hover:text-orange-600 transition-transform duration-200 ${
                      isPanelOpen ? 'rotate-180 text-orange-600' : ''
                    }`} />
                  </button>

                  {/* Active bottom highlight underline */}
                  {(isPanelOpen || isVisitingCardsActive) && (
                    <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-orange-600 rounded-full" />
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* 4. Dropdown Mega Menu (Hover-activated, rich 5-6 column layout) */}
        <div onMouseEnter={handleMouseEnterMegaMenu}>
          <MegaMenu
            categories={categories}
            activeCategory={activeMegaCategory}
            isOpen={megaMenuOpen}
            onClose={() => setMegaMenuOpen(false)}
            onSelectCategory={handleCategorySelect}
            onSelectSubCategory={handleSubCategorySelect}
            onSelectItem={handleSelectItem}
          />
        </div>
      </div>

      {/* 5. Floating Auto-Complete Search Modal */}
      <FloatingSearchBar
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(product) => {
          if (onSelectProduct) {
            onSelectProduct(product);
          } else {
            setSelectedCategory(null);
            if (setSearchCatalogQuery) setSearchCatalogQuery(product.name);
            setActivePage('all-products');
          }
          setSearchOpen(false);
        }}
        onSelectCategory={(categoryId) => {
          setSelectedCategory(categoryId);
          if (setSearchCatalogQuery) setSearchCatalogQuery('');
          setActivePage(categoryId === 'visiting-cards' ? 'visiting-cards' : 'all-products');
          setSearchOpen(false);
        }}
        onSearchSubmit={(searchTerm) => {
          if (setSearchCatalogQuery) setSearchCatalogQuery(searchTerm);
          setSelectedCategory(null);
          setActivePage('all-products');
          setSearchOpen(false);
        }}
      />

      {/* 6. Mobile Drawer Navigation Menu (With All 12 Categories Expandable) */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-2xl z-50 p-4 transition-all max-h-[85vh] overflow-y-auto text-left">
          <div className="space-y-4">
            
            {/* Search Input in Mobile Drawer */}
            <div 
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchOpen(true);
              }}
              className="relative cursor-pointer"
            >
              <div className="w-full pl-10 pr-4 py-2.5 bg-slate-100 hover:bg-slate-200/80 rounded-xl text-xs text-slate-500 font-medium flex items-center justify-between border border-transparent transition-all">
                <span>Search products &amp; categories...</span>
                <span className="text-[10px] font-bold text-orange-600 uppercase">⌘K</span>
              </div>
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setActivePage('bulk-order');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center py-2.5 px-3 rounded-xl text-xs font-bold bg-orange-600 text-white shadow-xs"
              >
                Request Bulk Quote
              </button>
              <button
                onClick={() => {
                  setActivePage('account');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
              >
                My Account
              </button>
            </div>

            {/* Mobile Category Accordion - All 12 Categories */}
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-2 mb-2">
                All Product Categories ({navigationCategories.length})
              </span>

              {navigationCategories.map((cat) => {
                const isExpanded = mobileExpandedCat === cat.id;

                return (
                  <div key={cat.id} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                    <div className="flex items-center justify-between p-2.5">
                      <button
                        onClick={() => {
                          handleMobileCategoryToggle(cat.id);
                        }}
                        aria-expanded={isExpanded}
                        aria-controls={`mobile-category-${cat.id}`}
                        className="text-xs font-bold text-slate-800 hover:text-orange-600 text-left flex-1 truncate"
                      >
                        {cat.name}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMobileCategoryToggle(cat.id);
                        }}
                        aria-expanded={isExpanded}
                        aria-controls={`mobile-category-${cat.id}`}
                        className="p-1 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors shrink-0"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {/* Expanded Columns and Subcategories for Mobile */}
                    {isExpanded && (
                      <div id={`mobile-category-${cat.id}`} className="px-3 pb-3 pt-1 bg-white border-t border-slate-100 space-y-3 text-xs">
                        {cat.subcategories && cat.subcategories.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-orange-600 uppercase">Subcategories</span>
                            <div className="grid grid-cols-1 gap-1">
                              {cat.subcategories.map(sub => (
                                <button
                                  key={sub.id}
                                  onClick={() => {
                                    handleSubCategorySelect(cat.id, sub.id);
                                    setMobileMenuOpen(false);
                                  }}
                                  className="text-left py-1 text-slate-600 hover:text-orange-600 flex items-center justify-between text-[11px]"
                                >
                                  <span>{sub.name}</span>
                                  <ChevronRight className="w-3 h-3 text-slate-300" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {cat.columns && cat.columns.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-slate-50">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Popular Items</span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {cat.columns.flatMap(c => c.items).slice(0, 8).map((item, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => {
                                    handleSelectItem(cat.name, item.name);
                                    setMobileMenuOpen(false);
                                  }}
                                  className="text-left text-[11px] text-slate-500 hover:text-orange-600 truncate py-0.5"
                                >
                                  • {item.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            handleCategorySelect(cat.id);
                            setMobileMenuOpen(false);
                          }}
                          className="w-full text-center py-1.5 text-[11px] font-bold text-orange-600 bg-orange-50 rounded-lg"
                        >
                          View All in {cat.shortName || cat.name} →
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Direct Quick Links in Drawer */}
            <div className="border-t border-slate-100 pt-3 space-y-1 text-xs text-slate-600">
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setActivePage('all-products');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl font-medium hover:bg-slate-50 flex items-center justify-between"
              >
                <span>Browse All Products</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
              <button
                onClick={() => {
                  setActivePage('admin');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl font-medium hover:bg-slate-50 flex items-center justify-between text-slate-500"
              >
                <span>Store Management &amp; SEO Admin</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>

          </div>
        </div>
      )}

    </header>
  );
}
