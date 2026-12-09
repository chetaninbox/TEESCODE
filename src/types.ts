export interface Product {
  id: string;
  name: string;
  category: string;
  subCategory?: string;
  additionalCategoryIds?: string[];
  description: string;
  images: string[];
  mrp: number;
  price: number; // Unit base price or starting price
  rating: number;
  reviewsCount: number;
  colors: { name: string; hex: string }[];
  inStock: boolean;
  bulkPricing: { minQty: number; pricePerUnit: number }[];
  features: string[];
  material?: string;
  dimensions?: string;
  printingMethod?: string;
  productionTime?: string;
  minOrder?: number;
  sizes?: string[];
  priceIncludesTax?: boolean;
  availabilityStatus?: 'in_stock' | 'made_to_order' | 'quote_required' | 'coming_soon';
  isBestSeller?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  seo?: SEOConfig;
}

export interface MegaMenuItem {
  name: string;
  isNew?: boolean;
  link?: string;
}

export interface MegaMenuSubSection {
  title: string;
  isNew?: boolean;
  items: MegaMenuItem[];
}

export interface CategoryColumn {
  title: string;
  isNew?: boolean;
  items: MegaMenuItem[];
  subSections?: MegaMenuSubSection[];
}

export interface SubCategory {
  id: string;
  name: string;
  description?: string;
  seo?: SEOConfig;
}

export interface Category {
  id: string;
  name: string;
  shortName?: string;
  icon: string;
  image: string;
  description?: string;
  subcategories?: SubCategory[];
  columns?: CategoryColumn[];
  featuredImage?: {
    image: string;
    title: string;
    subtitle?: string;
  };
  seo?: SEOConfig;
}

export interface SEOConfig {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  keywords?: string[];
  schemaMarkup?: string; // JSON-LD string
  robotsDirective?: string; // 'index, follow' | 'noindex, follow' etc.
  focusKeyword?: string;
  lastUpdated?: string;
}

export interface StoreGlobalSEO {
  siteName: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  canonicalBaseUrl: string;
  ogType: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: 'summary' | 'summary_large_image';
  twitterHandle?: string;
  organizationSchema: string;
  robotsDirective: string;
  lastUpdated?: string;
}

export interface Inquiry {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  gstNumber?: string;
  productName: string;
  quantity: number;
  deadline: string;
  deliveryCity?: string;
  deliveryPinCode?: string;
  logoUrl?: string;
  status: 'pending' | 'processing' | 'quoted' | 'approved' | 'completed';
  createdAt: string;
  notes?: string;
  uploadedFileName?: string;
  uploadedFileType?: string;
  uploadedFileSize?: string;
  uploadedFileDataUrl?: string;
  quotedAmount?: number;
}

export interface VisitingCardOption {
  id: string;
  label: string;
  description?: string;
  extraPer100: number;
}

export interface VisitingCardReview {
  id: string;
  author: string;
  company?: string;
  rating: number;
  date: string;
  comment: string;
  verified?: boolean;
}

export interface VisitingCardQuantityTier {
  id: string;
  quantity: number;
  totalPrice: number;
  pricePerUnit: number;
  isRecommended?: boolean;
}

export interface VisitingCardProduct {
  id: string;
  slug: string;
  name: string;
  shapeType: 'standard' | 'classic' | 'rounded' | 'square' | 'leaf' | 'oval' | 'circle' | 'custom';
  enabled: boolean;
  pricingMode: 'fixed_tiers' | 'custom_quote';
  description: string;
  images: string[];
  startingPrice: number; // Starting price in INR for lowest quantity tier (0 if custom_quote)
  pricePerUnit: number; // Starting per-unit price in INR (0 if custom_quote)
  quantityTiers: VisitingCardQuantityTier[];
  discountPercent?: number;
  rating: number;
  reviewsCount: number;
  isNew?: boolean;
  availableSizes: VisitingCardOption[];
  paperQualities: VisitingCardOption[];
  gsmOptions: VisitingCardOption[];
  finishes: VisitingCardOption[];
  printingSides: VisitingCardOption[];
  quantityDiscounts: { minQty: number; discountPercent: number }[];
  productionTime: string;
  reviews: VisitingCardReview[];
  seo?: SEOConfig;
}

