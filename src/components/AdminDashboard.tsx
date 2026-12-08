import { useState, useMemo } from 'react';
import { handleProductImageError } from '../utils/productImage';
import { 
  Briefcase, TrendingUp, DollarSign, Clock, CheckCircle, Search, 
  RefreshCw, FileDown, Check, X, ShieldAlert, BadgeInfo, FileText, 
  ArrowRight, Package, Tag, Plus, Edit, Trash2, Megaphone, Settings,
  Globe, Sparkles, CreditCard, Mail, MousePointer
} from 'lucide-react';
import {
  Inquiry,
  Product,
  Category,
  Order,
  AnnouncementConfig,
  StoreGlobalSEO,
  VisitingCardProduct,
  CustomerDesignUpload,
  CustomShapeQuoteRequest,
  LetterheadConfig,
  BillBookConfig,
  EnvelopeConfig,
  MousePadConfig,
  MarketingBannerConfig,
  MarketingPosterConfig,
  TentCardConfig,
} from '../types';
import SEOManagementSection from './SEOManagementSection';
import AdminVisitingCardsManager from './AdminVisitingCardsManager';
import AdminLetterheadManager from './AdminLetterheadManager';
import AdminBillBookManager from './AdminBillBookManager';
import AdminEnvelopeManager from './AdminEnvelopeManager';
import AdminMousePadManager from './AdminMousePadManager';
import AdminMarketingBannerManager from './AdminMarketingBannerManager';
import AdminMarketingPosterManager from './AdminMarketingPosterManager';
import AdminTentCardManager from './AdminTentCardManager';
import { INITIAL_GLOBAL_SEO, BRANDORA_LOGO_URL } from '../data';
import { INITIAL_LETTERHEAD_CONFIG } from '../letterheadData';
import { INITIAL_BILL_BOOK_CONFIG } from '../billBookData';
import { INITIAL_ENVELOPE_CONFIG } from '../envelopeData';
import { INITIAL_MOUSE_PAD_CONFIG } from '../mousePadData';
import { INITIAL_MARKETING_BANNER_CONFIG } from '../bannerData';
import { INITIAL_MARKETING_POSTER_CONFIG } from '../posterData';
import { INITIAL_TENT_CARD_CONFIG } from '../tentCardData';

interface AdminDashboardProps {
  inquiries: Inquiry[];
  onUpdateInquiryStatus: (id: string, newStatus: Inquiry['status']) => void;
  onDeleteInquiry: (id: string) => void;
  products?: Product[];
  onUpdateProduct?: (product: Product) => void;
  onAddProduct?: (product: Product) => void;
  onDeleteProduct?: (id: string) => void;
  categories?: Category[];
  onUpdateCategory?: (category: Category) => void;
  orders?: Order[];
  onUpdateOrderStatus?: (orderId: string, status: Order['status']) => void;
  announcement?: AnnouncementConfig;
  onUpdateAnnouncement?: (announcement: AnnouncementConfig) => void;
  globalSEO?: StoreGlobalSEO;
  onUpdateGlobalSEO?: (seo: StoreGlobalSEO) => void;
  visitingCards?: VisitingCardProduct[];
  onAddVisitingCard?: (card: VisitingCardProduct) => void;
  onUpdateVisitingCard?: (card: VisitingCardProduct) => void;
  onDeleteVisitingCard?: (cardId: string) => void;
  customerDesigns?: CustomerDesignUpload[];
  onUpdateDesignStatus?: (designId: string, status: CustomerDesignUpload['status']) => void;
  onDeleteDesign?: (designId: string) => void;
  customQuotes?: CustomShapeQuoteRequest[];
  onUpdateCustomQuote?: (quote: CustomShapeQuoteRequest) => void;
  onDeleteCustomQuote?: (quoteId: string) => void;
  onPreviewVisitingCard?: (card: VisitingCardProduct) => void;
  letterheadConfig?: LetterheadConfig;
  onUpdateLetterheadConfig?: (config: LetterheadConfig) => void;
  onPreviewLetterhead?: () => void;
  billBookConfig?: BillBookConfig;
  onUpdateBillBookConfig?: (config: BillBookConfig) => void;
  onPreviewBillBook?: () => void;
  envelopeConfig?: EnvelopeConfig;
  onUpdateEnvelopeConfig?: (config: EnvelopeConfig) => void;
  onPreviewEnvelope?: () => void;
  mousePadConfig?: MousePadConfig;
  onUpdateMousePadConfig?: (config: MousePadConfig) => void;
  onPreviewMousePad?: () => void;
  marketingBannerConfig?: MarketingBannerConfig;
  onUpdateMarketingBannerConfig?: (config: MarketingBannerConfig) => void;
  onPreviewMarketingBanner?: () => void;
  marketingPosterConfig?: MarketingPosterConfig;
  onUpdateMarketingPosterConfig?: (config: MarketingPosterConfig) => void;
  onPreviewMarketingPoster?: () => void;
  tentCardConfig?: TentCardConfig;
  onUpdateTentCardConfig?: (config: TentCardConfig) => void;
  onPreviewTentCard?: () => void;
}

