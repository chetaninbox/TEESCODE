/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import CategoryScroll from './components/CategoryScroll';
import PromoGrid from './components/PromoGrid';
import InfiniteMarquee from './components/InfiniteMarquee';
import ProductCard from './components/ProductCard';
import QuickViewModal from './components/QuickViewModal';
import ProductCustomizerModal from './components/ProductCustomizerModal';
import ProductDetailPage from './components/ProductDetailPage';
import CheckoutModal from './components/CheckoutModal';
import CustomerAccountPage from './components/CustomerAccountPage';
import WelcomeKitsSection from './components/WelcomeKitsSection';
import BulkQuotePage from './components/BulkQuotePage';
import AdminDashboard from './components/AdminDashboard';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import Drawers from './components/Drawers';
import TShirtDetailPage from './components/TShirtDetailPage';
import { 
  WhyChooseBrandoraSection,
  HowCustomizationWorksSection,
  CategoryShowcaseSection,
  BulkOrderInquiryBanner,
  TestimonialsSection, 
  FAQSection, 
  NewsletterSection 
} from './components/HomepageSections';
import Footer from './components/Footer';
import VisitingCardsPage from './components/VisitingCardsPage';
import VisitingCardDetailPage from './components/VisitingCardDetailPage';
import LetterheadDetailPage from './components/LetterheadDetailPage';
import BillBookDetailPage from './components/BillBookDetailPage';
import EnvelopeDetailPage from './components/EnvelopeDetailPage';
import MousePadDetailPage from './components/MousePadDetailPage';
import SignageProductPage from './components/SignageProductPage';
import MarketingPosterPage from './components/MarketingPosterPage';
import MarketingBannerPage from './components/MarketingBannerPage';
import TentCardProductPage from './components/TentCardProductPage';

import { PRODUCTS as INITIAL_PRODUCTS, CATEGORIES as INITIAL_CATEGORIES, INITIAL_ANNOUNCEMENT, INITIAL_GLOBAL_SEO } from './data';
import {
  INITIAL_VISITING_CARDS,
  INITIAL_CUSTOMER_DESIGNS,
  INITIAL_CUSTOM_QUOTES,
  STANDARD_VISITING_CARD_IMAGE,
} from './visitingCardsData';
import {
  INITIAL_LETTERHEAD_CONFIG,
  letterheadConfigToProduct,
} from './letterheadData';
import {
  INITIAL_BILL_BOOK_CONFIG,
  billBookConfigToProduct,
} from './billBookData';
import {
  INITIAL_ENVELOPE_CONFIG,
  envelopeConfigToProduct,
} from './envelopeData';
import {
  INITIAL_MOUSE_PAD_CONFIG,
  mousePadConfigToProduct,
} from './mousePadData';
import {
  Product,
  CartItem,
  Inquiry,
  Order,
  Category,
  AnnouncementConfig,
  StoreGlobalSEO,
  VisitingCardProduct,
  VisitingCardReview,
  CustomerDesignUpload,
  CustomShapeQuoteRequest,
  LetterheadConfig,
  BillBookConfig,
  EnvelopeConfig,
  MousePadConfig,
  MarketingBannerConfig,
  MarketingPosterConfig,
  TentCardConfig,
} from './types';
import {
  INITIAL_MARKETING_BANNER_CONFIG,
} from './bannerData';
import {
  INITIAL_MARKETING_POSTER_CONFIG,
  marketingPosterConfigToProduct,
} from './posterData';
import { INITIAL_TENT_CARD_CONFIG, tentCardConfigToProduct } from './tentCardData';
import { applySEOToDocument } from './utils/seoUtils';
import { Sparkles, ArrowRight, Grid, LayoutGrid, SlidersHorizontal, Check, CreditCard, ShieldCheck, Upload } from 'lucide-react';

const APP_BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