export interface CustomShapeQuoteRequest {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName?: string;
  selectedShape: string;
  estimatedQuantity: number;
  paperAndFinish: string;
  referenceFileName?: string;
  referenceFileType?: string;
  referenceFileSize?: string;
  referenceFileUrl?: string;
  artworkFileName?: string;
  artworkFileType?: string;
  artworkFileSize?: string;
  artworkFileUrl?: string;
  notes?: string;
  approvedPrice?: number;
  adminNote?: string;
  status: 'pending' | 'quoted' | 'approved' | 'completed';
  createdAt: string;
}

export interface CustomerDesignUpload {
  id: string;
  orderId?: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  fileDataUrl?: string;
  requestCustomDesign: boolean;
  designBrief?: string;
  configurationSummary: string;
  quantity: number;
  status: 'pending_review' | 'proof_sent' | 'approved' | 'print_ready';
  uploadedAt: string;
}

export interface LetterheadQuantityTier {
  id: string;
  quantity: number;
  totalPrice: number;
  pricePerUnit: number;
  isRecommended?: boolean;
}

export interface LetterheadPaperOption {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  /** Optional per-paper fixed pricing table configurable in Admin Panel. When omitted, uses base quantityTiers. */
  customQuantityTiers?: LetterheadQuantityTier[];
}

export interface LetterheadDeliveryConfig {
  sameDayEnabled: boolean;
  eligiblePinCodes: string[];
  cutoffHour: number; // 0-23, default 12 (12:00 noon)
  cutoffMinute: number; // 0-59, default 0
  codEnabled: boolean;
  standardDeliveryEstimate: string;
}

export interface LetterheadConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  enabled: boolean;
  images: string[];
  description: string;
  specifications: {
    size: string;
    printing: string;
    paperQuality: string;
    deliverySummary: string;
  };
  paperOptions: LetterheadPaperOption[];
  quantityTiers: LetterheadQuantityTier[];
  delivery: LetterheadDeliveryConfig;
  rating: number;
  reviewsCount: number;
  seo?: SEOConfig;
}

export interface BillBookSizeOption {
  id: string;
  label: string;
  addonPrice: number; // Extra price in INR on top of basePrice (0 for base size)
  isDefault?: boolean;
  enabled: boolean;
}

export interface BillBookDeliveryConfig {
  nextDayEnabled: boolean;
  eligiblePinCodes: string[];
  cutoffHour: number; // 0-23, default 12 (12:00 noon)
  cutoffMinute: number; // 0-59, default 0
  codEnabled: boolean;
  standardDeliveryEstimate: string;
}

export interface BillBookConfig {
  id: string;
  slug: string;
  name: string;
  category: string;
  enabled: boolean;
  images: string[];
  basePrice: number; // Base MRP in INR (inclusive of all taxes), default 160
  magneticAddonPrice: number; // Optional extra charge for magnetic backing, default 0
  description: string;
  highlights: string[];
  disclaimerNotice: string;
  specifications: {
    sheetsPerPad: string;
    paperWeight: string;
    paperQuality: string;
    magneticOption: string;
    usageNote: string;
    deliverySummary: string;
  };
  sizes: BillBookSizeOption[];
  delivery: BillBookDeliveryConfig;
  rating: number;
  reviewsCount: number;
  seo?: SEOConfig;
}

export interface EnvelopeQuantityTier {
  id: string;
  quantity: number;
  totalPrice: number;
  pricePerUnit: number;
  isRecommended?: boolean;
}

export interface EnvelopePaperOption {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  customQuantityTiers?: EnvelopeQuantityTier[];
}

export interface EnvelopeSizeOption {
  id: string;
  label: string;
  description?: string;
  enabled: boolean;
}

export interface EnvelopeConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  enabled: boolean;
  images: string[];
  highlights: string[];
  descriptionParagraphs: string[];
  foldingEdgeNote: string;
  industryTemplates: string[];
  sourcingDisclosure: string;
  countryOfOrigin: string;
  paperOptions: EnvelopePaperOption[];
  sizeOptions: EnvelopeSizeOption[];
  quantityTiers: EnvelopeQuantityTier[];
  codEnabled: boolean;
  securityTintAvailable: boolean;
  rating: number;
  reviewsCount: number;
  seo?: SEOConfig;
}