export default function AdminDashboard({
  inquiries,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  products = [],
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct,
  categories = [],
  onUpdateCategory,
  orders = [],
  onUpdateOrderStatus,
  announcement,
  onUpdateAnnouncement,
  globalSEO = INITIAL_GLOBAL_SEO,
  onUpdateGlobalSEO,
  visitingCards = [],
  onAddVisitingCard,
  onUpdateVisitingCard,
  onDeleteVisitingCard,
  customerDesigns = [],
  onUpdateDesignStatus,
  onDeleteDesign,
  customQuotes = [],
  onUpdateCustomQuote,
  onDeleteCustomQuote,
  onPreviewVisitingCard,
  letterheadConfig = INITIAL_LETTERHEAD_CONFIG,
  onUpdateLetterheadConfig,
  onPreviewLetterhead,
  billBookConfig = INITIAL_BILL_BOOK_CONFIG,
  onUpdateBillBookConfig,
  onPreviewBillBook,
  envelopeConfig = INITIAL_ENVELOPE_CONFIG,
  onUpdateEnvelopeConfig,
  onPreviewEnvelope,
  mousePadConfig = INITIAL_MOUSE_PAD_CONFIG,
  onUpdateMousePadConfig,
  onPreviewMousePad,
  marketingBannerConfig = INITIAL_MARKETING_BANNER_CONFIG,
  onUpdateMarketingBannerConfig,
  onPreviewMarketingBanner,
  marketingPosterConfig = INITIAL_MARKETING_POSTER_CONFIG,
  onUpdateMarketingPosterConfig,
  onPreviewMarketingPoster,
  tentCardConfig = INITIAL_TENT_CARD_CONFIG,
  onUpdateTentCardConfig,
  onPreviewTentCard,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'inquiries' | 'orders' | 'visiting-cards' | 'letterhead' | 'bill-book' | 'envelopes' | 'mouse-pad' | 'marketing-posters' | 'marketing-banners' | 'tent-cards' | 'products' | 'seo' | 'announcement' | 'settings'>('inquiries');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  // Announcement state
  const [announcementText, setAnnouncementText] = useState(
    announcement?.text || '✨ Nationwide Delivery Across 24,000+ PIN Codes | Free Sample Kit with Bulk Inquiries | 100% Reprint Quality Guarantee'
  );
  const [announcementLinkText, setAnnouncementLinkText] = useState(announcement?.linkText || 'Request Sample');
  const [announcementEnabled, setAnnouncementEnabled] = useState(announcement?.enabled ?? true);
  const [announcementSaved, setAnnouncementSaved] = useState(false);

  // New Product Modal State
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState(categories[0]?.name || 'Custom T-shirts and Apparel');
  const [newProdPrice, setNewProdPrice] = useState(499);
  const [newProdMrp, setNewProdMrp] = useState(899);
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600');
  const [newProdDesc, setNewProdDesc] = useState('');

  // Editing Product state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);

  // Metrics
  const metrics = useMemo(() => {
    const totalInquiries = inquiries.length;
    const pendingInquiries = inquiries.filter(i => i.status === 'pending').length;
    const totalOrders = orders.length;
    const orderRevenue = orders.reduce((sum, ord) => sum + ord.total, 0);
    const pipelineValue = inquiries.reduce((sum, curr) => sum + (curr.quantity * 450), 0);

    return { totalInquiries, pendingInquiries, totalOrders, orderRevenue, pipelineValue };
  }, [inquiries, orders]);

  // Filtered Inquiries
  const filteredInquiries = useMemo(() => {
    return inquiries.filter(inq => {
      const matchesSearch = 
        inq.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inq.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inq.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inq.id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [inquiries, searchTerm, statusFilter]);

  const handleSaveAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateAnnouncement) {
      onUpdateAnnouncement({
        text: announcementText,
        linkText: announcementLinkText,
        linkPage: 'bulk-order',
        enabled: announcementEnabled,
      });
    }
    setAnnouncementSaved(true);
    setTimeout(() => setAnnouncementSaved(false), 2500);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName) return;

    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: newProdName,
      category: newProdCategory,
      description: newProdDesc || 'Brandora premium manufactured B2B product tailored for company branding.',
      images: [newProdImage],
      mrp: newProdMrp,
      price: newProdPrice,
      rating: 5.0,
      reviewsCount: 1,
      colors: [{ name: 'Black', hex: '#18181B' }, { name: 'Navy', hex: '#1E3A8A' }],
      inStock: true,
      bulkPricing: [
        { minQty: 10, pricePerUnit: newProdPrice },
        { minQty: 50, pricePerUnit: Math.round(newProdPrice * 0.85) },
        { minQty: 250, pricePerUnit: Math.round(newProdPrice * 0.75) },
      ],
      features: ['High-Density Print Quality', 'B2B GST Invoicing Supported', 'Fast Turnaround'],
      availabilityStatus: 'in_stock',
    };

    if (onAddProduct) onAddProduct(newProd);
    setShowAddProductModal(false);
    setNewProdName('');
    setNewProdDesc('');
    alert(`Product "${newProd.name}" added to Brandora Catalog!`);
  };

  return (
    <section className="py-10 bg-slate-50 min-h-screen text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-4">
            <img
              src={BRANDORA_LOGO_URL}
              alt="BRANDORA"
              referrerPolicy="no-referrer"
              className="h-[82px] w-auto object-contain shrink-0 bg-white rounded-xl p-1.5 border border-slate-200/80 shadow-2xs"
            />
            <div>
              <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">Brandora Corporate Control Hub</span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
                Procurement &amp; Store Management Panel
              </h1>
              <p className="text-xs text-slate-500 font-light mt-1">
                Manage incoming corporate leads, modify live products and prices, track customer purchase orders, and configure real-time announcements.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-100 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Control Hub Online</span>
            </span>
          </div>
        </div>

        {/* 4 Scorecard Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Bulk Inquiries</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5 block">{metrics.totalInquiries}</span>
              <span className="text-[10px] text-amber-600 font-semibold">{metrics.pendingInquiries} Pending Quote</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Customer Orders</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5 block">{metrics.totalOrders}</span>
              <span className="text-[10px] text-emerald-600 font-semibold">Processed via Gateway</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total B2B Revenue</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5 block">
                ₹{metrics.orderRevenue.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-emerald-600 font-semibold">18% GST Compliant</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pipeline Valuation</span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-0.5 block">
                ₹{metrics.pipelineValue.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-orange-600 font-semibold">Active Inquiries</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-white rounded-2xl p-1 shadow-2xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'inquiries' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Bulk Inquiries &amp; Leads ({inquiries.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'orders' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Customer Orders ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('visiting-cards')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'visiting-cards' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Visiting Cards &amp; Designs ({visitingCards.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('letterhead')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'letterhead' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Letter Head Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('bill-book')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'bill-book' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Bill Book Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('envelopes')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'envelopes' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Envelopes Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('mouse-pad')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'mouse-pad' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MousePointer className="w-3.5 h-3.5" />
            <span>Mouse Pad Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('marketing-posters')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'marketing-posters' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Marketing Posters</span>
          </button>

          <button
            onClick={() => setActiveTab('marketing-banners')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'marketing-banners' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Marketing Banners</span>
          </button>

          <button
            onClick={() => setActiveTab('tent-cards')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'tent-cards' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Tent Cards</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'products' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Products &amp; Inventory ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('seo')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'seo' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>SEO &amp; Schema Manager</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
              activeTab === 'seo' ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-600'
            }`}>
              All-in-One
            </span>
          </button>

          <button
            onClick={() => setActiveTab('announcement')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 ${
              activeTab === 'announcement' ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Announcement Bar &amp; Promo</span>
          </button>
        </div>

        {/* TAB 1: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
              <div className="relative flex-1 max-w-md">
                <input 
                  type="text"
                  placeholder="Search by company, contact person, product, ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">Filter Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white text-slate-700 font-semibold"
                >
                  <option value="all">All Inquiries</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="quoted">Quoted</option>
                  <option value="approved">Approved</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Inquiries Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left divide-y divide-slate-100">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Inquiry ID</th>
                      <th className="py-3 px-4">Client Company</th>
                      <th className="py-3 px-4">Product &amp; Qty</th>
                      <th className="py-3 px-4">Deadline</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {filteredInquiries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          No inquiries match the current search filter.
                        </td>
                      </tr>
                    ) : (
                      filteredInquiries.map((inq) => (
                        <tr key={inq.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">{inq.id}</td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900 block">{inq.companyName}</span>
                            <span className="text-[11px] text-slate-400 block">{inq.contactName} • {inq.email}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold block truncate max-w-xs">{inq.productName}</span>
                            <span className="text-[11px] font-bold text-orange-600">{inq.quantity} units</span>
                          </td>
                          <td className="py-3 px-4 text-slate-500">{inq.deadline}</td>
                          <td className="py-3 px-4">
                            <select
                              value={inq.status}
                              onChange={(e) => onUpdateInquiryStatus(inq.id, e.target.value as any)}
                              className="px-2 py-1 text-xs rounded-lg font-bold border border-slate-200 bg-white"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="quoted">Quoted</option>
                              <option value="approved">Approved</option>
                              <option value="completed">Completed</option>
                            </select>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => setSelectedInquiry(inq)}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
                              >
                                View Notes
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Delete inquiry ${inq.id}?`)) onDeleteInquiry(inq.id);
                                }}
                                className="p-1 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Inquiry Detail Modal */}
            {selectedInquiry && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
                <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Inquiry Dossier</span>
                      <h3 className="text-base font-black text-slate-900">{selectedInquiry.companyName}</h3>
                      <p className="text-slate-500">{selectedInquiry.contactName} ({selectedInquiry.phone})</p>
                    </div>
                    <button onClick={() => setSelectedInquiry(null)} className="p-1 text-slate-400 hover:text-slate-700">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl space-y-1.5 border border-slate-100">
                    <p><strong>Item:</strong> {selectedInquiry.productName} ({selectedInquiry.quantity} units)</p>
                    <p><strong>Target Deadline:</strong> {selectedInquiry.deadline}</p>
                    <p><strong>GST Number:</strong> {selectedInquiry.gstNumber || 'Not specified'}</p>
                  </div>

                  {selectedInquiry.notes && (
                    <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-100 text-slate-700 space-y-1">
                      <span className="font-bold text-amber-900 block">Customization Instructions:</span>
                      <p className="font-light leading-relaxed">{selectedInquiry.notes}</p>
                    </div>
                  )}

                  {selectedInquiry.logoUrl && (
                    <div>
                      <span className="font-bold text-slate-800 block mb-1">Uploaded Brand Artwork:</span>
                      <img src={selectedInquiry.logoUrl} alt="Logo" className="w-20 h-20 object-contain rounded-xl border p-1 bg-slate-50" />
                    </div>
                  )}

                  {selectedInquiry.uploadedFileDataUrl && selectedInquiry.uploadedFileName && (
                    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                      <span className="font-bold text-slate-800 block mb-1">Uploaded design:</span>
                      <a
                        href={selectedInquiry.uploadedFileDataUrl}
                        download={selectedInquiry.uploadedFileName}
                        className="text-blue-700 underline underline-offset-2"
                      >
                        {selectedInquiry.uploadedFileName}
                        {selectedInquiry.uploadedFileSize ? ` · ${selectedInquiry.uploadedFileSize}` : ''}
                      </a>
                      {selectedInquiry.uploadedFileType?.startsWith('image/') && (
                        <img
                          src={selectedInquiry.uploadedFileDataUrl}
                          alt="Uploaded banner design preview"
                          className="mt-2 max-h-32 max-w-full rounded-lg border border-blue-100 bg-white object-contain"
                        />
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => setSelectedInquiry(null)}
                    className="w-full py-2 bg-slate-900 text-white rounded-xl font-bold text-xs"
                  >
                    Close Dossier
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: CUSTOMER ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left divide-y divide-slate-100">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Order ID &amp; Date</th>
                    <th className="py-3 px-4">Customer / Company</th>
                    <th className="py-3 px-4">Items Summary</th>
                    <th className="py-3 px-4">Total Amount</th>
                    <th className="py-3 px-4">Fulfillment Status</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No customer orders placed yet. Orders placed via checkout will appear here in real-time.
                      </td>
                    </tr>
                  ) : (
                    orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900 block">{ord.id}</span>
                          <span className="text-[10px] text-slate-400">{ord.date}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 block">{ord.shippingAddress.company || ord.shippingAddress.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{ord.shippingAddress.city}, {ord.shippingAddress.pinCode}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold block">{ord.items.length} product(s)</span>
                          <span className="text-[10px] text-slate-400 truncate max-w-xs block">
                            {ord.items.map(i => `${i.product.name} (x${i.quantity})`).join(', ')}
                          </span>
                          {ord.items.some(i => i.visitingCardConfig) && (
                            <div className="mt-1 space-y-0.5">
                              {ord.items.filter(i => i.visitingCardConfig).map((vcItem, idx) => (
                                <span key={idx} className="text-[10px] text-orange-700 font-semibold block truncate max-w-xs">
                                  {vcItem.visitingCardConfig?.designFileName
                                    ? `Design: ${vcItem.visitingCardConfig.designFileName}`
                                    : vcItem.visitingCardConfig?.requestCustomDesign
                                      ? 'Custom Design Requested'
                                      : `${vcItem.visitingCardConfig?.gsm} · ${vcItem.visitingCardConfig?.finish}`}
                                </span>
                              ))}
                            </div>
                          )}
                          {ord.items.some(i => i.letterheadConfig) && (
                            <div className="mt-1 space-y-0.5">
                              {ord.items.filter(i => i.letterheadConfig).map((lhItem, idx) => (
                                <span key={idx} className="text-[10px] text-orange-700 font-semibold block truncate max-w-xs">
                                  {lhItem.letterheadConfig?.paperType} · {lhItem.letterheadConfig?.deliverySpeed}
                                  {lhItem.letterheadConfig?.pinCode ? ` (PIN ${lhItem.letterheadConfig.pinCode})` : ''}
                                  {lhItem.letterheadConfig?.designFileName ? ` · File: ${lhItem.letterheadConfig.designFileName}` : ''}
                                </span>
                              ))}
                            </div>
                          )}
                          {ord.items.some(i => i.billBookConfig) && (
                            <div className="mt-1 space-y-0.5">
                              {ord.items.filter(i => i.billBookConfig).map((bbItem, idx) => (
                                <span key={idx} className="text-[10px] text-orange-700 font-semibold block truncate max-w-xs">
                                  Bill Book ({bbItem.billBookConfig?.sizeLabel})
                                  {bbItem.billBookConfig?.magneticOption ? ' · Magnetic' : ''} · {bbItem.billBookConfig?.deliverySpeed}
                                  {bbItem.billBookConfig?.designFileName
                                    ? ` · File: ${bbItem.billBookConfig.designFileName}`
                                    : bbItem.billBookConfig?.businessName
                                      ? ` · ${bbItem.billBookConfig.businessName}`
                                      : ''}
                                </span>
                              ))}
                            </div>
                          )}
                          {ord.items.some(i => i.envelopeConfig) && (
                            <div className="mt-1 space-y-0.5">
                              {ord.items.filter(i => i.envelopeConfig).map((envItem, idx) => (
                                <span key={idx} className="text-[10px] text-orange-700 font-semibold block truncate max-w-xs">
                                  Envelopes ({envItem.envelopeConfig?.sizeLabel} · {envItem.envelopeConfig?.paperStock})
                                  {envItem.envelopeConfig?.securityTint ? ' · Security Tint' : ''}
                                  {envItem.envelopeConfig?.prePrintedReturnAddress ? ' · Pre-Printed' : ''}
                                  {envItem.envelopeConfig?.designFileName
                                    ? ` · File: ${envItem.envelopeConfig.designFileName}`
                                    : envItem.envelopeConfig?.templateCategory
                                      ? ` · ${envItem.envelopeConfig.templateCategory}`
                                      : ''}
                                </span>
                              ))}
                            </div>
                          )}
                          {ord.items.some(i => i.mousePadConfig) && (
                            <div className="mt-1 space-y-0.5">
                              {ord.items.filter(i => i.mousePadConfig).map((mpItem, idx) => (
                                <span key={idx} className="text-[10px] text-orange-700 font-semibold block truncate max-w-xs">
                                  Mouse Pad ({mpItem.mousePadConfig?.thicknessName} {mpItem.mousePadConfig?.thicknessSpec}) · {mpItem.mousePadConfig?.deliverySpeed}
                                  {mpItem.mousePadConfig?.designFileName
                                    ? ` · File: ${mpItem.mousePadConfig.designFileName}`
                                    : mpItem.mousePadConfig?.templateName
                                      ? ` · ${mpItem.mousePadConfig.templateName}`
                                      : ''}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          ₹{ord.total.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={ord.status}
                            onChange={(e) => {
                              if (onUpdateOrderStatus) onUpdateOrderStatus(ord.id, e.target.value as any);
                            }}
                            className="px-2 py-1 text-xs rounded-lg font-bold border border-slate-200 bg-white"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Artwork Approved">Artwork Approved</option>
                            <option value="In Production">In Production</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => window.print()}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
                          >
                            Print Invoice
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2.5: VISITING CARDS, DESIGNS & CUSTOM QUOTATIONS */}
        {activeTab === 'visiting-cards' && (
          <AdminVisitingCardsManager
            cards={visitingCards}
            onAddCard={onAddVisitingCard || (() => {})}
            onUpdateCard={onUpdateVisitingCard || (() => {})}
            onDeleteCard={onDeleteVisitingCard || (() => {})}
            designs={customerDesigns}
            onUpdateDesignStatus={onUpdateDesignStatus || (() => {})}
            onDeleteDesign={onDeleteDesign || (() => {})}
            customQuotes={customQuotes}
            onUpdateCustomQuote={onUpdateCustomQuote || (() => {})}
            onDeleteCustomQuote={onDeleteCustomQuote || (() => {})}
            onPreviewCard={onPreviewVisitingCard}
          />
        )}

        {/* TAB 2.6: LETTER HEAD MANAGER */}
        {activeTab === 'letterhead' && (
          <AdminLetterheadManager
            config={letterheadConfig}
            onUpdateConfig={onUpdateLetterheadConfig || (() => {})}
            orders={orders}
            onUpdateOrderStatus={onUpdateOrderStatus}
            onPreviewLive={onPreviewLetterhead}
          />
        )}

        {/* TAB 2.7: BILL BOOK MANAGER */}
        {activeTab === 'bill-book' && (
          <AdminBillBookManager
            config={billBookConfig}
            onUpdateConfig={onUpdateBillBookConfig || (() => {})}
            orders={orders}
            onUpdateOrderStatus={onUpdateOrderStatus}
            onPreviewLive={onPreviewBillBook}
          />
        )}

        {/* TAB 2.8: ENVELOPES MANAGER */}
        {activeTab === 'envelopes' && (
          <AdminEnvelopeManager
            config={envelopeConfig}
            onUpdateConfig={onUpdateEnvelopeConfig || (() => {})}
            orders={orders}
            onUpdateOrderStatus={onUpdateOrderStatus}
            onPreviewLive={onPreviewEnvelope}
          />
        )}

        {/* TAB 2.9: CUSTOM MOUSE PAD MANAGER */}
        {activeTab === 'mouse-pad' && (
          <AdminMousePadManager
            config={mousePadConfig}
            onUpdateConfig={onUpdateMousePadConfig || (() => {})}
            orders={orders}
            onUpdateOrderStatus={onUpdateOrderStatus}
            onPreviewLive={onPreviewMousePad}
          />
        )}

        {activeTab === 'marketing-posters' && (
          <AdminMarketingPosterManager
            config={marketingPosterConfig}
            onUpdateConfig={onUpdateMarketingPosterConfig || (() => {})}
            onPreviewLive={onPreviewMarketingPoster}
          />
        )}

        {activeTab === 'marketing-banners' && (
          <AdminMarketingBannerManager
            config={marketingBannerConfig}
            onUpdateConfig={onUpdateMarketingBannerConfig || (() => {})}
            onPreviewLive={onPreviewMarketingBanner}
          />
        )}

        {activeTab === 'tent-cards' && (
          <AdminTentCardManager
            config={tentCardConfig}
            onUpdateConfig={onUpdateTentCardConfig || (() => {})}
            onPreviewLive={onPreviewTentCard}
          />
        )}

        {/* TAB 3: PRODUCTS & CATALOG INVENTORY */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-600">
                Total Products Active: {products.length}
              </span>
              <button
                onClick={() => setShowAddProductModal(true)}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Catalog Product</span>
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left divide-y divide-slate-100">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Base Price</th>
                      <th className="py-3 px-4">MRP</th>
                      <th className="py-3 px-4">Stock Status</th>
                      <th className="py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {products.map((prod) => {
                      const isEditing = editingProductId === prod.id;
                      return (
                        <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 flex items-center gap-3">
                            <img src={prod.images[0]} alt={prod.name} className="w-10 h-10 rounded-lg object-contain bg-slate-50 border p-1 shrink-0" onError={handleProductImageError} />
                            <div className="min-w-0 max-w-xs">
                              <span className="font-bold text-slate-900 truncate block">{prod.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">{prod.id}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-500 truncate max-w-xs">{prod.category}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">
                            {isEditing ? (
                              <div className="flex items-center gap-1">
                                <span>₹</span>
                                <input 
                                  type="number"
                                  value={editPrice}
                                  onChange={(e) => setEditPrice(parseInt(e.target.value) || 0)}
                                  className="w-16 px-1.5 py-0.5 border rounded text-xs"
                                />
                                <button
                                  onClick={() => {
                                    if (onUpdateProduct) onUpdateProduct({ ...prod, price: editPrice });
                                    setEditingProductId(null);
                                  }}
                                  className="p-1 bg-emerald-600 text-white rounded text-[10px]"
                                >
                                  Save
                                </button>
                              </div>
                            ) : (
                              <span>₹{prod.price}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-400">₹{prod.mrp}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              prod.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                            }`}>
                              {prod.inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingProductId(prod.id);
                                  setEditPrice(prod.price);
                                }}
                                className="p-1 text-slate-600 hover:text-slate-900"
                                title="Edit Price"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              {onDeleteProduct && (
                                <button
                                  onClick={() => {
                                    if (confirm(`Remove product ${prod.name}?`)) onDeleteProduct(prod.id);
                                  }}
                                  className="p-1 text-red-500 hover:text-red-700"
                                  title="Delete Product"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add Product Modal */}
            {showAddProductModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
                <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 text-xs">
                  <div className="flex justify-between items-center border-b pb-3">
                    <h3 className="text-sm font-bold text-slate-900">Add New Product to Catalog</h3>
                    <button onClick={() => setShowAddProductModal(false)}>
                      <X className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateProduct} className="space-y-3">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Product Title *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Executive Bamboo Stylus Pen"
                        value={newProdName}
                        onChange={(e) => setNewProdName(e.target.value)}
                        className="w-full px-3 py-2 border rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Category</label>
                      <select
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Unit Price (₹) *</label>
                        <input 
                          type="number" 
                          required
                          value={newProdPrice}
                          onChange={(e) => setNewProdPrice(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">MRP (₹)</label>
                        <input 
                          type="number" 
                          value={newProdMrp}
                          onChange={(e) => setNewProdMrp(parseInt(e.target.value) || 0)}
                          className="w-full px-3 py-2 border rounded-xl"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Image URL</label>
                      <input 
                        type="url" 
                        value={newProdImage}
                        onChange={(e) => setNewProdImage(e.target.value)}
                        className="w-full px-3 py-2 border rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={newProdDesc}
                        onChange={(e) => setNewProdDesc(e.target.value)}
                        placeholder="Key product specifications and branding capabilities..."
                        className="w-full px-3 py-2 border rounded-xl text-xs"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddProductModal(false)}
                        className="w-1/2 py-2 border rounded-xl font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="w-1/2 py-2 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700"
                      >
                        Create Product
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 4: SEO & SCHEMA MANAGEMENT */}
        {activeTab === 'seo' && (
          <SEOManagementSection
            products={products}
            onUpdateProduct={onUpdateProduct}
            categories={categories}
            onUpdateCategory={onUpdateCategory}
            globalSEO={globalSEO}
            onUpdateGlobalSEO={onUpdateGlobalSEO || (() => {})}
          />
        )}

        {/* TAB 5: ANNOUNCEMENT BAR & PROMOTIONS */}
        {activeTab === 'announcement' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs max-w-2xl space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-1">
                Header Announcement Bar Controller
              </h3>
              <p className="text-xs text-slate-500 font-light">
                Configure real-time storewide banners, delivery announcements, and bulk-order promotions visible across all pages.
              </p>
            </div>

            <form onSubmit={handleSaveAnnouncement} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Announcement Message Text
                </label>
                <textarea
                  rows={3}
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Call-to-Action Link Text (Optional)
                </label>
                <input 
                  type="text"
                  placeholder="e.g. Request Bulk Quote"
                  value={announcementLinkText}
                  onChange={(e) => setAnnouncementLinkText(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input 
                  type="checkbox"
                  checked={announcementEnabled}
                  onChange={(e) => setAnnouncementEnabled(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500"
                />
                <span className="font-semibold text-slate-700">Display announcement bar on website</span>
              </label>

              {announcementSaved && (
                <div className="p-3 bg-emerald-50 text-emerald-700 font-bold rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Announcement bar updated successfully on live header!</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-colors shadow-xs"
                >
                  Publish Announcement Changes
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </section>
  );
}