export default function App() {
  // Navigation & Page State
  const [activePage, setActivePageState] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const setActivePage = (page: string, routeOverride?: string) => {
    setActivePageState(page);

    const paths: Record<string, string> = {
      home: '/',
      'all-products': '/products',
      'bulk-order': '/bulk-orders',
      account: '/account',
      admin: '/admin',
      about: '/about',
      contact: '/contact',
      'tshirt-detail': '/custom-tshirts',
      'visiting-cards': '/visiting-cards',
      'letterhead-detail': '/stationery/letter-head',
      'billbook-detail': '/stationery/bill-book',
      'envelope-detail': '/stationery/envelopes',
      'mousepad-detail': '/stationery/custom-mouse-pad',
      'signage-product': '/signage-marketing-standees',
      'tent-card': '/signage-marketing-tent-cards',
      'marketing-poster': '/signage-marketing-posters',
      'marketing-banner': '/signage-marketing-banners',
    };

    let path = routeOverride || paths[page];
    if (!routeOverride && page === 'visiting-card-detail') {
      const card = visitingCards.find((item) => item.id === selectedVisitingCardId);
      path = card ? `/visiting-cards/${card.slug}` : '/visiting-cards';
    } else if (!routeOverride && page === 'product-detail') {
      path = detailedProduct
        ? `/products/${slugify(detailedProduct.name)}`
        : '/products';
    }

    const appPath = path ? `${APP_BASE_PATH}${path}` : undefined;
    if (appPath && `${window.location.pathname}${window.location.search}` !== appPath) {
      try {
        window.history.pushState(null, '', appPath);
      } catch {
        // Ignore history restrictions in embedded preview frames.
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dynamic Store Data (Manageable in Admin)
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [announcement, setAnnouncement] = useState<AnnouncementConfig>(INITIAL_ANNOUNCEMENT);
  const [globalSEO, setGlobalSEO] = useState<StoreGlobalSEO>(INITIAL_GLOBAL_SEO);
  const [visitingCards, setVisitingCards] = useState<VisitingCardProduct[]>(INITIAL_VISITING_CARDS);
  const [selectedVisitingCardId, setSelectedVisitingCardId] = useState<string | null>(null);
  const [customerDesigns, setCustomerDesigns] = useState<CustomerDesignUpload[]>(INITIAL_CUSTOMER_DESIGNS);
  const [customQuotes, setCustomQuotes] = useState<CustomShapeQuoteRequest[]>(INITIAL_CUSTOM_QUOTES);
  const [letterheadConfig, setLetterheadConfig] = useState<LetterheadConfig>(INITIAL_LETTERHEAD_CONFIG);
  const [billBookConfig, setBillBookConfig] = useState<BillBookConfig>(INITIAL_BILL_BOOK_CONFIG);
  const [envelopeConfig, setEnvelopeConfig] = useState<EnvelopeConfig>(INITIAL_ENVELOPE_CONFIG);
  const [mousePadConfig, setMousePadConfig] = useState<MousePadConfig>(INITIAL_MOUSE_PAD_CONFIG);
  const [marketingPosterConfig, setMarketingPosterConfig] =
    useState<MarketingPosterConfig>(INITIAL_MARKETING_POSTER_CONFIG);
  const [marketingBannerConfig, setMarketingBannerConfig] =
    useState<MarketingBannerConfig>(INITIAL_MARKETING_BANNER_CONFIG);
  const [tentCardConfig, setTentCardConfig] =
    useState<TentCardConfig>(INITIAL_TENT_CARD_CONFIG);

  // Read browser routes and support legacy hash URLs.
  useEffect(() => {
    const syncFromUrl = () => {
      const requestedRoute = new URLSearchParams(window.location.search).get('__route');
      const restoredUrlCandidate = requestedRoute?.startsWith('/') && !requestedRoute.startsWith('//')
        ? new URL(requestedRoute, window.location.origin)
        : null;
      const restoredUrl =
        restoredUrlCandidate?.origin === window.location.origin &&
        (!APP_BASE_PATH ||
          restoredUrlCandidate.pathname === APP_BASE_PATH ||
          restoredUrlCandidate.pathname.startsWith(`${APP_BASE_PATH}/`))
          ? restoredUrlCandidate
          : null;
      if (restoredUrl) {
        window.history.replaceState(
          null,
          '',
          `${restoredUrl.pathname}${restoredUrl.search}${restoredUrl.hash}`
        );
      }

      let rawPathname = restoredUrl?.pathname || window.location.pathname;
      if (APP_BASE_PATH && rawPathname.startsWith(`${APP_BASE_PATH}/`)) {
        rawPathname = rawPathname.slice(APP_BASE_PATH.length);
      } else if (APP_BASE_PATH && rawPathname === APP_BASE_PATH) {
        rawPathname = '/';
      }
      const pathname = rawPathname.replace(/\/+$/, '') || '/';
      const hash = (restoredUrl?.hash || window.location.hash).replace(/^#\/?/, '');
      const route = hash || pathname;

      if (route === '/' || route === '') {
        setSelectedCategory(null);
        setSelectedVisitingCardId(null);
        setActivePageState('home');
      } else if (route === '/products' || route === 'all-products') {
        setSelectedCategory(null);
        setActivePageState('all-products');
      } else if (route === '/bulk-orders' || route === 'bulk-order') {
        setActivePageState('bulk-order');
      } else if (route === '/account' || route === 'account') {
        setActivePageState('account');
      } else if (route === '/admin' || route === 'admin') {
        setActivePageState('admin');
      } else if (route === '/about' || route === 'about') {
        setActivePageState('about');
      } else if (route === '/contact' || route === 'contact') {
        setActivePageState('contact');
      } else if (route === '/custom-tshirts' || route === 'tshirt-detail') {
        setActivePageState('tshirt-detail');
      } else if (route === '/visiting-cards' || route === 'visiting-cards') {
        setSelectedCategory('visiting-cards');
        setSelectedVisitingCardId(null);
        setActivePageState('visiting-cards');
      } else if (
        route === '/signage-marketing-standees'
      ) {
        setActivePageState('signage-product');
      } else if (
        route === '/signage-marketing-posters' ||
        route === '/products/custom-marketing-posters'
      ) {
        setActivePageState('marketing-poster');
      } else if (route === '/signage-marketing-banners') {
        setActivePageState('marketing-banner');
      } else if (
        route === '/signage-marketing-tent-cards' ||
        route === '/products/custom-printed-tent-cards'
      ) {
        setActivePageState('tent-card');
      } else if (route.startsWith('/visiting-cards/') || route.startsWith('visiting-cards/')) {
        const slug = route.split('/').filter(Boolean).pop() || '';
        const match = INITIAL_VISITING_CARDS.find((c) => c.slug === slug);
        if (match) {
          setSelectedVisitingCardId(match.id);
          setActivePageState('visiting-card-detail');
        }
      } else if (
        route === '/stationery/letter-head' ||
        route === 'stationery/letter-head' ||
        route === 'printing-products/letter-head' ||
        route === 'letter-head'
      ) {
        setSelectedCategory('stationery-notebooks');
        setActivePageState('letterhead-detail');
      } else if (
        route === '/stationery/bill-book' ||
        route === 'stationery/bill-book' ||
        route === 'bill-book'
      ) {
        setSelectedCategory('stationery-notebooks');
        setActivePageState('billbook-detail');
      } else if (
        route === '/stationery/envelopes' ||
        route === 'stationery/envelopes' ||
        route === 'envelopes'
      ) {
        setSelectedCategory('stationery-notebooks');
        setActivePageState('envelope-detail');
      } else if (
        route === '/stationery/custom-mouse-pad' ||
        route === 'stationery/custom-mouse-pad' ||
        route === 'custom-mouse-pad'
      ) {
        setSelectedCategory('stationery-notebooks');
        setActivePageState('mousepad-detail');
      } else if (route.startsWith('/products/')) {
        const slug = route.split('/').filter(Boolean).pop() || '';
        const match = INITIAL_PRODUCTS.find((item) => slugify(item.name) === slug);
        if (match) {
          setDetailedProduct(match);
          setActivePageState('product-detail');
        } else {
          setActivePageState('home');
        }
      } else {
        setActivePageState('home');
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  // Synchronize global SEO into document head (when not on dedicated SEO pages)
  useEffect(() => {
    if (
      activePage === 'visiting-cards' ||
      activePage === 'visiting-card-detail' ||
      activePage === 'letterhead-detail' ||
      activePage === 'billbook-detail' ||
      activePage === 'envelope-detail' ||
      activePage === 'mousepad-detail'
    ) {
      return;
    }
    applySEOToDocument({
      title: globalSEO.defaultMetaTitle,
      description: globalSEO.defaultMetaDescription,
      canonicalUrl: globalSEO.canonicalBaseUrl,
      ogTitle: globalSEO.ogTitle,
      ogDescription: globalSEO.ogDescription,
      ogImage: globalSEO.ogImage,
      schemaMarkup: globalSEO.organizationSchema,
      robotsDirective: globalSEO.robotsDirective,
    });
  }, [globalSEO, activePage]);

  const handleUpdateCategory = (updatedCat: Category) => {
    setCategories(prev => prev.map(c => c.id === updatedCat.id ? updatedCat : c));
  };

  // Helper: convert VisitingCardProduct to Product for seamless Cart & Wishlist support
  const visitingCardToProduct = (card: VisitingCardProduct): Product => {
    const firstTier = card.quantityTiers[0];
    const baseStart = card.pricingMode === 'custom_quote' ? 0 : (firstTier?.totalPrice ?? card.startingPrice);
    const baseUnit = card.pricingMode === 'custom_quote' ? 0 : (firstTier?.pricePerUnit ?? card.pricePerUnit);
    return {
      id: card.id,
      name: card.name.toLowerCase().includes('visiting card')
        ? card.name
        : `${card.name} Visiting Cards`,
      category: 'Visiting Cards',
      description: card.description,
      images: card.images.length > 0 ? card.images : [STANDARD_VISITING_CARD_IMAGE],
      mrp: baseStart > 0 ? Math.round(baseStart * 1.25) : 0,
      price: baseUnit,
      rating: card.rating,
      reviewsCount: card.reviewsCount,
      colors: [{ name: 'Full Color CMYK', hex: '#ea580c' }],
      inStock: card.enabled !== false,
      bulkPricing: card.quantityTiers.map((t) => ({
        minQty: t.quantity,
        pricePerUnit: t.pricePerUnit,
      })),
      features: [
        card.pricingMode === 'custom_quote'
          ? 'Price: Depends on design'
          : `Starting at ₹${baseStart} for ${firstTier?.quantity ?? 100} units`,
        card.productionTime,
        'Print-Ready Upload & Custom Design',
      ],
      productionTime: card.productionTime,
      minOrder: firstTier?.quantity ?? 100,
      seo: card.seo,
    };
  };

  const handleOpenVisitingCards = () => {
    setSelectedCategory('visiting-cards');
    setSelectedVisitingCardId(null);
    setActivePage('visiting-cards');
  };

  const handleOpenVisitingCardDetail = (card: VisitingCardProduct) => {
    setSelectedVisitingCardId(card.id);
    setActivePage('visiting-card-detail', `/visiting-cards/${card.slug}`);
  };

  const handleSelectVisitingCardByName = (itemName: string) => {
    const q = itemName.toLowerCase();
    const matched = visitingCards.find((card) => {
      const cardName = card.name.toLowerCase();
      return (
        q.includes(cardName) ||
        cardName.includes(q.replace('visiting cards', '').trim()) ||
        (card.shapeType === 'rounded' && q.includes('rounded')) ||
        (card.shapeType === 'standard' && q.includes('standard')) ||
        (card.shapeType === 'classic' && q.includes('classic')) ||
        (card.shapeType === 'square' && q.includes('square')) ||
        (card.shapeType === 'leaf' && q.includes('leaf')) ||
        (card.shapeType === 'oval' && q.includes('oval')) ||
        (card.shapeType === 'circle' && q.includes('circle')) ||
        (card.shapeType === 'custom' && q.includes('custom shape'))
      );
    });
    if (matched) {
      handleOpenVisitingCardDetail(matched);
    } else {
      handleOpenVisitingCards();
    }
  };

  const handleToggleVisitingCardWishlist = (card: VisitingCardProduct) => {
    handleToggleWishlist(visitingCardToProduct(card));
  };

  const handleAddVisitingCardToCart = ({
    card,
    quantity,
    unitPrice,
    totalPrice,
    config,
    openCheckoutNow,
  }: {
    card: VisitingCardProduct;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    config: NonNullable<CartItem['visitingCardConfig']>;
    openCheckoutNow: boolean;
  }) => {
    const productEquivalent = visitingCardToProduct(card);
    const newItem: CartItem = {
      id: `vc-cart-${Date.now()}`,
      product: productEquivalent,
      quantity,
      selectedColor: config.finish,
      selectedSize: config.size,
      customLogo: config.designFileType?.startsWith('image/') ? config.designFileUrl : undefined,
      unitPrice,
      totalPrice,
      visitingCardConfig: {
        ...config,
        exactTierTotal: totalPrice,
      },
    };

    setCart((prev) => [...prev, newItem]);

    // Record design upload or custom design request in Admin Panel immediately
    if (config.designFileName || config.requestCustomDesign) {
      const designRecord: CustomerDesignUpload = {
        id: `DSN-${Math.floor(4100 + Math.random() * 5800)}`,
        customerName: 'Storefront Customer',
        customerEmail: 'pending-checkout@brandora.in',
        productId: card.id,
        productName: card.name,
        fileName: config.designFileName,
        fileType: config.designFileType,
        fileSize: config.designFileSize,
        fileDataUrl: config.designFileUrl,
        requestCustomDesign: Boolean(config.requestCustomDesign),
        designBrief: config.designBrief,
        configurationSummary: `${config.size} · ${config.gsm} · ${config.paperQuality} · ${config.finish} · ${config.printingSide}`,
        quantity,
        status: 'pending_review',
        uploadedAt: new Date().toLocaleString('en-GB', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setCustomerDesigns((prev) => [designRecord, ...prev]);
    }

    if (openCheckoutNow) {
      setCheckoutOpen(true);
    } else {
      setCartOpen(true);
    }
  };

  const handleAddVisitingCardReview = (
    cardId: string,
    review: Omit<VisitingCardReview, 'id' | 'date'>
  ) => {
    const newReview: VisitingCardReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setVisitingCards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        const nextCount = card.reviewsCount + 1;
        const nextRating = Number(
          ((card.rating * card.reviewsCount + review.rating) / nextCount).toFixed(1)
        );
        return {
          ...card,
          rating: nextRating,
          reviewsCount: nextCount,
          reviews: [newReview, ...card.reviews],
        };
      })
    );
  };

  // Visiting Card Admin CRUD Handlers
  const handleAddVisitingCard = (card: VisitingCardProduct) => {
    setVisitingCards((prev) => [...prev, card]);
  };

  const handleUpdateVisitingCard = (updated: VisitingCardProduct) => {
    setVisitingCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleDeleteVisitingCard = (cardId: string) => {
    setVisitingCards((prev) => prev.filter((c) => c.id !== cardId));
    if (selectedVisitingCardId === cardId) {
      setSelectedVisitingCardId(null);
      if (activePage === 'visiting-card-detail') setActivePage('visiting-cards');
    }
  };

  const handleUpdateDesignStatus = (
    designId: string,
    status: CustomerDesignUpload['status']
  ) => {
    setCustomerDesigns((prev) =>
      prev.map((d) => (d.id === designId ? { ...d, status } : d))
    );
  };

  const handleDeleteDesign = (designId: string) => {
    setCustomerDesigns((prev) => prev.filter((d) => d.id !== designId));
  };

  // Custom Shape Quotation Handlers
  const handleSubmitCustomQuote = (
    quote: Omit<CustomShapeQuoteRequest, 'id' | 'status' | 'createdAt'>
  ) => {
    const created: CustomShapeQuoteRequest = {
      ...quote,
      id: `CSQ-${Math.floor(2000 + Math.random() * 7900)}`,
      status: 'pending',
      createdAt: new Date().toLocaleString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setCustomQuotes((prev) => [created, ...prev]);
  };

  const handleUpdateCustomQuote = (updated: CustomShapeQuoteRequest) => {
    setCustomQuotes((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
  };

  const handleDeleteCustomQuote = (quoteId: string) => {
    setCustomQuotes((prev) => prev.filter((q) => q.id !== quoteId));
  };

  // Letter Head Config & Navigation Handlers
  const handleUpdateLetterheadConfig = (updated: LetterheadConfig) => {
    setLetterheadConfig(updated);
    const syncedProduct = letterheadConfigToProduct(updated);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? syncedProduct : p));
      }
      return [syncedProduct, ...prev];
    });
  };

  const handleOpenLetterhead = () => {
    setSelectedCategory('stationery-notebooks');
    setActivePage('letterhead-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddLetterheadToCart = ({
    quantity,
    unitPrice,
    totalPrice,
    letterheadConfig: lhCfg,
    openCheckoutNow,
  }: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    letterheadConfig: NonNullable<CartItem['letterheadConfig']>;
    openCheckoutNow: boolean;
  }) => {
    const productEquivalent = letterheadConfigToProduct(letterheadConfig);
    const newItem: CartItem = {
      id: `lh-cart-${Date.now()}`,
      product: productEquivalent,
      quantity,
      selectedColor: lhCfg.paperType,
      selectedSize: lhCfg.size,
      customLogo: lhCfg.designFileType?.startsWith('image/') ? lhCfg.designFileUrl : undefined,
      unitPrice,
      totalPrice,
      isTaxInclusive: true,
      letterheadConfig: {
        ...lhCfg,
        exactTierTotal: totalPrice,
      },
    };

    setCart((prev) => [...prev, newItem]);

    if (lhCfg.designFileName || lhCfg.requestCustomDesign) {
      const designRecord: CustomerDesignUpload = {
        id: `DSN-${Math.floor(4100 + Math.random() * 5800)}`,
        customerName: 'Storefront Customer',
        customerEmail: 'pending-checkout@brandora.in',
        productId: letterheadConfig.id,
        productName: letterheadConfig.name,
        fileName: lhCfg.designFileName,
        fileType: lhCfg.designFileType,
        fileSize: lhCfg.designFileSize,
        fileDataUrl: lhCfg.designFileUrl,
        requestCustomDesign: Boolean(lhCfg.requestCustomDesign),
        designBrief: lhCfg.designBrief,
        configurationSummary: `${lhCfg.size} · ${lhCfg.paperType} · ${lhCfg.printing} · ${lhCfg.deliverySpeed}${lhCfg.pinCode ? ` (PIN ${lhCfg.pinCode})` : ''}`,
        quantity,
        status: 'pending_review',
        uploadedAt: new Date().toLocaleString('en-GB', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setCustomerDesigns((prev) => [designRecord, ...prev]);
    }

    if (openCheckoutNow) {
      setCheckoutOpen(true);
    } else {
      setCartOpen(true);
    }
  };

  // Bill Book Config & Navigation Handlers
  const handleUpdateBillBookConfig = (updated: BillBookConfig) => {
    setBillBookConfig(updated);
    const syncedProduct = billBookConfigToProduct(updated);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? syncedProduct : p));
      }
      return [syncedProduct, ...prev];
    });
  };

  const handleOpenBillBook = () => {
    setSelectedCategory('stationery-notebooks');
    setActivePage('billbook-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddBillBookToCart = ({
    quantity,
    unitPrice,
    totalPrice,
    billBookConfig: bbCfg,
    openCheckoutNow,
  }: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    billBookConfig: NonNullable<CartItem['billBookConfig']>;
    openCheckoutNow: boolean;
  }) => {
    const productEquivalent = billBookConfigToProduct(billBookConfig);
    const newItem: CartItem = {
      id: `bb-cart-${Date.now()}`,
      product: productEquivalent,
      quantity,
      selectedColor: bbCfg.magneticOption ? 'Magnetic Backing' : 'Standard Pad',
      selectedSize: bbCfg.sizeLabel,
      customLogo:
        bbCfg.designFileType?.startsWith('image/')
          ? bbCfg.designFileUrl
          : bbCfg.logoDataUrl,
      unitPrice,
      totalPrice,
      isTaxInclusive: true,
      billBookConfig: {
        ...bbCfg,
        exactTotal: totalPrice,
      },
    };

    setCart((prev) => [...prev, newItem]);

    if (bbCfg.designFileName || bbCfg.businessName || bbCfg.logoFileName) {
      const designRecord: CustomerDesignUpload = {
        id: `DSN-${Math.floor(4100 + Math.random() * 5800)}`,
        customerName: bbCfg.businessName || 'Storefront Customer',
        customerEmail: 'pending-checkout@brandora.in',
        productId: billBookConfig.id,
        productName: billBookConfig.name,
        fileName: bbCfg.designFileName || bbCfg.logoFileName,
        fileType: bbCfg.designFileType || (bbCfg.logoDataUrl ? 'image/png' : undefined),
        fileSize: bbCfg.designFileSize,
        fileDataUrl: bbCfg.designFileUrl || bbCfg.logoDataUrl,
        requestCustomDesign: bbCfg.customizationMode === 'logo_address',
        designBrief:
          bbCfg.customizationMode === 'logo_address'
            ? [
                bbCfg.businessName ? `Business: ${bbCfg.businessName}` : '',
                bbCfg.businessAddress ? `Address: ${bbCfg.businessAddress}` : '',
                bbCfg.businessPhone ? `Phone: ${bbCfg.businessPhone}` : '',
                bbCfg.businessGst ? `GST: ${bbCfg.businessGst}` : '',
              ]
                .filter(Boolean)
                .join(' | ')
            : undefined,
        configurationSummary: `${bbCfg.sizeLabel} · ${bbCfg.sheetsPerPad} · ${bbCfg.paperSpec}${bbCfg.magneticOption ? ' · Magnetic' : ''} · ${bbCfg.deliverySpeed}${bbCfg.pinCode ? ` (PIN ${bbCfg.pinCode})` : ''}`,
        quantity,
        status: 'pending_review',
        uploadedAt: new Date().toLocaleString('en-GB', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setCustomerDesigns((prev) => [designRecord, ...prev]);
    }

    if (openCheckoutNow) {
      setCheckoutOpen(true);
    } else {
      setCartOpen(true);
    }
  };

  // Envelopes Config & Navigation Handlers
  const handleUpdateEnvelopeConfig = (updated: EnvelopeConfig) => {
    setEnvelopeConfig(updated);
    const syncedProduct = envelopeConfigToProduct(updated);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? syncedProduct : p));
      }
      return [syncedProduct, ...prev];
    });
  };

  const handleOpenEnvelope = () => {
    setSelectedCategory('stationery-notebooks');
    setActivePage('envelope-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddEnvelopeToCart = ({
    quantity,
    unitPrice,
    totalPrice,
    envelopeConfig: envCfg,
    openCheckoutNow,
  }: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    envelopeConfig: NonNullable<CartItem['envelopeConfig']>;
    openCheckoutNow: boolean;
  }) => {
    const productEquivalent = envelopeConfigToProduct(envelopeConfig);
    const newItem: CartItem = {
      id: `env-cart-${Date.now()}`,
      product: productEquivalent,
      quantity,
      selectedColor: envCfg.paperStock,
      selectedSize: envCfg.sizeLabel,
      customLogo: envCfg.designFileType?.startsWith('image/') ? envCfg.designFileUrl : undefined,
      unitPrice,
      totalPrice,
      isTaxInclusive: true,
      envelopeConfig: {
        ...envCfg,
        exactTierTotal: totalPrice,
      },
    };

    setCart((prev) => [...prev, newItem]);

    if (envCfg.designFileName || envCfg.requestCustomDesign || envCfg.prePrintedReturnAddress) {
      const designRecord: CustomerDesignUpload = {
        id: `DSN-${Math.floor(4100 + Math.random() * 5800)}`,
        customerName: 'Storefront Customer',
        customerEmail: 'pending-checkout@brandora.in',
        productId: envelopeConfig.id,
        productName: envelopeConfig.name,
        fileName: envCfg.designFileName,
        fileType: envCfg.designFileType,
        fileSize: envCfg.designFileSize,
        fileDataUrl: envCfg.designFileUrl,
        requestCustomDesign: Boolean(envCfg.requestCustomDesign),
        designBrief: [
          envCfg.templateCategory ? `Template: ${envCfg.templateCategory}` : '',
          envCfg.prePrintedReturnAddress && envCfg.returnAddressText
            ? `Return Address: ${envCfg.returnAddressText}`
            : '',
          envCfg.prePrintedReturnAddress && envCfg.recipientAddressText
            ? `Recipient: ${envCfg.recipientAddressText}`
            : '',
          envCfg.designBrief || '',
        ]
          .filter(Boolean)
          .join(' | ') || undefined,
        configurationSummary: `${envCfg.sizeLabel} · ${envCfg.paperStock}${envCfg.securityTint ? ' · Security Tint' : ''}${envCfg.prePrintedReturnAddress ? ' · Pre-Printed Address' : ''}`,
        quantity,
        status: 'pending_review',
        uploadedAt: new Date().toLocaleString('en-GB', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setCustomerDesigns((prev) => [designRecord, ...prev]);
    }

    if (openCheckoutNow) {
      setCheckoutOpen(true);
    } else {
      setCartOpen(true);
    }
  };

  // Custom Mouse Pad Config & Navigation Handlers
  const handleUpdateMousePadConfig = (updated: MousePadConfig) => {
    setMousePadConfig(updated);
    const syncedProduct = mousePadConfigToProduct(updated);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? syncedProduct : p));
      }
      return [syncedProduct, ...prev];
    });
  };

  const handleUpdateMarketingPosterConfig = (updated: MarketingPosterConfig) => {
    setMarketingPosterConfig(updated);
    const syncedProduct = marketingPosterConfigToProduct(updated);
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      return exists
        ? prev.map((product) => (product.id === updated.id ? syncedProduct : product))
        : [syncedProduct, ...prev];
    });
  };

  const handleUpdateMarketingBannerConfig = (updated: MarketingBannerConfig) => {
    setMarketingBannerConfig(updated);
  };

  const handleUpdateTentCardConfig = (updated: TentCardConfig) => {
    setTentCardConfig(updated);
    const syncedProduct = tentCardConfigToProduct(updated);
    setProducts((prev) => {
      const exists = prev.some((product) => product.id === updated.id);
      return exists
        ? prev.map((product) => (product.id === updated.id ? syncedProduct : product))
        : [syncedProduct, ...prev];
    });
  };

  const handleOpenMousePad = () => {
    setSelectedCategory('stationery-notebooks');
    setActivePage('mousepad-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddMousePadToCart = ({
    quantity,
    unitPrice,
    totalPrice,
    mousePadConfig: mpCfg,
    openCheckoutNow,
  }: {
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    mousePadConfig: NonNullable<CartItem['mousePadConfig']>;
    openCheckoutNow: boolean;
  }) => {
    const productEquivalent = mousePadConfigToProduct(mousePadConfig);
    const newItem: CartItem = {
      id: `mp-cart-${Date.now()}`,
      product: productEquivalent,
      quantity,
      selectedColor: mpCfg.themeColor || mpCfg.thicknessName,
      selectedSize: `${mpCfg.thicknessName} (${mpCfg.thicknessSpec})`,
      customLogo: mpCfg.designFileType?.startsWith('image/') ? mpCfg.designFileUrl : undefined,
      customText: mpCfg.customMessage,
      unitPrice,
      totalPrice,
      isTaxInclusive: true,
      mousePadConfig: {
        ...mpCfg,
        exactTotal: totalPrice,
      },
    };

    setCart((prev) => [...prev, newItem]);

    if (mpCfg.designFileName || mpCfg.requestCustomDesign || mpCfg.customMessage || mpCfg.templateName) {
      const designRecord: CustomerDesignUpload = {
        id: `DSN-${Math.floor(4100 + Math.random() * 5800)}`,
        customerName: 'Storefront Customer',
        customerEmail: 'pending-checkout@brandora.in',
        productId: mousePadConfig.id,
        productName: mousePadConfig.name,
        fileName: mpCfg.designFileName,
        fileType: mpCfg.designFileType,
        fileSize: mpCfg.designFileSize,
        fileDataUrl: mpCfg.designFileUrl,
        requestCustomDesign: Boolean(mpCfg.requestCustomDesign),
        designBrief: [
          mpCfg.templateName ? `Template: ${mpCfg.templateName}` : '',
          mpCfg.themeColor ? `Theme: ${mpCfg.themeColor}` : '',
          mpCfg.customMessage ? `Message: ${mpCfg.customMessage}` : '',
          mpCfg.designBrief || '',
        ]
          .filter(Boolean)
          .join(' | ') || undefined,
        configurationSummary: `${mpCfg.thicknessName} (${mpCfg.thicknessSpec}) · ${mpCfg.sizeLabel} · ${mpCfg.deliverySpeed}${mpCfg.pinCode ? ` (PIN ${mpCfg.pinCode})` : ''}`,
        quantity,
        status: 'pending_review',
        uploadedAt: new Date().toLocaleString('en-GB', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setCustomerDesigns((prev) => [designRecord, ...prev]);
    }

    if (openCheckoutNow) {
      setCheckoutOpen(true);
    } else {
      setCartOpen(true);
    }
  };

  // Cart & Wishlist State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  // Modals & Dedicated Pages State
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [detailedProduct, setDetailedProduct] = useState<Product | null>(null);
  const [customizerProduct, setCustomizerProduct] = useState<Product | null>(null);
  const [quoteProduct, setQuoteProduct] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Search/Sort catalog States (All Products tab)
  const [searchCatalogQuery, setSearchCatalogQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'default' | 'price-low' | 'price-high' | 'rating'>('default');

  // Customer Orders Database state
  const [orders, setOrders] = useState<Order[]>([
    {
      id: 'BND-ORD-991204',
      date: '12/10/2026',
      items: [
        {
          product: INITIAL_PRODUCTS[0],
          quantity: 250,
          selectedColor: 'Navy Blue',
          selectedSize: 'L',
          unitPrice: 419,
        },
        {
          product: INITIAL_PRODUCTS[5],
          quantity: 250,
          selectedColor: 'Matte Jet Black',
          unitPrice: 429,
        }
      ],
      subtotal: 212000,
      discount: 25440,
      couponCode: 'BRANDORA12',
      tax: 33580,
      shipping: 0,
      total: 220140,
      status: 'In Production',
      shippingAddress: {
        name: 'Rajesh Nair',
        company: 'HDFC Securities Ltd.',
        email: 'procurement@hdfcsec.com',
        phone: '9811223344',
        address: 'Express Towers, 14th Floor, Nariman Point',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400021',
        gstNumber: '27BBBBB2222B2Z2',
      },
      paymentMethod: 'CorporatePO',
      trackingNumber: 'BD-EXP-88991230',
    }
  ]);

  // Seeded B2B Inquiries database state
  const [inquiries, setInquiries] = useState<Inquiry[]>([
    {
      id: 'INQ-9532',
      companyName: 'TechMahindra Ltd.',
      contactName: 'Meenakshi Sharma',
      email: 'm.sharma@techmahindra.com',
      phone: '9876543210',
      gstNumber: '07AAAAA1111A1Z1',
      productName: 'Executive Onboarding Welcome Kit v3.0',
      quantity: 450,
      deadline: '2026-11-15',
      deliveryCity: 'Pune & Bangalore',
      logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=40&q=80',
      status: 'pending',
      createdAt: '12/10/2026',
      notes: 'Requires custom laser engraving on flasks and gold foiling on the rigid box lid cover. Split shipment across Delhi NCR, Mumbai, and Bangalore corporate offices.',
    },
    {
      id: 'INQ-4209',
      companyName: 'HDFC Securities Ltd.',
      contactName: 'Rajesh Nair',
      email: 'procurement@hdfcsec.com',
      phone: '9811223344',
      gstNumber: '27BBBBB2222B2Z2',
      productName: 'ThermosShield Stainless Steel Flask (750ml)',
      quantity: 1200,
      deadline: '2026-11-01',
      deliveryCity: 'Mumbai',
      status: 'processing',
      createdAt: '10/10/2026',
      notes: 'Matte black flask finish. Double-sided rotary laser etched brand logo.',
    },
  ]);

  // Cart Management
  const handleAddToCart = (product: Product, quantity: number, selectedColor: string, customLogo?: string) => {
    if (product.id === tentCardConfig.id) {
      setActivePage('tent-card');
      return;
    }

    // Determine tiered unit price
    let unitPrice = product.price;
    if (product.bulkPricing && product.bulkPricing.length > 0) {
      const sortedTiers = [...product.bulkPricing].sort((a, b) => b.minQty - a.minQty);
      const matched = sortedTiers.find(t => quantity >= t.minQty);
      if (matched) unitPrice = matched.pricePerUnit;
    }

    const existingIdx = cart.findIndex(
      item => item.product.id === product.id && item.selectedColor === selectedColor && item.customLogo === customLogo
    );

    if (existingIdx > -1) {
      const updated = [...cart];
      updated[existingIdx].quantity += quantity;
      setCart(updated);
    } else {
      setCart([...cart, { product, quantity, selectedColor, customLogo, unitPrice }]);
    }
    setCartOpen(true);
  };

  const handleAddCustomItemToCart = (item: CartItem) => {
    setCart([...cart, item]);
    setCartOpen(true);
  };

  const handleBuyNowCustomItem = (item: CartItem) => {
    setCart([...cart, item]);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleRemoveFromCart = (idx: number) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  // Wishlist Management
  const handleToggleWishlist = (product: Product) => {
    const exists = wishlist.some(item => item.id === product.id);
    if (exists) {
      setWishlist(wishlist.filter(item => item.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  const handleRemoveFromWishlist = (product: Product) => {
    setWishlist(wishlist.filter(item => item.id !== product.id));
  };

  // Inquiries Submissions
  const handleSubmitInquiry = (inquiryData: Inquiry) => {
    setInquiries([inquiryData, ...inquiries]);
  };

  const handleUpdateInquiryStatus = (id: string, newStatus: Inquiry['status']) => {
    setInquiries(
      inquiries.map(inq => inq.id === id ? { ...inq, status: newStatus } : inq)
    );
  };

  const handleDeleteInquiry = (id: string) => {
    setInquiries(inquiries.filter(inq => inq.id !== id));
  };

  // Product Admin Operations
  const handleUpdateProduct = (updated: Product) => {
    setProducts(products.map(p => p.id === updated.id ? updated : p));
  };

  const handleAddProduct = (newProd: Product) => {
    setProducts([newProd, ...products]);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  // Order Placement (links any visiting card design files to the placed order)
  const handleOrderPlaced = (order: Order) => {
    setOrders((prev) => [order, ...prev]);

    const orderDesignItems = order.items.filter(
      (item) =>
        (item.visitingCardConfig &&
          (item.visitingCardConfig.designFileName || item.visitingCardConfig.requestCustomDesign)) ||
        (item.letterheadConfig &&
          (item.letterheadConfig.designFileName || item.letterheadConfig.requestCustomDesign)) ||
        (item.envelopeConfig &&
          (item.envelopeConfig.designFileName || item.envelopeConfig.requestCustomDesign)) ||
        (item.mousePadConfig &&
          (item.mousePadConfig.designFileName || item.mousePadConfig.requestCustomDesign))
    );
    if (orderDesignItems.length > 0) {
      const newOrderDesigns: CustomerDesignUpload[] = orderDesignItems.map((item, idx) => {
        if (item.visitingCardConfig) {
          const cfg = item.visitingCardConfig;
          return {
            id: `DSN-${order.id.slice(-4)}-${idx + 1}`,
            orderId: order.id,
            customerName: order.shippingAddress.company
              ? `${order.shippingAddress.name} (${order.shippingAddress.company})`
              : order.shippingAddress.name,
            customerEmail: order.shippingAddress.email,
            productId: item.product.id,
            productName: item.product.name,
            fileName: cfg.designFileName,
            fileType: cfg.designFileType,
            fileSize: cfg.designFileSize,
            fileDataUrl: cfg.designFileUrl,
            requestCustomDesign: Boolean(cfg.requestCustomDesign),
            designBrief: cfg.designBrief,
            configurationSummary: `${cfg.size} · ${cfg.gsm} · ${cfg.paperQuality} · ${cfg.finish} · ${cfg.printingSide}`,
            quantity: item.quantity,
            status: 'pending_review',
            uploadedAt: new Date().toLocaleString('en-GB', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };
        }
        if (item.mousePadConfig) {
          const mpCfg = item.mousePadConfig;
          return {
            id: `DSN-${order.id.slice(-4)}-${idx + 1}`,
            orderId: order.id,
            customerName: order.shippingAddress.company
              ? `${order.shippingAddress.name} (${order.shippingAddress.company})`
              : order.shippingAddress.name,
            customerEmail: order.shippingAddress.email,
            productId: item.product.id,
            productName: item.product.name,
            fileName: mpCfg.designFileName,
            fileType: mpCfg.designFileType,
            fileSize: mpCfg.designFileSize,
            fileDataUrl: mpCfg.designFileUrl,
            requestCustomDesign: Boolean(mpCfg.requestCustomDesign),
            designBrief: mpCfg.designBrief || mpCfg.customMessage,
            configurationSummary: `${mpCfg.thicknessName} (${mpCfg.thicknessSpec}) · ${mpCfg.sizeLabel} · ${mpCfg.deliverySpeed}`,
            quantity: item.quantity,
            status: 'pending_review',
            uploadedAt: new Date().toLocaleString('en-GB', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };
        }
        if (item.envelopeConfig) {
          const envCfg = item.envelopeConfig;
          return {
            id: `DSN-${order.id.slice(-4)}-${idx + 1}`,
            orderId: order.id,
            customerName: order.shippingAddress.company
              ? `${order.shippingAddress.name} (${order.shippingAddress.company})`
              : order.shippingAddress.name,
            customerEmail: order.shippingAddress.email,
            productId: item.product.id,
            productName: item.product.name,
            fileName: envCfg.designFileName,
            fileType: envCfg.designFileType,
            fileSize: envCfg.designFileSize,
            fileDataUrl: envCfg.designFileUrl,
            requestCustomDesign: Boolean(envCfg.requestCustomDesign),
            designBrief: envCfg.designBrief,
            configurationSummary: `${envCfg.sizeLabel} · ${envCfg.paperStock}${envCfg.securityTint ? ' · Security Tint' : ''}${envCfg.prePrintedReturnAddress ? ' · Pre-Printed Address' : ''}`,
            quantity: item.quantity,
            status: 'pending_review',
            uploadedAt: new Date().toLocaleString('en-GB', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };
        }
        const lhCfg = item.letterheadConfig!;
        return {
          id: `DSN-${order.id.slice(-4)}-${idx + 1}`,
          orderId: order.id,
          customerName: order.shippingAddress.company
            ? `${order.shippingAddress.name} (${order.shippingAddress.company})`
            : order.shippingAddress.name,
          customerEmail: order.shippingAddress.email,
          productId: item.product.id,
          productName: item.product.name,
          fileName: lhCfg.designFileName,
          fileType: lhCfg.designFileType,
          fileSize: lhCfg.designFileSize,
          fileDataUrl: lhCfg.designFileUrl,
          requestCustomDesign: Boolean(lhCfg.requestCustomDesign),
          designBrief: lhCfg.designBrief,
          configurationSummary: `${lhCfg.size} · ${lhCfg.paperType} · ${lhCfg.printing} · ${lhCfg.deliverySpeed}${lhCfg.pinCode ? ` (PIN ${lhCfg.pinCode})` : ''}`,
          quantity: item.quantity,
          status: 'pending_review',
          uploadedAt: new Date().toLocaleString('en-GB', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
      });
      setCustomerDesigns((prev) => [
        ...newOrderDesigns,
        ...prev.filter((d) => d.customerEmail !== 'pending-checkout@brandora.in'),
      ]);
    }
  };

  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  // Routing navigation callback
  const handleProceedToQuote = () => {
    if (cart.length > 0) {
      setQuoteProduct(cart[0].product);
    }
    setActivePage('bulk-order');
  };

  // Detail view opener
  const handleOpenProductDetail = (product: Product) => {
    if (product.id === tentCardConfig.id) {
      setActivePage('tent-card');
      return;
    }
    if (product.id === 'mkt-signage-standees-03') {
      setActivePage('signage-product');
      return;
    }
    if (product.id === marketingPosterConfig.id) {
      setActivePage('marketing-poster');
      return;
    }
    if (
      product.id === letterheadConfig.id ||
      product.name.toLowerCase() === 'letter head' ||
      product.subCategory === 'letter-head'
    ) {
      handleOpenLetterhead();
      return;
    }
    if (
      product.id === billBookConfig.id ||
      product.name.toLowerCase() === 'bill book' ||
      product.subCategory === 'bill-book'
    ) {
      handleOpenBillBook();
      return;
    }
    if (
      product.id === envelopeConfig.id ||
      product.name.toLowerCase() === 'envelopes' ||
      product.subCategory === 'envelopes'
    ) {
      handleOpenEnvelope();
      return;
    }
    if (
      product.id === mousePadConfig.id ||
      product.name.toLowerCase().includes('mouse pad') ||
      product.subCategory === 'custom-mouse-pad'
    ) {
      handleOpenMousePad();
      return;
    }
    setDetailedProduct(product);
    setActivePage('product-detail', `/products/${slugify(product.name)}`);
  };

  // Filtering products list
  const filteredProducts = products.filter(prod => {
    if (prod.id === letterheadConfig.id && letterheadConfig.enabled === false) {
      return false;
    }
    if (prod.id === billBookConfig.id && billBookConfig.enabled === false) {
      return false;
    }
    if (prod.id === envelopeConfig.id && envelopeConfig.enabled === false) {
      return false;
    }
    if (prod.id === mousePadConfig.id && mousePadConfig.enabled === false) {
      return false;
    }
    const selectedCatObj = categories.find(c => c.id === selectedCategory);
    const catNameLower = selectedCatObj?.name.toLowerCase() || '';
    const prodCatLower = prod.category.toLowerCase();
    const matchesCategory = selectedCategory 
      ? (prod.category === selectedCatObj?.name ||
         prodCatLower.includes(catNameLower) ||
         (selectedCategory === 'corporate-kits' && (prodCatLower.includes('kit') || prodCatLower.includes('package') || prodCatLower.includes('bundle'))) ||
         (selectedCategory === 'custom-polo-tshirts' && (prodCatLower.includes('polo') || prodCatLower.includes('apparel') || prodCatLower.includes('t-shirt'))) ||
         (selectedCategory === 'custom-winterwear' && (prodCatLower.includes('winter') || prodCatLower.includes('hoodie') || prodCatLower.includes('jacket') || prodCatLower.includes('apparel'))) ||
         (selectedCategory === 'clothing-caps-bags' && (prodCatLower.includes('apparel') || prodCatLower.includes('t-shirt') || prodCatLower.includes('clothing') || prodCatLower.includes('bag'))) ||
         (selectedCategory === 'signs-marketing' && (prodCatLower.includes('marketing') || prodCatLower.includes('advertising') || prodCatLower.includes('standee') || prodCatLower.includes('flyer'))) ||
         (selectedCategory === 'labels-packaging' && (prodCatLower.includes('label') || prodCatLower.includes('packaging') || prodCatLower.includes('sticker') || prodCatLower.includes('box'))) ||
         (selectedCategory === 'mugs-albums-gifts' && (prodCatLower.includes('mug') || prodCatLower.includes('merchandise') || prodCatLower.includes('gift') || prodCatLower.includes('album'))) ||
         (selectedCategory === 'pens' && prodCatLower.includes('pen')) ||
         (selectedCategory === 'drinkware' && (prodCatLower.includes('drink') || prodCatLower.includes('bottle') || prodCatLower.includes('flask'))) ||
         (selectedCategory === 'stationery-notebooks' && (prodCatLower.includes('stationery') || prodCatLower.includes('notebook') || prodCatLower.includes('letterhead') || prodCatLower.includes('diary') || prod.id === letterheadConfig.id || prod.id === billBookConfig.id || prod.id === envelopeConfig.id || prod.id === mousePadConfig.id)) ||
         (selectedCategory === 'visiting-cards' && (prodCatLower.includes('visiting') || prodCatLower.includes('card') || prodCatLower.includes('printing'))) ||
         (selectedCategory === 'apparel' && (prodCatLower.includes('apparel') || prodCatLower.includes('t-shirt') || prodCatLower.includes('polo'))) ||
         (selectedCategory === 'kits' && (prodCatLower.includes('kit') || prodCatLower.includes('package'))) ||
         (selectedCategory === 'merchandise' && (prodCatLower.includes('merchandise') || prodCatLower.includes('drinkware') || prodCatLower.includes('pen'))) ||
         (selectedCategory === 'packaging' && (prodCatLower.includes('packaging') || prodCatLower.includes('label'))) ||
         (selectedCategory === 'bags' && prodCatLower.includes('bag'))
        )
      : true;

    const matchesSearch = 
      prod.name.toLowerCase().includes(searchCatalogQuery.toLowerCase()) || 
      prod.description.toLowerCase().includes(searchCatalogQuery.toLowerCase()) ||
      prod.category.toLowerCase().includes(searchCatalogQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Sorting products list
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === 'price-low') return a.price - b.price;
    if (sortOrder === 'price-high') return b.price - a.price;
    if (sortOrder === 'rating') return b.rating - a.rating;
    return 0;
  });
  const marketingPosterProduct = marketingPosterConfigToProduct(marketingPosterConfig);
  const signageProduct =
    products.find((item) => item.id === 'mkt-signage-standees-03') ||
    INITIAL_PRODUCTS.find((item) => item.id === 'mkt-signage-standees-03');
  const tentCardProduct =
    products.find((item) => item.id === tentCardConfig.id) ||
    tentCardConfigToProduct(tentCardConfig);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col justify-between antialiased selection:bg-orange-500 selection:text-white">
      
      {/* Universal Sticky Header with Announcement Bar & Mega Menu */}
      <Header
        activePage={activePage}
        setActivePage={setActivePage}
        cart={cart}
        wishlist={wishlist}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        setSelectedCategory={setSelectedCategory}
        setSearchCatalogQuery={setSearchCatalogQuery}
        onSelectProduct={(product) => handleOpenProductDetail(product)}
        announcement={announcement}
        categories={categories}
        onSelectVisitingCardItem={handleSelectVisitingCardByName}
        onSelectLetterhead={handleOpenLetterhead}
        onSelectBillBook={handleOpenBillBook}
        onSelectEnvelope={handleOpenEnvelope}
        onSelectMousePad={handleOpenMousePad}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        
        {/* VIEW 1: COMPLETE 18-STEP HOMEPAGE */}
        {activePage === 'home' && (
          <div className="space-y-0">
            
            {/* 1. Category Quick Scroll */}
            <CategoryScroll
              onSelectCategory={(catId) => {
                setSelectedCategory(catId || null);
                setActivePage('all-products');
              }}
              selectedCategory={selectedCategory}
            />

            {/* 2. Main Hero Banner */}
            <Hero setActivePage={setActivePage} />

            {/* 3. Three-Column Division Grid */}
            <PromoGrid 
              setActivePage={setActivePage} 
              setSelectedCategory={setSelectedCategory} 
            />

            {/* 4. Best-Selling Products Carousel */}
            <section className="py-16 bg-slate-50 border-t border-slate-100">
              <div className="max-w-7xl mx-auto text-left">
                <div className="px-6 flex justify-between items-end mb-10">
                  <div>
                    <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">Verified Top Sellers</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                      Our Highly Demanded Gifting &amp; Branding Range
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCategory(null);
                      setActivePage('all-products');
                    }}
                    className="text-xs font-bold text-slate-900 hover:text-orange-600 flex items-center gap-1.5 transition-colors"
                  >
                    <span>Browse Full Catalog</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <InfiniteMarquee 
                  setActivePage={setActivePage}
                  setSelectedCategory={setSelectedCategory}
                />
              </div>
            </section>

            {/* 5. Visiting Cards Category Entry Point (Clean single category spotlight — varieties live on dedicated Visiting Cards page) */}
            <section className="py-14 bg-white border-t border-slate-100">
              <div className="max-w-7xl mx-auto px-6">
                <div
                  onClick={handleOpenVisitingCards}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenVisitingCards();
                    }
                  }}
                  className="group cursor-pointer rounded-3xl border border-slate-200/90 bg-slate-50/60 hover:bg-white hover:border-orange-300 hover:shadow-xl hover:shadow-slate-900/5 transition-all duration-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center"
                >
                  <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full overflow-hidden bg-slate-100">
                    <img
                      src={STANDARD_VISITING_CARD_IMAGE}
                      alt="Visiting Cards — Custom shapes and finishes"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="lg:col-span-7 p-7 sm:p-10 text-left space-y-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
                      <CreditCard className="w-4 h-4" />
                      <span>Visiting Cards</span>
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      Visiting Cards — Select from Various Shapes &amp; Sizes
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                      Explore precision-cut visiting cards in 8 signature formats on 300–400 GSM stock with matte, glossy, or Spot UV finish. Configure quantity, upload print-ready PDF/JPG/PNG files, or request custom studio design.
                    </p>
                    <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-slate-600">
                      <span className="font-bold text-slate-900 tabular-nums">
                        Starting at <strong className="text-orange-600 text-base">₹200</strong> / 100 cards
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Upload className="w-3.5 h-3.5 text-orange-600" />
                        Instant Artwork Upload
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
                        GST Invoice &amp; Bulk Savings
                      </span>
                    </div>
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 group-hover:bg-orange-600 text-white text-xs sm:text-sm font-bold transition-colors shadow-sm">
                        <span>Explore Visiting Cards</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 6. Custom T-shirts and Apparel */}
            <CategoryShowcaseSection
              title="Custom T-Shirts, Polos &amp; Corporate Apparel"
              subtitle="240 GSM combed pique cotton with Tajima computerized embroidery and bio-washed hoodies."
              categoryFilter="Apparel"
              categoryId="apparel"
              badgeText="Apparel & Uniforms"
              onAddToCart={handleAddToCart}
              onOpenQuickView={setQuickViewProduct}
              onOpenBulkQuote={(p) => {
                setQuoteProduct(p);
                setActivePage('bulk-order');
              }}
              onViewCategory={(catId) => {
                setSelectedCategory(catId);
                setActivePage('all-products');
              }}
              bgColor="bg-slate-50"
            />

            {/* 7. Corporate Merchandise & Promotional Products */}
            <CategoryShowcaseSection
              title="Corporate Merchandise &amp; Drinkware"
              subtitle="Rotary laser-etched stainless steel flasks, ceramic mugs with coaster lids, and journals."
              categoryFilter="Merchandise"
              categoryId="merchandise"
              badgeText="Promotional Merchandise"
              onAddToCart={handleAddToCart}
              onOpenQuickView={setQuickViewProduct}
              onOpenBulkQuote={(p) => {
                setQuoteProduct(p);
                setActivePage('bulk-order');
              }}
              onViewCategory={(catId) => {
                setSelectedCategory(catId);
                setActivePage('all-products');
              }}
              bgColor="bg-white"
            />

            <CategoryShowcaseSection
              title="Signage, Marketing, Posters &amp; Standees"
              subtitle="Custom marketing posters and high-impact event displays."
              categoryFilter="Marketing"
              categoryId="signs-marketing"
              badgeText="Event &amp; Brand Displays"
              onAddToCart={handleAddToCart}
              onOpenQuickView={setQuickViewProduct}
              onOpenProductDetail={handleOpenProductDetail}
              onOpenBulkQuote={(p) => {
                setQuoteProduct(p);
                setActivePage('bulk-order');
              }}
              onViewCategory={(catId) => {
                setSelectedCategory(catId);
                setActivePage('all-products');
              }}
              bgColor="bg-slate-50"
            />

            {/* 8. Bags and Accessories */}
            <CategoryShowcaseSection
              title="Custom Canvas Bags &amp; Accessories"
              subtitle="Eco-conscious 320 GSM cotton tote bags, water-resistant laptop backpacks, and paper carry bags."
              categoryFilter="Bags"
              categoryId="bags"
              badgeText="Sustainable Accessories"
              onAddToCart={handleAddToCart}
              onOpenQuickView={setQuickViewProduct}
              onOpenBulkQuote={(p) => {
                setQuoteProduct(p);
                setActivePage('bulk-order');
              }}
              onViewCategory={(catId) => {
                setSelectedCategory(catId);
                setActivePage('all-products');
              }}
              bgColor="bg-slate-50"
            />

            {/* 9. Packaging, Labels, and Stickers */}
            <CategoryShowcaseSection
              title="Packaging, Labels &amp; Custom Stickers"
              subtitle="Contour die-cut waterproof vinyl stickers, product labels, and custom printed mailer boxes."
              categoryFilter="Packaging"
              categoryId="packaging"
              badgeText="Custom Packaging"
              onAddToCart={handleAddToCart}
              onOpenQuickView={setQuickViewProduct}
              onOpenBulkQuote={(p) => {
                setQuoteProduct(p);
                setActivePage('bulk-order');
              }}
              onViewCategory={(catId) => {
                setSelectedCategory(catId);
                setActivePage('all-products');
              }}
              bgColor="bg-white"
            />

            {/* 10. Corporate Kits & Bulk Packages */}
            <CategoryShowcaseSection
              title="Corporate Kits &amp; Bulk Onboarding Solutions"
              subtitle="Complete luxury employee welcome boxes with flask, journal, pen, and embroidered polo shirt."
              categoryFilter="Kits"
              categoryId="kits"
              badgeText="Curated Bundles"
              onAddToCart={handleAddToCart}
              onOpenQuickView={setQuickViewProduct}
              onOpenBulkQuote={(p) => {
                setQuoteProduct(p);
                setActivePage('bulk-order');
              }}
              onViewCategory={(catId) => {
                setSelectedCategory(catId);
                setActivePage('all-products');
              }}
              bgColor="bg-slate-50"
            />

            {/* 11. Why Choose Brandora Section */}
            <WhyChooseBrandoraSection />

            {/* 12. How Customization Works Section */}
            <HowCustomizationWorksSection 
              onOpenDesignStudio={() => {
                setCustomizerProduct(products[0]);
              }}
            />

            {/* 13. Customer Testimonials */}
            <TestimonialsSection />

            {/* 14. Frequently Asked Questions */}
            <FAQSection />

            {/* 15. Bulk Order Inquiry Banner */}
            <BulkOrderInquiryBanner 
              onOpenBulkQuote={() => setActivePage('bulk-order')}
            />

            {/* 16. Newsletter Signup with Consent */}
            <NewsletterSection />

          </div>
        )}

        {/* VIEW 2: PRODUCT DETAIL PAGE TEMPLATE */}
        {activePage === 'product-detail' && detailedProduct && (
          <ProductDetailPage
            product={detailedProduct}
            onBack={() => setActivePage('home')}
            onAddToCart={handleAddToCart}
            onOpenCustomizer={(p) => setCustomizerProduct(p)}
            onOpenBulkQuote={(p) => {
              setQuoteProduct(p);
              setActivePage('bulk-order');
            }}
            onToggleWishlist={handleToggleWishlist}
            isInWishlist={wishlist.some(item => item.id === detailedProduct.id)}
          />
        )}

        {activePage === 'signage-product' && signageProduct && (
          <SignageProductPage
            product={signageProduct}
            onBack={() => {
              setSelectedCategory('signs-marketing');
              setActivePage('all-products');
            }}
            onOrderNow={handleAddCustomItemToCart}
          />
        )}

        {activePage === 'tent-card' && (
          <TentCardProductPage
            config={tentCardConfig}
            product={tentCardProduct}
            onBack={() => {
              setSelectedCategory('signs-marketing');
              setActivePage('all-products');
            }}
            onAddToCart={handleAddCustomItemToCart}
            onBuyNow={handleBuyNowCustomItem}
          />
        )}

        {activePage === 'marketing-poster' && (
          <MarketingPosterPage
            config={marketingPosterConfig}
            product={marketingPosterProduct}
            onBack={() => {
              setSelectedCategory('signs-marketing');
              setActivePage('all-products');
            }}
            onAddToCart={handleAddCustomItemToCart}
            onBuyNow={handleBuyNowCustomItem}
          />
        )}

        {activePage === 'marketing-banner' && (
          <MarketingBannerPage
            config={marketingBannerConfig}
            onBack={() => {
              setSelectedCategory('signs-marketing');
              setActivePage('all-products');
            }}
            onSubmitInquiry={handleSubmitInquiry}
            onOpenPosters={() => setActivePage('marketing-poster')}
            onOpenStandees={() => setActivePage('signage-product')}
          />
        )}

        {/* VIEW 2B: DEDICATED VISITING CARDS CATEGORY PAGE */}
        {activePage === 'visiting-cards' && (
          <VisitingCardsPage
            cards={visitingCards}
            wishlistIds={wishlist.map((w) => w.id)}
            onSelectCard={handleOpenVisitingCardDetail}
            onToggleWishlist={handleToggleVisitingCardWishlist}
            onNavigateHome={() => setActivePage('home')}
            onNavigateAllProducts={() => {
              setSelectedCategory(null);
              setActivePage('all-products');
            }}
            onOpenBulkQuote={() => setActivePage('bulk-order')}
          />
        )}

        {/* VIEW 2C: INDIVIDUAL VISITING CARD DETAIL & CONFIGURATOR PAGE */}
        {activePage === 'visiting-card-detail' && (() => {
          const activeCard =
            visitingCards.find((c) => c.id === selectedVisitingCardId) || visitingCards[0];
          if (!activeCard) return null;
          return (
            <VisitingCardDetailPage
              card={activeCard}
              allCards={visitingCards}
              isWishlisted={wishlist.some((w) => w.id === activeCard.id)}
              onBack={handleOpenVisitingCards}
              onNavigateHome={() => setActivePage('home')}
              onSelectOtherCard={handleOpenVisitingCardDetail}
              onToggleWishlist={handleToggleVisitingCardWishlist}
              onAddToCart={handleAddVisitingCardToCart}
              onAddReview={handleAddVisitingCardReview}
              onSubmitCustomQuote={handleSubmitCustomQuote}
            />
          );
        })()}

        {/* VIEW 2D: LETTER HEAD PRODUCT DETAIL & CONFIGURATOR PAGE */}
        {activePage === 'letterhead-detail' && (
          <LetterheadDetailPage
            config={letterheadConfig}
            isWishlisted={wishlist.some((w) => w.id === letterheadConfig.id)}
            onBack={() => {
              setSelectedCategory('stationery-notebooks');
              setActivePage('all-products');
            }}
            onNavigateHome={() => setActivePage('home')}
            onToggleWishlist={() => handleToggleWishlist(letterheadConfigToProduct(letterheadConfig))}
            onAddToCart={handleAddLetterheadToCart}
          />
        )}

        {/* VIEW 2E: BILL BOOK PRODUCT DETAIL & CONFIGURATOR PAGE */}
        {activePage === 'billbook-detail' && (
          <BillBookDetailPage
            config={billBookConfig}
            isWishlisted={wishlist.some((w) => w.id === billBookConfig.id)}
            onBack={() => {
              setSelectedCategory('stationery-notebooks');
              setActivePage('all-products');
            }}
            onNavigateHome={() => setActivePage('home')}
            onToggleWishlist={() => handleToggleWishlist(billBookConfigToProduct(billBookConfig))}
            onAddToCart={handleAddBillBookToCart}
          />
        )}

        {/* VIEW 2F: ENVELOPES PRODUCT DETAIL & CONFIGURATOR PAGE */}
        {activePage === 'envelope-detail' && (
          <EnvelopeDetailPage
            config={envelopeConfig}
            isWishlisted={wishlist.some((w) => w.id === envelopeConfig.id)}
            onBack={() => {
              setSelectedCategory('stationery-notebooks');
              setActivePage('all-products');
            }}
            onNavigateHome={() => setActivePage('home')}
            onToggleWishlist={() => handleToggleWishlist(envelopeConfigToProduct(envelopeConfig))}
            onAddToCart={handleAddEnvelopeToCart}
          />
        )}

        {/* VIEW 2G: CUSTOM MOUSE PAD PRODUCT DETAIL & CONFIGURATOR PAGE */}
        {activePage === 'mousepad-detail' && (
          <MousePadDetailPage
            config={mousePadConfig}
            isWishlisted={wishlist.some((w) => w.id === mousePadConfig.id)}
            onBack={() => {
              setSelectedCategory('stationery-notebooks');
              setActivePage('all-products');
            }}
            onNavigateHome={() => setActivePage('home')}
            onToggleWishlist={() => handleToggleWishlist(mousePadConfigToProduct(mousePadConfig))}
            onRequestBulkQuote={() => {
              setQuoteProduct(mousePadConfigToProduct(mousePadConfig));
              setActivePage('bulk-order');
            }}
            onAddToCart={handleAddMousePadToCart}
          />
        )}

        {/* VIEW 3: ALL PRODUCTS DIRECTORY */}
        {activePage === 'all-products' && (
          <section className="py-12 bg-slate-50 min-h-screen text-left">
            <div className="max-w-7xl mx-auto px-6">
              
              {/* Directory Filter Panel */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-5 mb-8 gap-4">
                <div>
                  <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">Brandora Product Directory</span>
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                    {selectedCategory ? categories.find(c => c.id === selectedCategory)?.name : 'Explore All Branding & Print Products'}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">Showing {sortedProducts.length} high-fidelity products with customizable branding</p>
                </div>

                {/* Sub filter search and sort controls */}
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  <input
                    type="text"
                    placeholder="Search inside catalog..."
                    value={searchCatalogQuery}
                    onChange={(e) => setSearchCatalogQuery(e.target.value)}
                    className="px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 w-full sm:max-w-[200px]"
                  />

                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as any)}
                    className="px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none font-medium text-slate-700"
                  >
                    <option value="default">Default Sorting</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>

              {/* Grid split: Category Sidebar on left, Grid products on right */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Category Selection Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                      <SlidersHorizontal className="w-4 h-4 text-slate-400" />
                      <span>Filter Categories</span>
                    </h3>

                    <div className="space-y-1">
                      <button
                        onClick={() => setSelectedCategory(null)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                          selectedCategory === null 
                            ? 'bg-slate-900 text-white font-bold shadow-xs' 
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span>All Categories</span>
                        <span className="text-[10px] font-mono opacity-60">{products.length}</span>
                      </button>

                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            if (cat.id === 'visiting-cards') {
                              handleOpenVisitingCards();
                            } else {
                              setSelectedCategory(cat.id);
                            }
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                            selectedCategory === cat.id 
                              ? 'bg-orange-600 text-white font-bold shadow-xs' 
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate pr-2">{cat.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SLA Info Card */}
                  <div className="bg-slate-900 text-white p-5 rounded-3xl text-xs space-y-3 shadow-md border border-slate-800">
                    <span className="text-orange-400 font-bold tracking-widest text-[10px] uppercase block">Fulfillment SLA</span>
                    <h4 className="font-bold text-sm tracking-tight leading-snug">Split Nationwide Address Shipments</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-light">
                      Upload your regional office address matrices directly. We route customized, individual parcels direct to local coordinates.
                    </p>
                  </div>
                </div>

                {/* Products Grid Panel */}
                <div className="lg:col-span-3">
                  {sortedProducts.length === 0 ? (
                    <div className="p-16 bg-white rounded-3xl border border-slate-100 text-center text-slate-400">
                      <p className="text-sm font-bold text-slate-800">No products found inside catalog</p>
                      <p className="text-xs text-slate-400 mt-1">Try resetting search filters or explore standard corporate categories.</p>
                      <button 
                        onClick={() => { setSelectedCategory(null); setSearchCatalogQuery(''); }}
                        className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
                      >
                        Reset Catalog
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {sortedProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onAddToCart={handleAddToCart}
                          onOpenQuickView={(p) => setQuickViewProduct(p)}
                          onOpenProductDetail={handleOpenProductDetail}
                          onToggleWishlist={handleToggleWishlist}
                          isInWishlist={wishlist.some(item => item.id === product.id)}
                          onOpenBulkQuote={(p) => {
                            setQuoteProduct(p);
                            setActivePage('bulk-order');
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>
          </section>
        )}

        {/* VIEW 4: BULK ORDER B2B PAGE */}
        {activePage === 'bulk-order' && (
          <BulkQuotePage
            selectedProduct={quoteProduct}
            onSubmitInquiry={handleSubmitInquiry}
            setActivePage={setActivePage}
          />
        )}

        {/* VIEW 5: CUSTOMER ACCOUNT PORTAL */}
        {activePage === 'account' && (
          <CustomerAccountPage
            orders={orders}
            inquiries={inquiries}
            wishlist={wishlist}
            onReorder={(order) => {
              setCart([...cart, ...order.items]);
              setCartOpen(true);
            }}
            onSelectProduct={handleOpenProductDetail}
            onNavigateHome={() => setActivePage('home')}
          />
        )}

        {/* VIEW 6: ADMIN CONTROL PANEL */}
        {activePage === 'admin' && (
          <AdminDashboard
            inquiries={inquiries}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
            products={products}
            onUpdateProduct={handleUpdateProduct}
            onAddProduct={handleAddProduct}
            onDeleteProduct={handleDeleteProduct}
            categories={categories}
            onUpdateCategory={handleUpdateCategory}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            announcement={announcement}
            onUpdateAnnouncement={setAnnouncement}
            globalSEO={globalSEO}
            onUpdateGlobalSEO={setGlobalSEO}
            visitingCards={visitingCards}
            onAddVisitingCard={handleAddVisitingCard}
            onUpdateVisitingCard={handleUpdateVisitingCard}
            onDeleteVisitingCard={handleDeleteVisitingCard}
            customerDesigns={customerDesigns}
            onUpdateDesignStatus={handleUpdateDesignStatus}
            onDeleteDesign={handleDeleteDesign}
            customQuotes={customQuotes}
            onUpdateCustomQuote={handleUpdateCustomQuote}
            onDeleteCustomQuote={handleDeleteCustomQuote}
            onPreviewVisitingCard={handleOpenVisitingCardDetail}
            letterheadConfig={letterheadConfig}
            onUpdateLetterheadConfig={handleUpdateLetterheadConfig}
            onPreviewLetterhead={handleOpenLetterhead}
            billBookConfig={billBookConfig}
            onUpdateBillBookConfig={handleUpdateBillBookConfig}
            onPreviewBillBook={handleOpenBillBook}
            envelopeConfig={envelopeConfig}
            onUpdateEnvelopeConfig={handleUpdateEnvelopeConfig}
            onPreviewEnvelope={handleOpenEnvelope}
            mousePadConfig={mousePadConfig}
            onUpdateMousePadConfig={handleUpdateMousePadConfig}
            onPreviewMousePad={handleOpenMousePad}
            marketingPosterConfig={marketingPosterConfig}
            onUpdateMarketingPosterConfig={handleUpdateMarketingPosterConfig}
            onPreviewMarketingPoster={() => setActivePage('marketing-poster')}
            marketingBannerConfig={marketingBannerConfig}
            onUpdateMarketingBannerConfig={handleUpdateMarketingBannerConfig}
            onPreviewMarketingBanner={() => setActivePage('marketing-banner')}
            tentCardConfig={tentCardConfig}
            onUpdateTentCardConfig={handleUpdateTentCardConfig}
            onPreviewTentCard={() => setActivePage('tent-card')}
          />
        )}

        {/* VIEW 7: ABOUT US */}
        {activePage === 'about' && (
          <AboutSection />
        )}

        {/* VIEW 8: CONTACT HELPDESK */}
        {activePage === 'contact' && (
          <ContactSection />
        )}

        {/* VIEW 9: CUSTOM T-SHIRT BUILDER PAGE */}
        {activePage === 'tshirt-detail' && (
          <TShirtDetailPage 
            setActivePage={setActivePage}
            onAddToCart={handleAddToCart}
          />
        )}

      </main>

      {/* Slide drawers panels for cart and wishlist */}
      <Drawers
        cartOpen={cartOpen}
        onCloseCart={() => setCartOpen(false)}
        wishlistOpen={wishlistOpen}
        onCloseWishlist={() => setWishlistOpen(false)}
        cart={cart}
        wishlist={wishlist}
        onRemoveFromCart={handleRemoveFromCart}
        onRemoveFromWishlist={handleRemoveFromWishlist}
        onAddToCart={handleAddToCart}
        onProceedToQuote={handleProceedToQuote}
        onProceedToCheckout={() => setCheckoutOpen(true)}
      />

      {/* Global Quick View Product Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onOpenBulkQuote={(p) => {
            setQuoteProduct(p);
            setActivePage('bulk-order');
          }}
        />
      )}

      {/* Online Design & Customization Studio Modal */}
      {customizerProduct && (
        <ProductCustomizerModal
          product={customizerProduct}
          isOpen={!!customizerProduct}
          onClose={() => setCustomizerProduct(null)}
          onAddToCart={handleAddCustomItemToCart}
          onOpenBulkQuote={(p) => {
            setQuoteProduct(p);
            setActivePage('bulk-order');
          }}
        />
      )}

      {/* Global Checkout Modal */}
      {checkoutOpen && (
        <CheckoutModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          cart={cart}
          onClearCart={() => setCart([])}
          onOrderPlaced={handleOrderPlaced}
          codEnabled={
            (!cart.some((i) => Boolean(i.mousePadConfig)) || mousePadConfig.delivery.codEnabled) &&
            (!cart.some((i) => Boolean(i.envelopeConfig)) || envelopeConfig.codEnabled) &&
            (!cart.some((i) => Boolean(i.billBookConfig)) || billBookConfig.delivery.codEnabled) &&
            (!cart.some((i) => Boolean(i.letterheadConfig)) || letterheadConfig.delivery.codEnabled) &&
            (!cart.some((i) => Boolean(i.marketingPosterConfig)) || marketingPosterConfig.delivery.codEnabled) &&
            !cart.some(
              (i) => i.tabletopStandeeConfig?.deliveryType === 'fastest'
            )
          }
        />
      )}

      {/* Universal Footer */}
      <Footer 
        setActivePage={setActivePage} 
        setSelectedCategory={setSelectedCategory} 
      />

    </div>
  );
}