export interface MousePadThicknessOption {
  id: string;
  name: string;
  thicknessLabel: string;
  addonPrice: number; // Extra INR per unit on top of basePrice (0 for Standard 0.3 cm)
  description?: string;
  isDefault?: boolean;
  enabled: boolean;
}

export interface MousePadDeliveryConfig {
  sameDayEnabled: boolean;
  eligiblePinCodes: string[];
  cutoffHour: number; // 0-23, default 12 (12 noon)
  cutoffMinute: number; // 0-59, default 0
  codEnabled: boolean; // Standard delivery only
  standardDeliveryEstimate: string;
}

export interface MousePadConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  subHeadline: string;
  category: string;
  enabled: boolean;
  images: string[];
  basePrice: number; // MRP per unit inclusive of all taxes, default 300
  noSetupFee: boolean;
  maxDirectOrderQty: number; // 200 ("Need more than 200? Get a quote")
  sizeLabel: string; // 23.5 x 19.5 cm
  printingMethod: string;
  surfaceDetails: string;
  bottomGripDetails: string;
  highlights: string[];
  descriptionParagraphs: string[];
  templateOptions: string[];
  themeColors: { name: string; hex: string }[];
  thicknessOptions: MousePadThicknessOption[];
  delivery: MousePadDeliveryConfig;
  rating: number;
  reviewsCount: number;
  seo?: SEOConfig;
}

export interface MarketingPosterSizeOption {
  id: string;
  name: string;
  dimensions: string;
  priceAdjustment: number;
  isDefault?: boolean;
}

export interface MarketingPosterPaperOption {
  id: string;
  name: string;
  available: boolean;
  priceAdjustment: number;
  isNew?: boolean;
}

export interface MarketingPosterQuantityTier {
  minQuantity: number;
  pricePerUnit: number;
}

export interface MarketingPosterDeliveryConfig {
  sameDayEnabled: boolean;
  sameDayCities: { name: string; pinCodes: string[] }[];
  cutoffHour: number;
  cutoffMinute: number;
  fastestEligiblePinCodes: string[];
  fastestCharge: number;
  fastestDeliveryDays: number;
  standardCharge: number;
  standardDeliveryDays: number;
  codEnabled: boolean;
}

export interface MarketingPosterConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  enabled: boolean;
  images: string[];
  basePrice: number;
  sizes: MarketingPosterSizeOption[];
  paperOptions: MarketingPosterPaperOption[];
  quantityTiers: MarketingPosterQuantityTier[];
  delivery: MarketingPosterDeliveryConfig;
}

export interface MarketingBannerConfig {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  images: string[];
  bannerTypes: string[];
  sizeOptions: string[];
  printingOptions: string[];
  quantityOptions: string[];
  featureHighlights: string[];
}

export interface TentCardQuantityTier {
  quantity: number;
  totalPrice: number;
  pricePerUnit: number;
}

export interface TentCardConfig {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  images: string[];
  printedSidesSize: string;
  printing: string;
  cardStock: string;
  finishes: string[];
  quantityTiers: TentCardQuantityTier[];
}

export interface TabletopStandeeCartConfig {
  sizeLabel: string;
  sizeAdjustment: number;
  deliveryType: 'fastest' | 'standard';
  deliveryLabel: string;
  deliveryCharge: number;
  estimatedDeliveryDate: string;
  pinCode?: string;
}

export interface MarketingPosterCartConfig {
  sizeName: string;
  sizeDimensions: string;
  sizePriceAdjustment: number;
  paperFinish: string;
  paperPriceAdjustment: number;
  deliveryType: 'fastest' | 'standard';
  deliveryLabel: string;
  deliveryCharge: number;
  estimatedDeliveryDate: string;
  pinCode?: string;
  codEligible: boolean;
  productSubtotal: number;
  designFileName?: string;
  designFileType?: string;
  designFileSize?: string;
  designFileDataUrl?: string;
}

