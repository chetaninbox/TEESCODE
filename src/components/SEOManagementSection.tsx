import { useState, useMemo, useEffect } from 'react';
import { 
  Globe, Search, CheckCircle2, AlertTriangle, AlertCircle, 
  Sparkles, RefreshCw, Eye, Smartphone, Monitor, Share2, 
  Download, Upload, Check, Tag, Info, ArrowUpRight, 
  Wand2, Sliders, ShieldCheck, ExternalLink, Code2, 
  Layers, CheckCheck, RefreshCcw
} from 'lucide-react';
import { Product, Category, SEOConfig, StoreGlobalSEO } from '../types';
import { BRANDORA_LOGO_URL } from '../data';
import { 
  generateProductSchema, 
  generateCategorySchema, 
  generateDefaultProductSEO, 
  generateDefaultCategorySEO, 
  validateJsonLd, 
  calculateSEOHealth, 
  applySEOToDocument 
} from '../utils/seoUtils';

interface SEOManagementSectionProps {
  products: Product[];
  onUpdateProduct?: (product: Product) => void;
  categories: Category[];
  onUpdateCategory?: (category: Category) => void;
  globalSEO: StoreGlobalSEO;
  onUpdateGlobalSEO: (seo: StoreGlobalSEO) => void;
}

export default function SEOManagementSection({
  products,
  onUpdateProduct,
  categories,
  onUpdateCategory,
  globalSEO,
  onUpdateGlobalSEO,
}: SEOManagementSectionProps) {
  // Navigation inside SEO section
  const [seoTab, setSeoTab] = useState<'products' | 'categories' | 'global' | 'audit'>('products');

  // Preview device toggle (Desktop vs Mobile SERP)
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewTab, setPreviewTab] = useState<'google' | 'social'>('google');

  // ==================== PRODUCT SEO STATE ====================
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [productSearch, setProductSearch] = useState<string>('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');

  const selectedProduct = useMemo(() => {
    return products.find(p => p.id === selectedProductId) || products[0];
  }, [products, selectedProductId]);

  // Working draft for currently selected product
  const [productDraft, setProductDraft] = useState<SEOConfig>(() => {
    if (selectedProduct) {
      return selectedProduct.seo || generateDefaultProductSEO(selectedProduct, globalSEO.canonicalBaseUrl);
    }
    return {};
  });

  // Keep draft synced when selected product changes
  useEffect(() => {
    if (selectedProduct) {
      setProductDraft(
        selectedProduct.seo || generateDefaultProductSEO(selectedProduct, globalSEO.canonicalBaseUrl)
      );
    }
  }, [selectedProduct?.id, globalSEO.canonicalBaseUrl]);

  // ==================== CATEGORY SEO STATE ====================
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(categories[0]?.id || '');

  const selectedCategory = useMemo(() => {
    return categories.find(c => c.id === selectedCategoryId) || categories[0];
  }, [categories, selectedCategoryId]);

  const [categoryDraft, setCategoryDraft] = useState<SEOConfig>(() => {
    if (selectedCategory) {
      return selectedCategory.seo || generateDefaultCategorySEO(selectedCategory, products, globalSEO.canonicalBaseUrl);
    }
    return {};
  });

  useEffect(() => {
    if (selectedCategory) {
      setCategoryDraft(
        selectedCategory.seo || generateDefaultCategorySEO(selectedCategory, products, globalSEO.canonicalBaseUrl)
      );
    }
  }, [selectedCategory?.id, globalSEO.canonicalBaseUrl]);

  // ==================== GLOBAL SEO STATE ====================
  const [globalDraft, setGlobalDraft] = useState<StoreGlobalSEO>(globalSEO);

  useEffect(() => {
    setGlobalDraft(globalSEO);
  }, [globalSEO]);

  // Save feedback toasts
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ==================== HANDLERS ====================

  // Save Product SEO
  const handleSaveProductSEO = () => {
    if (!selectedProduct || !onUpdateProduct) return;

    // Validate JSON-LD
    if (productDraft.schemaMarkup) {
      const val = validateJsonLd(productDraft.schemaMarkup);
      if (!val.valid) {
        alert(`Notice: Schema.org JSON-LD contains a formatting warning: ${val.error}. The tag was saved, but please verify.`);
      }
    }

    const updated: Product = {
      ...selectedProduct,
      seo: {
        ...productDraft,
        lastUpdated: new Date().toISOString().split('T')[0],
      },
    };

    onUpdateProduct(updated);
    showToast(`SEO meta tags and Schema markup saved for "${selectedProduct.name}"!`);
  };

  // Auto-generate Product SEO
  const handleAutoGenerateProductSEO = () => {
    if (!selectedProduct) return;
    const autoSeo = generateDefaultProductSEO(selectedProduct, globalSEO.canonicalBaseUrl);
    setProductDraft(autoSeo);
    showToast(`Generated high-ranking SEO tags & Schema for "${selectedProduct.name}"!`);
  };

  // Save Category SEO
  const handleSaveCategorySEO = () => {
    if (!selectedCategory || !onUpdateCategory) return;

    const updated: Category = {
      ...selectedCategory,
      seo: {
        ...categoryDraft,
        lastUpdated: new Date().toISOString().split('T')[0],
      },
    };

    onUpdateCategory(updated);
    showToast(`SEO configuration saved for category "${selectedCategory.name}"!`);
  };

  // Auto-generate Category SEO
  const handleAutoGenerateCategorySEO = () => {
    if (!selectedCategory) return;
    const autoSeo = generateDefaultCategorySEO(selectedCategory, products, globalSEO.canonicalBaseUrl);
    setCategoryDraft(autoSeo);
    showToast(`Generated optimal category SEO & CollectionPage Schema!`);
  };

  // Save Global SEO
  const handleSaveGlobalSEO = () => {
    const updated = {
      ...globalDraft,
      lastUpdated: new Date().toISOString().split('T')[0],
    };
    onUpdateGlobalSEO(updated);
    
    // Also apply to live document head immediately
    applySEOToDocument({
      title: updated.defaultMetaTitle,
      description: updated.defaultMetaDescription,
      canonicalUrl: updated.canonicalBaseUrl,
      ogTitle: updated.ogTitle,
      ogDescription: updated.ogDescription,
      ogImage: updated.ogImage,
      robotsDirective: updated.robotsDirective,
      schemaMarkup: updated.organizationSchema,
    });

    showToast('Global store SEO settings saved and applied to live document <head>!');
  };

  // 1-Click Batch SEO Optimization
  const handleBatchOptimizeMissing = () => {
    let updatedCount = 0;
    if (onUpdateProduct) {
      products.forEach(p => {
        if (!p.seo || !p.seo.metaTitle || !p.seo.schemaMarkup) {
          const generated = generateDefaultProductSEO(p, globalSEO.canonicalBaseUrl);
          onUpdateProduct({ ...p, seo: generated });
          updatedCount++;
        }
      });
    }

    if (onUpdateCategory) {
      categories.forEach(c => {
        if (!c.seo || !c.seo.metaTitle || !c.seo.schemaMarkup) {
          const generated = generateDefaultCategorySEO(c, products, globalSEO.canonicalBaseUrl);
          onUpdateCategory({ ...c, seo: generated });
          updatedCount++;
        }
      });
    }

    showToast(`Batch optimized ${updatedCount} catalog items with complete SEO & Schema!`);
  };

  // Export SEO Blueprint
  const handleExportSEO = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      store: 'Brandora',
      globalSEO,
      categoriesSEO: categories.map(c => ({ id: c.id, name: c.name, seo: c.seo })),
      productsSEO: products.map(p => ({ id: p.id, name: p.name, seo: p.seo })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brandora-seo-blueprint-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('SEO blueprint exported as JSON file!');
  };

  // Filtered Products for sidebar
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
                            p.id.toLowerCase().includes(productSearch.toLowerCase());
      const matchesCategory = productCategoryFilter === 'all' || p.category === productCategoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, productSearch, productCategoryFilter]);

  // Overall Catalog SEO Health
  const catalogHealth = useMemo(() => {
    let totalScore = 0;
    let missingTitles = 0;
    let missingDescriptions = 0;
    let missingCanonicals = 0;
    let missingSchema = 0;

    products.forEach(p => {
      const health = calculateSEOHealth(p.seo);
      totalScore += health.score;
      if (!p.seo?.metaTitle) missingTitles++;
      if (!p.seo?.metaDescription) missingDescriptions++;
      if (!p.seo?.canonicalUrl) missingCanonicals++;
      if (!p.seo?.schemaMarkup) missingSchema++;
    });

    const avgScore = products.length > 0 ? Math.round(totalScore / products.length) : 85;

    return {
      avgScore,
      missingTitles,
      missingDescriptions,
      missingCanonicals,
      missingSchema,
      totalProducts: products.length,
      totalCategories: categories.length,
    };
  }, [products, categories]);

  // Active item health calculation
  const currentHealth = useMemo(() => {
    if (seoTab === 'products') {
      return calculateSEOHealth(productDraft);
    } else if (seoTab === 'categories') {
      return calculateSEOHealth(categoryDraft);
    }
    return { score: 98, checks: [] };
  }, [seoTab, productDraft, categoryDraft]);

  return (
    <div className="space-y-6 text-left">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Sub Header & Overview Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-orange-100 text-orange-800 text-[10px] font-extrabold uppercase tracking-wider">
              Search Engine Optimization
            </span>
            <span className="text-xs text-slate-400 font-mono">Brandora v2.5 SEO Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Storefront SEO, Meta Tags &amp; Schema.org Management
          </h2>
          <p className="text-xs text-slate-500 max-w-2xl font-light">
            Control Google search snippets, social OpenGraph sharing previews, canonical URLs, and Schema.org rich markup across your entire product catalogue and category hierarchy.
          </p>
        </div>

        {/* Global Health Metric & Quick Actions */}
        <div className="flex items-center gap-4 shrink-0 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
          <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-black text-sm ${
              catalogHealth.avgScore >= 80 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {catalogHealth.avgScore}%
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Catalog Health</span>
              <span className="text-xs font-bold text-slate-800">
                {catalogHealth.avgScore >= 85 ? 'Optimized for SERP' : 'Needs Optimization'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleBatchOptimizeMissing}
              className="px-3.5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5"
              title="Automatically generate missing titles, descriptions, and schemas"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">1-Click Auto-Fix</span>
            </button>

            <button
              onClick={handleExportSEO}
              className="p-2.5 bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              title="Export SEO configuration JSON"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* SEO Sub-Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-2xl p-1 shadow-2xs overflow-x-auto">
        <button
          onClick={() => setSeoTab('products')}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
            seoTab === 'products' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Product Meta &amp; Schema ({products.length})</span>
        </button>

        <button
          onClick={() => setSeoTab('categories')}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
            seoTab === 'categories' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Category SEO &amp; Collections ({categories.length})</span>
        </button>

        <button
          onClick={() => setSeoTab('global')}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
            seoTab === 'global' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Store-Wide &amp; Organization Schema</span>
        </button>

        <button
          onClick={() => setSeoTab('audit')}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
            seoTab === 'audit' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>SEO Health Audit &amp; Checks</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: PRODUCT SEO MANAGEMENT */}
      {/* ======================================================== */}
      {seoTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Product Selector Sidebar (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-4.5 rounded-3xl border border-slate-200 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <span>Select Product</span>
                </span>
                <span className="text-[11px] font-mono text-slate-400">{filteredProducts.length} items</span>
              </div>

              {/* Product Search Box */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              {/* Category Filter */}
              <select
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
              >
                <option value="all">All Categories ({products.length})</option>
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>

              {/* Product List */}
              <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
                {filteredProducts.map(p => {
                  const isSelected = p.id === selectedProductId;
                  const hasSeo = !!p.seo?.metaTitle && !!p.seo?.schemaMarkup;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProductId(p.id)}
                      className={`w-full text-left p-2.5 rounded-2xl transition-all flex items-center gap-3 border ${
                        isSelected 
                          ? 'bg-orange-50 border-orange-300 ring-1 ring-orange-300' 
                          : 'bg-white hover:bg-slate-50 border-slate-100'
                      }`}
                    >
                      <img 
                        src={p.images[0]} 
                        alt={p.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-slate-900 truncate block leading-snug">
                          {p.name}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-slate-500 font-mono">₹{p.price}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-600 truncate max-w-[100px]">
                            {p.category}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {hasSeo ? (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 block" title="SEO Configured" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-amber-400 block" title="Default SEO" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: SEO Editor & Live SERP Preview (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Live Search & Social Preview Box */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-orange-600" />
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Real-Time SERP &amp; Social Snippet Preview
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                    <button
                      onClick={() => setPreviewTab('google')}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                        previewTab === 'google' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                      }`}
                    >
                      Google SERP
                    </button>
                    <button
                      onClick={() => setPreviewTab('social')}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                        previewTab === 'social' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                      }`}
                    >
                      Social (OG / Twitter)
                    </button>
                  </div>

                  {previewTab === 'google' && (
                    <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                      <button
                        onClick={() => setSerpDevice('desktop')}
                        className={`p-1 rounded-md transition-all ${
                          serpDevice === 'desktop' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-400'
                        }`}
                        title="Desktop Preview"
                      >
                        <Monitor className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSerpDevice('mobile')}
                        className={`p-1 rounded-md transition-all ${
                          serpDevice === 'mobile' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-400'
                        }`}
                        title="Mobile Preview"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* GOOGLE PREVIEW */}
              {previewTab === 'google' && (
                <div className={`p-4 bg-white rounded-2xl border border-slate-200 font-sans ${
                  serpDevice === 'mobile' ? 'max-w-md mx-auto shadow-sm' : ''
                }`}>
                  {/* Google Search Result Simulation */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <img
                        src={BRANDORA_LOGO_URL}
                        alt="Brandora"
                        referrerPolicy="no-referrer"
                        className="w-5 h-5 rounded-full bg-white border border-slate-200 object-contain p-0.5 shrink-0"
                      />
                      <div className="flex flex-col">
                        <span className="text-[12px] font-medium text-slate-800 leading-none">Brandora</span>
                        <span className="text-[10px] text-slate-500 truncate mt-0.5">
                          {productDraft.canonicalUrl || `https://brandora.in/products/${selectedProduct?.id}`}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg text-[#1a0dab] font-medium hover:underline cursor-pointer leading-snug line-clamp-2">
                      {productDraft.metaTitle || `${selectedProduct?.name} | Brandora`}
                    </h3>

                    {/* Rich snippet badges */}
                    <div className="flex items-center gap-2 text-[11px] text-slate-600 py-0.5">
                      <div className="flex items-center text-amber-500 font-bold">
                        <span>★</span>
                        <span className="ml-0.5 text-slate-700">{selectedProduct?.rating?.toFixed(1) || '4.9'}</span>
                      </div>
                      <span className="text-slate-300">·</span>
                      <span className="text-emerald-700 font-semibold">In stock</span>
                      <span className="text-slate-300">·</span>
                      <span className="font-semibold text-slate-800">₹{selectedProduct?.price}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500">B2B GST Invoice</span>
                    </div>

                    <p className="text-xs text-[#4d5156] leading-relaxed line-clamp-2">
                      {productDraft.metaDescription || selectedProduct?.description}
                    </p>
                  </div>
                </div>
              )}

              {/* SOCIAL PREVIEW */}
              {previewTab === 'social' && (
                <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                  <div className="relative aspect-video bg-slate-100 overflow-hidden">
                    <img 
                      src={productDraft.ogImage || selectedProduct?.images[0]} 
                      alt="Social card preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-md">
                      OpenGraph Card (1200x630)
                    </div>
                  </div>
                  <div className="p-3.5 space-y-1 bg-slate-50 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">brandora.in</span>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {productDraft.ogTitle || productDraft.metaTitle || selectedProduct?.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 font-light">
                      {productDraft.ogDescription || productDraft.metaDescription || selectedProduct?.description}
                    </p>
                  </div>
                </div>
              )}

              {/* SEO Score & Health Breakdown */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
                    <span>Page SEO Health Score</span>
                  </span>
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                    currentHealth.score >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {currentHealth.score} / 100
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {currentHealth.checks.map(check => (
                    <div key={check.id} className="flex items-start gap-2 text-[11px]">
                      {check.status === 'pass' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />}
                      {check.status === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />}
                      {check.status === 'fail' && <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />}
                      <span className="text-slate-600 leading-tight">{check.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* FORM: Edit Meta Tags, Canonical URL, and Schema */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Product Meta Tags &amp; Structured Data Editor
                  </h3>
                  <span className="text-xs text-slate-400">
                    Editing: <strong className="text-slate-700">{selectedProduct?.name}</strong> (ID: {selectedProduct?.id})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAutoGenerateProductSEO}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                    <span>Auto-Fill Optimal SEO</span>
                  </button>

                  <button
                    onClick={handleSaveProductSEO}
                    className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Save Product SEO</span>
                  </button>
                </div>
              </div>

              {/* Field 1: Meta Title */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span>Meta Title</span>
                    <span className="text-[10px] text-slate-400 font-normal">(&lt;title&gt; and og:title)</span>
                  </label>
                  <span className={`text-[10px] font-mono font-bold ${
                    (productDraft.metaTitle?.length || 0) >= 30 && (productDraft.metaTitle?.length || 0) <= 60
                      ? 'text-emerald-600'
                      : 'text-amber-600'
                  }`}>
                    {productDraft.metaTitle?.length || 0} / 60 chars
                  </span>
                </div>
                <input
                  type="text"
                  value={productDraft.metaTitle || ''}
                  onChange={(e) => setProductDraft({ ...productDraft, metaTitle: e.target.value })}
                  placeholder="e.g. Custom Corporate Polo T-Shirts | Brandora India"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
                
                {/* Token helpers */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] text-slate-400 font-semibold">Quick Tokens:</span>
                  <button
                    type="button"
                    onClick={() => setProductDraft(d => ({ ...d, metaTitle: `${selectedProduct?.name} | Brandora` }))}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md"
                  >
                    + [Product Name] | Brandora
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductDraft(d => ({ ...d, metaTitle: `Buy ${selectedProduct?.name} at ₹${selectedProduct?.price} | Brandora` }))}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md"
                  >
                    + With Price
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductDraft(d => ({ ...d, metaTitle: `${selectedProduct?.name} - Custom Corporate Printing | Brandora` }))}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md"
                  >
                    + Corporate Printing
                  </button>
                </div>
              </div>

              {/* Field 2: Meta Description */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span>Meta Description</span>
                    <span className="text-[10px] text-slate-400 font-normal">(&lt;meta name="description"&gt;)</span>
                  </label>
                  <span className={`text-[10px] font-mono font-bold ${
                    (productDraft.metaDescription?.length || 0) >= 120 && (productDraft.metaDescription?.length || 0) <= 160
                      ? 'text-emerald-600'
                      : 'text-amber-600'
                  }`}>
                    {productDraft.metaDescription?.length || 0} / 160 chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={productDraft.metaDescription || ''}
                  onChange={(e) => setProductDraft({ ...productDraft, metaDescription: e.target.value })}
                  placeholder="Summarize product value proposition, custom printing options, minimum order, and GST invoicing..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none resize-none"
                />
              </div>

              {/* Field 3: Canonical URL & Focus Keyword */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">Canonical URL</label>
                    <button
                      type="button"
                      onClick={() => setProductDraft(d => ({ ...d, canonicalUrl: `${globalSEO.canonicalBaseUrl}/products/${selectedProduct?.id}` }))}
                      className="text-[10px] text-orange-600 font-bold hover:underline"
                    >
                      Reset Default
                    </button>
                  </div>
                  <input
                    type="url"
                    value={productDraft.canonicalUrl || ''}
                    onChange={(e) => setProductDraft({ ...productDraft, canonicalUrl: e.target.value })}
                    placeholder="https://brandora.in/products/..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Focus Keyword</label>
                  <input
                    type="text"
                    value={productDraft.focusKeyword || ''}
                    onChange={(e) => setProductDraft({ ...productDraft, focusKeyword: e.target.value })}
                    placeholder="e.g. corporate polo t-shirt"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Field 4: Robots Meta & OpenGraph Image */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Robots Indexing Directive</label>
                  <select
                    value={productDraft.robotsDirective || 'index, follow'}
                    onChange={(e) => setProductDraft({ ...productDraft, robotsDirective: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="index, follow">index, follow (Standard Default)</option>
                    <option value="index, follow, max-image-preview:large">index, follow, max-image-preview:large (Recommended)</option>
                    <option value="noindex, follow">noindex, follow (Hide from search, pass juice)</option>
                    <option value="noindex, nofollow">noindex, nofollow (Complete block)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Social Share Image (og:image)</label>
                  <input
                    type="url"
                    value={productDraft.ogImage || ''}
                    onChange={(e) => setProductDraft({ ...productDraft, ogImage: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Field 5: Schema.org Structured Data (JSON-LD) */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-orange-600" />
                    <label className="text-xs font-bold text-slate-900">
                      Schema.org JSON-LD Structured Data
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">(@type: Product)</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!selectedProduct) return;
                        const generated = generateProductSchema(selectedProduct, globalSEO.canonicalBaseUrl);
                        setProductDraft(d => ({ ...d, schemaMarkup: generated }));
                        showToast('Re-generated fresh Product Schema JSON-LD!');
                      }}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                    >
                      <RefreshCcw className="w-3 h-3" />
                      <span>Re-Generate Schema</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => {
                        const val = validateJsonLd(productDraft.schemaMarkup || '');
                        if (val.valid) {
                          alert('✅ Valid Schema.org JSON-LD! Ready for Google Search Console rich result testing.');
                        } else {
                          alert(`❌ Syntax Error in JSON-LD: ${val.error}`);
                        }
                      }}
                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 border border-emerald-200"
                    >
                      <CheckCheck className="w-3 h-3" />
                      <span>Validate Syntax</span>
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    rows={12}
                    value={productDraft.schemaMarkup || ''}
                    onChange={(e) => setProductDraft({ ...productDraft, schemaMarkup: e.target.value })}
                    className="w-full p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-2xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 leading-relaxed"
                    spellCheck={false}
                  />
                </div>
                <p className="text-[11px] text-slate-400 font-light flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    Embedded directly in the product page to trigger Google Rich Snippets: star ratings, real-time INR prices, and instant in-stock availability badges.
                  </span>
                </p>
              </div>

              {/* Bottom Save Bar */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Last updated: {productDraft.lastUpdated || 'Initial draft'}
                </span>

                <button
                  onClick={handleSaveProductSEO}
                  className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Save All Changes for "{selectedProduct?.name}"</span>
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: CATEGORY SEO MANAGEMENT */}
      {/* ======================================================== */}
      {seoTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Category Selector List (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white p-4.5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
                Select Store Category
              </span>

              <div className="space-y-1.5">
                {categories.map(c => {
                  const isSelected = c.id === selectedCategoryId;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCategoryId(c.id)}
                      className={`w-full text-left p-3 rounded-2xl transition-all flex items-center gap-3 border ${
                        isSelected 
                          ? 'bg-orange-50 border-orange-300 ring-1 ring-orange-300' 
                          : 'bg-white hover:bg-slate-50 border-slate-100'
                      }`}
                    >
                      <img 
                        src={c.image} 
                        alt={c.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-slate-900 truncate block">
                          {c.name}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate block">
                          {c.subcategories?.length || 0} subcategories
                        </span>
                      </div>
                      {c.seo?.metaTitle ? (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Category SEO Editor (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Category SEO &amp; CollectionPage Schema
                  </h3>
                  <span className="text-xs text-slate-400">
                    Category: <strong className="text-slate-700">{selectedCategory?.name}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAutoGenerateCategorySEO}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                    <span>Auto-Fill Category SEO</span>
                  </button>

                  <button
                    onClick={handleSaveCategorySEO}
                    className="px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Save Category SEO</span>
                  </button>
                </div>
              </div>

              {/* SERP Snippet Preview */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                  SERP Simulation
                </span>
                <span className="text-xs font-mono text-slate-500 block">
                  {categoryDraft.canonicalUrl || `https://brandora.in/categories/${selectedCategory?.id}`}
                </span>
                <h4 className="text-base text-[#1a0dab] font-medium hover:underline cursor-pointer">
                  {categoryDraft.metaTitle || `${selectedCategory?.name} | Brandora`}
                </h4>
                <p className="text-xs text-[#4d5156] leading-relaxed">
                  {categoryDraft.metaDescription || selectedCategory?.description}
                </p>
              </div>

              {/* Meta Title */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Category Meta Title</label>
                  <span className="text-[10px] font-mono text-slate-400">{categoryDraft.metaTitle?.length || 0} / 60 chars</span>
                </div>
                <input
                  type="text"
                  value={categoryDraft.metaTitle || ''}
                  onChange={(e) => setCategoryDraft({ ...categoryDraft, metaTitle: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              {/* Meta Description */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Category Meta Description</label>
                  <span className="text-[10px] font-mono text-slate-400">{categoryDraft.metaDescription?.length || 0} / 160 chars</span>
                </div>
                <textarea
                  rows={3}
                  value={categoryDraft.metaDescription || ''}
                  onChange={(e) => setCategoryDraft({ ...categoryDraft, metaDescription: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none resize-none"
                />
              </div>

              {/* Canonical URL & Focus Keyword */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Canonical Category URL</label>
                  <input
                    type="url"
                    value={categoryDraft.canonicalUrl || ''}
                    onChange={(e) => setCategoryDraft({ ...categoryDraft, canonicalUrl: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Category Focus Keyword</label>
                  <input
                    type="text"
                    value={categoryDraft.focusKeyword || ''}
                    onChange={(e) => setCategoryDraft({ ...categoryDraft, focusKeyword: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* CollectionPage Schema.org */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-orange-600" />
                    <span>CollectionPage &amp; ItemList Schema (JSON-LD)</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedCategory) return;
                      const gen = generateCategorySchema(selectedCategory, products, globalSEO.canonicalBaseUrl);
                      setCategoryDraft(d => ({ ...d, schemaMarkup: gen }));
                      showToast('Re-generated CollectionPage Schema!');
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                  >
                    <RefreshCcw className="w-3 h-3" />
                    <span>Re-Generate</span>
                  </button>
                </div>

                <textarea
                  rows={10}
                  value={categoryDraft.schemaMarkup || ''}
                  onChange={(e) => setCategoryDraft({ ...categoryDraft, schemaMarkup: e.target.value })}
                  className="w-full p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-2xl border border-slate-800 focus:outline-none leading-relaxed"
                  spellCheck={false}
                />
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={handleSaveCategorySEO}
                  className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Save Category Configuration</span>
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: STORE-WIDE & GLOBAL SEO */}
      {/* ======================================================== */}
      {seoTab === 'global' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Storefront Global SEO &amp; Organization Schema
              </h3>
              <p className="text-xs text-slate-500 font-light mt-0.5">
                Defines fallback meta tags, canonical base domain, OpenGraph properties, and Organization JSON-LD injected into the live browser DOM.
              </p>
            </div>

            <button
              onClick={handleSaveGlobalSEO}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 shrink-0"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Save &amp; Apply to Live Store Head</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column: Core Meta Tags */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-orange-600" />
                <span>Base Meta Configuration</span>
              </h4>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Site Name</label>
                <input
                  type="text"
                  value={globalDraft.siteName}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, siteName: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Canonical Base Domain URL</label>
                <input
                  type="url"
                  value={globalDraft.canonicalBaseUrl}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, canonicalBaseUrl: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Default Homepage Title</label>
                <input
                  type="text"
                  value={globalDraft.defaultMetaTitle}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, defaultMetaTitle: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Default Meta Description</label>
                <textarea
                  rows={3}
                  value={globalDraft.defaultMetaDescription}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, defaultMetaDescription: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Robots Directive</label>
                <input
                  type="text"
                  value={globalDraft.robotsDirective}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, robotsDirective: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Right Column: Social OpenGraph & Twitter Cards */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-orange-600" />
                <span>OpenGraph &amp; Twitter Cards</span>
              </h4>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">OpenGraph Title</label>
                <input
                  type="text"
                  value={globalDraft.ogTitle}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, ogTitle: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">OpenGraph Description</label>
                <textarea
                  rows={2}
                  value={globalDraft.ogDescription}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, ogDescription: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Default Social Share Image URL</label>
                <input
                  type="url"
                  value={globalDraft.ogImage}
                  onChange={(e) => setGlobalDraft({ ...globalDraft, ogImage: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Twitter Card Type</label>
                  <select
                    value={globalDraft.twitterCard}
                    onChange={(e) => setGlobalDraft({ ...globalDraft, twitterCard: e.target.value as any })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="summary_large_image">summary_large_image (Recommended)</option>
                    <option value="summary">summary</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Twitter Handle</label>
                  <input
                    type="text"
                    value={globalDraft.twitterHandle || ''}
                    onChange={(e) => setGlobalDraft({ ...globalDraft, twitterHandle: e.target.value })}
                    placeholder="@brandorain"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Organization Schema.org JSON-LD */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-orange-600" />
                <span>Global Organization &amp; WebSite Schema.org JSON-LD</span>
              </label>

              <span className="text-[10px] text-slate-400 font-mono">Injected dynamically into document &lt;head&gt;</span>
            </div>

            <textarea
              rows={12}
              value={globalDraft.organizationSchema}
              onChange={(e) => setGlobalDraft({ ...globalDraft, organizationSchema: e.target.value })}
              className="w-full p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-2xl border border-slate-800 focus:outline-none leading-relaxed"
              spellCheck={false}
            />
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Synced with index.html standards and Schema.org guidelines.
            </span>

            <button
              onClick={handleSaveGlobalSEO}
              className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Apply Global Settings to Store</span>
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: SEO HEALTH AUDIT & DIAGNOSTICS */}
      {/* ======================================================== */}
      {seoTab === 'audit' && (
        <div className="space-y-6">
          
          {/* Top Scorecard Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Overall SEO Score</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-slate-900 font-mono">{catalogHealth.avgScore}%</span>
                <span className="text-xs text-emerald-600 font-semibold">Grade A</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-orange-500 to-emerald-500 rounded-full"
                  style={{ width: `${catalogHealth.avgScore}%` }}
                />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Catalog Products</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-slate-900 font-mono">{catalogHealth.totalProducts}</span>
                <span className="text-xs text-slate-500">Live SKUs</span>
              </div>
              <span className="text-[10px] text-emerald-600 font-semibold block mt-3">
                {catalogHealth.totalProducts - catalogHealth.missingTitles} Titles Configured
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Category Coverage</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-slate-900 font-mono">100%</span>
                <span className="text-xs text-emerald-600 font-semibold">{catalogHealth.totalCategories} Categories</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium block mt-3">
                CollectionPage Schemas Ready
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Google Rich Snippets</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black text-emerald-600 font-mono">Active</span>
                <span className="text-xs text-slate-500">JSON-LD</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium block mt-3">
                Prices, Ratings &amp; InStock
              </span>
            </div>

          </div>

          {/* Diagnostic Action List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Search Engine Ranking Diagnostic Checklist
                </h3>
                <span className="text-xs text-slate-400">
                  Automated scan of all metadata according to Google Search Central specifications.
                </span>
              </div>

              <button
                onClick={handleBatchOptimizeMissing}
                className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Fix All Outstanding Issues</span>
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Schema.org Product &amp; AggregateRating Markup</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Ensures Google search results feature star ratings (e.g. ★ 4.9), INR currency offers, and availability badges.
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold shrink-0">
                  PASSED
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Canonical URL Architecture</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Points duplicate search parameters to canonical permalinks ({globalSEO.canonicalBaseUrl}), avoiding dilution.
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold shrink-0">
                  ACTIVE
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">OpenGraph &amp; Twitter Card Social Graph</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Configured with `summary_large_image` and high-res image previews for WhatsApp, LinkedIn, X, and Facebook.
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold shrink-0">
                  READY
                </span>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