export interface TentCardCartConfig {
  finish: string;
  exactTierTotal: number;
  pricePerUnit: number;
}

export interface CartItem {
  id?: string;
  product: Product;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  customLogo?: string; // Base64 or URL
  customText?: string;
  customFont?: string;
  customPlacement?: 'front' | 'back' | 'both' | 'pocket' | 'center' | 'wrap';
  customInstructions?: string;
  unitPrice: number;
  totalPrice?: number; // Exact line total (prevents rounding drift on fixed pricing tables)
  isTaxInclusive?: boolean; // True for MRP (inclusive of all taxes) products
  visitingCardConfig?: {
    size: string;
    shape: string;
    paperQuality: string;
    gsm: string;
    finish: string;
    printingSide: string;
    exactTierTotal?: number;
    designFileName?: string;
    designFileType?: string;
    designFileSize?: string;
    designFileUrl?: string;
    requestCustomDesign?: boolean;
    designBrief?: string;
  };
  letterheadConfig?: {
    paperType: string;
    size: string;
    printing: string;
    deliverySpeed: 'Same Day Delivery' | 'Next Working Day Delivery' | 'Standard Delivery';
    pinCode?: string;
    codEligible: boolean;
    exactTierTotal: number;
    designFileName?: string;
    designFileType?: string;
    designFileSize?: string;
    designFileUrl?: string;
    requestCustomDesign?: boolean;
    designBrief?: string;
  };
  billBookConfig?: {
    sizeLabel: string;
    sizeAddon: number;
    magneticOption: boolean;
    magneticAddon: number;
    sheetsPerPad: string;
    paperSpec: string;
    deliverySpeed: 'Next Day Delivery' | 'Following Working Day Delivery' | 'Standard Delivery';
    pinCode?: string;
    codEligible: boolean;
    unitMrp: number;
    exactTotal: number;
    customizationMode: 'upload' | 'logo_address' | 'none';
    designFileName?: string;
    designFileType?: string;
    designFileSize?: string;
    designFileUrl?: string;
    businessName?: string;
    businessAddress?: string;
    businessPhone?: string;
    businessGst?: string;
    logoFileName?: string;
    logoDataUrl?: string;
  };
  envelopeConfig?: {
    paperStock: string;
    sizeLabel: string;
    securityTint: boolean;
    prePrintedReturnAddress: boolean;
    returnAddressText?: string;
    recipientAddressText?: string;
    templateCategory?: string;
    codEligible: boolean;
    exactTierTotal: number;
    designFileName?: string;
    designFileType?: string;
    designFileSize?: string;
    designFileUrl?: string;
    requestCustomDesign?: boolean;
    designBrief?: string;
  };
  mousePadConfig?: {
    thicknessName: string;
    thicknessSpec: string;
    thicknessAddon: number;
    sizeLabel: string;
    deliverySpeed: 'Same Day Delivery' | 'Next Working Day Delivery' | 'Standard Delivery';
    pinCode?: string;
    codEligible: boolean;
    unitMrp: number;
    exactTotal: number;
    templateName?: string;
    themeColor?: string;
    customMessage?: string;
    designFileName?: string;
    designFileType?: string;
    designFileSize?: string;
    designFileUrl?: string;
    requestCustomDesign?: boolean;
    designBrief?: string;
  };
  tabletopStandeeConfig?: TabletopStandeeCartConfig;
  marketingPosterConfig?: MarketingPosterCartConfig;
  tentCardConfig?: TentCardCartConfig;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  tax: number;
  shipping: number;
  total: number;
  status: 'Confirmed' | 'Artwork Approved' | 'In Production' | 'Dispatched' | 'Delivered';
  shippingAddress: {
    name: string;
    company?: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
    gstNumber?: string;
  };
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'CorporatePO' | 'COD';
  trackingNumber?: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  gstNumber?: string;
  address?: string;
  city?: string;
  pinCode?: string;
}

export interface AnnouncementConfig {
  text: string;
  linkText?: string;
  linkPage?: string;
  enabled: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  image: string;
  rating: number;
  review: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  video?: string;
  category: string;
  date: string;
  readTime: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}
