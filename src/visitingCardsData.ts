import {
  VisitingCardProduct,
  VisitingCardOption,
  VisitingCardQuantityTier,
  CustomerDesignUpload,
  CustomShapeQuoteRequest,
} from './types';

import classicCardGalleryImg from './assets/images/vc_classic_cards_1796573802548.jpg';
import roundedCardGalleryImg from './assets/images/vc_rounded_corner_cards_1796573803505.jpg';
import squareCardGalleryImg from './assets/images/vc_square_cards_1796573804173.jpg';
import leafCardGalleryImg from './assets/images/vc_leaf_cards_1796573804134.jpg';
import ovalCardGalleryImg from './assets/images/vc_oval_cards_1796573805176.jpg';
import circleCardGalleryImg from './assets/images/vc_circle_cards_1796573805783.jpg';

// Exact Cloudinary Product Images for all 8 Visiting Card Varieties
export const VISITING_CARD_IMAGES = {
  standard:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574096/Screenshot_2026-12-06_at_21.28.39_bitnu7.png',
  standardAlt:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796573050/936838678_2993771777652961_732209593402260674_n_m0spny.webp',
  spotUv:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796812351/1_uwzlaz.webp',
  classic:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574094/1_eb2bod.jpg',
  rounded:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574094/2_ifjlrd.jpg',
  square:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574094/3_eyvqti.jpg',
  leaf:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574094/4_v90nfy.jpg',
  oval:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574094/5_fh68oh.jpg',
  circle:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574095/6_fbdif6.jpg',
  custom:
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796574095/7_tp4vub.jpg',
};

export const STANDARD_VISITING_CARD_IMAGE = VISITING_CARD_IMAGES.standard;

export const CUSTOM_SHAPE_PRESETS = [
  'Hexagon Die-Cut',
  'Modern Arch Silhouette',
  'Shield / Crest Cut',
  'Ticket Stub Cut',
  'Logo Contour Cut',
  'Bespoke Custom Die-Line',
];

export const DEFAULT_PAPER_QUALITIES: VisitingCardOption[] = [
  { id: 'art-card', label: 'Standard Art Card', description: 'Crisp smooth coated European board', extraPer100: 0 },
  { id: 'velvet-soft', label: 'Velvet Soft-Touch', description: 'Silky anti-scuff luxury tactile feel', extraPer100: 90 },
  { id: 'textured-linen', label: 'Textured Linen Cotton', description: 'Fine woven artisanal grain', extraPer100: 120 },
  { id: 'pearl-metallic', label: 'Pearl Shimmer Paper', description: 'Subtle luminous mica sheen', extraPer100: 140 },
  { id: 'non-tearable', label: 'Non-Tearable Synthetic', description: 'Waterproof tear-resistant PVC stock', extraPer100: 160 },
];

export const DEFAULT_GSM_OPTIONS: VisitingCardOption[] = [
  { id: '300-gsm', label: '300 GSM', description: 'Crisp everyday executive board', extraPer100: 0 },
  { id: '350-gsm', label: '350 GSM', description: 'Premium rigid print-house standard', extraPer100: 40 },
  { id: '400-gsm', label: '400 GSM Extra Rigid', description: 'Heavy luxury board weight', extraPer100: 110 },
];

export const DEFAULT_FINISHES: VisitingCardOption[] = [
  { id: 'matte', label: 'Matte Lamination', description: 'Glare-free modern velvet finish', extraPer100: 0 },
  { id: 'glossy', label: 'Glossy Finish', description: 'Vibrant high-shine color pop', extraPer100: 0 },
  { id: 'spot-uv', label: 'Matte + Spot UV Highlight', description: 'Raised glossy accent on logo & name', extraPer100: 150 },
];

export const DEFAULT_PRINTING_SIDES: VisitingCardOption[] = [
  { id: 'single', label: 'Single-Sided (Front Only)', description: 'Full-color CMYK front, clean blank back', extraPer100: 0 },
  { id: 'double', label: 'Double-Sided (Front & Back)', description: 'Full-color CMYK on both faces', extraPer100: 80 },
];

export const DEFAULT_QUANTITY_DISCOUNTS = [
  { minQty: 100, discountPercent: 0 },
  { minQty: 200, discountPercent: 10 },
  { minQty: 500, discountPercent: 22 },
  { minQty: 1000, discountPercent: 32 },
  { minQty: 2000, discountPercent: 40 },
];

export const INITIAL_VISITING_CARDS: VisitingCardProduct[] = [
  // 1. STANDARD VISITING CARDS
  {
    id: 'vc-shape-standard',
    slug: 'standard-visiting-cards',
    name: 'Standard Visiting Cards',
    shapeType: 'standard',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Our bestselling standard rectangular visiting cards engineered for crisp CMYK color accuracy, razor-clean edges, and everyday professional confidence. Ideal for founders, corporate teams, and client outreach.',
    images: [
      VISITING_CARD_IMAGES.standard,
      VISITING_CARD_IMAGES.standardAlt,
      classicCardGalleryImg,
    ],
    startingPrice: 200,
    pricePerUnit: 2.0,
    quantityTiers: [
      { id: 'std-100', quantity: 100, totalPrice: 200, pricePerUnit: 2.0 },
      { id: 'std-200', quantity: 200, totalPrice: 340, pricePerUnit: 1.7, isRecommended: true },
      { id: 'std-300', quantity: 300, totalPrice: 480, pricePerUnit: 1.6 },
      { id: 'std-400', quantity: 400, totalPrice: 600, pricePerUnit: 1.5 },
      { id: 'std-500', quantity: 500, totalPrice: 700, pricePerUnit: 1.4 },
      { id: 'std-1000', quantity: 1000, totalPrice: 1300, pricePerUnit: 1.3 },
      { id: 'std-1500', quantity: 1500, totalPrice: 1870, pricePerUnit: 1.25 },
      { id: 'std-2000', quantity: 2000, totalPrice: 2400, pricePerUnit: 1.2 },
    ],
    discountPercent: 0,
    rating: 4.3,
    reviewsCount: 1937,
    isNew: false,
    availableSizes: [
      { id: 'std-89x51', label: '89 × 51 mm (Standard India)', description: 'Fits every wallet & card holder', extraPer100: 0 },
      { id: 'std-85x55', label: '85 × 55 mm (Euro Standard)', description: 'Slightly wider international proportion', extraPer100: 20 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS,
    productionTime: '24–48 Hours',
    reviews: [
      {
        id: 'rev-std-1',
        author: 'Rohan Deshmukh',
        company: 'FinEdge Advisors',
        rating: 5,
        date: '2026-11-18',
        comment: 'Ordered 1,000 standard visiting cards for our sales team. Colors matched our brand guidelines down to the exact orange shade.',
        verified: true,
      },
      {
        id: 'rev-std-2',
        author: 'Meera Krishnan',
        company: 'Kite Studio Architects',
        rating: 4,
        date: '2026-11-04',
        comment: 'Sharp edges and quick delivery across Bengaluru. The matte finish resists fingerprints very well.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Standard Visiting Cards | Starting ₹200 | teescode.store',
      metaDescription: 'Order Standard Visiting Cards starting at ₹200 for 100 cards (₹2.00/unit) with exact bulk tiers up to 2,000 cards. Upload print-ready artwork online.',
      canonicalUrl: 'https://teescode.store/visiting-cards/standard-visiting-cards',
    },
  },

  // 2. SPOT UV VISITING CARDS
  {
    id: 'vc-finish-spot-uv',
    slug: 'spot-uv-visiting-cards',
    name: 'Spot UV Visiting Cards',
    shapeType: 'standard',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Give selected front-side details a raised, clear gloss over a velvet-laminated surface. Choose 350 GSM or 400 GSM premium stock, then upload finished artwork or request help preparing your design.',
    images: [VISITING_CARD_IMAGES.spotUv],
    startingPrice: 660,
    pricePerUnit: 6.6,
    quantityTiers: [
      { id: 'spot-uv-100', quantity: 100, totalPrice: 660, pricePerUnit: 6.6 },
      { id: 'spot-uv-200', quantity: 200, totalPrice: 1140, pricePerUnit: 5.7, isRecommended: true },
      { id: 'spot-uv-300', quantity: 300, totalPrice: 1630, pricePerUnit: 5.44 },
      { id: 'spot-uv-400', quantity: 400, totalPrice: 2020, pricePerUnit: 5.05 },
      { id: 'spot-uv-500', quantity: 500, totalPrice: 2250, pricePerUnit: 4.5 },
    ],
    discountPercent: 0,
    rating: 0,
    reviewsCount: 0,
    isNew: false,
    availableSizes: [
      { id: 'spot-uv-89x51', label: '89 × 51 mm (Standard India)', description: 'Standard wallet-size visiting card', extraPer100: 0 },
    ],
    paperQualities: [
      { id: 'spot-uv-velvet', label: 'Velvet Lamination', description: 'Soft-touch laminated surface beneath the gloss accent', extraPer100: 0 },
    ],
    gsmOptions: [
      { id: 'spot-uv-350-gsm', label: '350 GSM', description: 'Velvet lamination with front-side Spot UV', extraPer100: 0 },
      { id: 'spot-uv-400-gsm', label: '400 GSM Premium', description: 'Premium stock with velvet lamination and front-side Spot UV', extraPer100: 0 },
    ],
    finishes: [
      { id: 'spot-uv-gloss', label: 'Spot UV Gloss (Front Side)', description: 'Raised clear gloss on selected front-side artwork', extraPer100: 0 },
    ],
    printingSides: [
      { id: 'spot-uv-front', label: 'Spot UV on Front Only', description: 'The Spot UV effect is applied to the front side', extraPer100: 0 },
    ],
    quantityDiscounts: [],
    productionTime: 'Confirmed after artwork review',
    reviews: [],
    seo: {
      metaTitle: 'Spot UV Visiting Cards | teescode.store',
      metaDescription: 'Order Spot UV visiting cards with a raised gloss accent, velvet lamination, two paper weights, and exact quantity pricing.',
      canonicalUrl: 'https://teescode.store/visiting-cards/spot-uv-visiting-cards',
    },
  },

  // 3. CLASSIC VISITING CARDS
  {
    id: 'vc-shape-classic',
    slug: 'classic-visiting-cards',
    name: 'Classic Visiting Cards',
    shapeType: 'classic',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Timeless rectangular visiting cards printed on elevated bright-white and warm ivory stock for superior ink density and board snap. Crafted for law firms, consultancies, and executive leadership.',
    images: [
      VISITING_CARD_IMAGES.classic,
      classicCardGalleryImg,
      VISITING_CARD_IMAGES.standard,
    ],
    startingPrice: 230,
    pricePerUnit: 2.3,
    quantityTiers: [
      { id: 'cls-100', quantity: 100, totalPrice: 230, pricePerUnit: 2.3 },
      { id: 'cls-200', quantity: 200, totalPrice: 390, pricePerUnit: 1.95, isRecommended: true },
      { id: 'cls-300', quantity: 300, totalPrice: 560, pricePerUnit: 1.87 },
      { id: 'cls-400', quantity: 400, totalPrice: 700, pricePerUnit: 1.75 },
      { id: 'cls-500', quantity: 500, totalPrice: 790, pricePerUnit: 1.58 },
      { id: 'cls-1000', quantity: 1000, totalPrice: 1520, pricePerUnit: 1.52 },
      { id: 'cls-1500', quantity: 1500, totalPrice: 2280, pricePerUnit: 1.52 },
      { id: 'cls-2000', quantity: 2000, totalPrice: 2940, pricePerUnit: 1.47 },
    ],
    discountPercent: 0,
    rating: 4.4,
    reviewsCount: 257,
    isNew: false,
    availableSizes: [
      { id: 'cls-89x51', label: '89 × 51 mm (Classic Cut)', description: 'Balanced executive proportions', extraPer100: 0 },
      { id: 'cls-90x54', label: '90 × 54 mm (Wide Classic)', description: 'Extra room for bilingual layouts', extraPer100: 25 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS,
    productionTime: '24–48 Hours',
    reviews: [
      {
        id: 'rev-cls-1',
        author: 'Arjun Malhotra',
        company: 'Malhotra & Associates',
        rating: 5,
        date: '2026-11-12',
        comment: 'The Classic cards feel substantial in hand with crisp typography. Zero ink smudging even on deep navy backgrounds.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Classic Visiting Cards | Starting ₹230 | teescode.store',
      metaDescription: 'Print Classic Visiting Cards from ₹230 for 100 cards (₹2.30/unit) with bulk tiers up to 2,000 cards.',
      canonicalUrl: 'https://teescode.store/visiting-cards/classic-visiting-cards',
    },
  },

  // 4. ROUNDED CORNER VISITING CARDS
  {
    id: 'vc-shape-rounded',
    slug: 'rounded-corner-visiting-cards',
    name: 'Rounded Corner Visiting Cards',
    shapeType: 'rounded',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Precision die-cut curved corners give your visiting card a sleek, modern silhouette that resists dog-earing in wallets and stands out instantly in any stack.',
    images: [
      VISITING_CARD_IMAGES.rounded,
      roundedCardGalleryImg,
      VISITING_CARD_IMAGES.standard,
    ],
    startingPrice: 250,
    pricePerUnit: 2.5,
    quantityTiers: [
      { id: 'rnd-100', quantity: 100, totalPrice: 250, pricePerUnit: 2.5 },
      { id: 'rnd-200', quantity: 200, totalPrice: 450, pricePerUnit: 2.25, isRecommended: true },
      { id: 'rnd-300', quantity: 300, totalPrice: 620, pricePerUnit: 2.07 },
      { id: 'rnd-400', quantity: 400, totalPrice: 770, pricePerUnit: 1.93 },
      { id: 'rnd-500', quantity: 500, totalPrice: 880, pricePerUnit: 1.76 },
      { id: 'rnd-1000', quantity: 1000, totalPrice: 1600, pricePerUnit: 1.6 },
      { id: 'rnd-1500', quantity: 1500, totalPrice: 2350, pricePerUnit: 1.57 },
      { id: 'rnd-2000', quantity: 2000, totalPrice: 2840, pricePerUnit: 1.42 },
    ],
    discountPercent: 0,
    rating: 4.3,
    reviewsCount: 573,
    isNew: false,
    availableSizes: [
      { id: 'rnd-89x51-4', label: '89 × 51 mm (4mm Radius)', description: 'Subtle refined rounded edge', extraPer100: 0 },
      { id: 'rnd-89x51-6', label: '89 × 51 mm (6mm Radius)', description: 'Bold modern curved corner', extraPer100: 30 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS,
    productionTime: '2–3 Business Days',
    reviews: [
      {
        id: 'rev-rnd-1',
        author: 'Neha Kapoor',
        company: 'Bloom Digital Labs',
        rating: 5,
        date: '2026-11-21',
        comment: 'The rounded corners never bend in pockets and immediately draw compliments at networking events.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Rounded Corner Visiting Cards | Starting ₹250 | teescode.store',
      metaDescription: 'Custom Rounded Corner Visiting Cards starting at ₹250 for 100 cards (₹2.50/unit) with instant dynamic quantity pricing.',
      canonicalUrl: 'https://teescode.store/visiting-cards/rounded-corner-visiting-cards',
    },
  },

  // 5. SQUARE VISITING CARDS
  {
    id: 'vc-shape-square',
    slug: 'square-visiting-cards',
    name: 'Square Visiting Cards',
    shapeType: 'square',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Bold symmetrical square cards designed for studios, boutiques, architects, and creative brands. A compact geometric footprint that commands immediate attention.',
    images: [
      VISITING_CARD_IMAGES.square,
      squareCardGalleryImg,
      VISITING_CARD_IMAGES.classic,
    ],
    startingPrice: 250,
    pricePerUnit: 2.5,
    quantityTiers: [
      { id: 'sq-100', quantity: 100, totalPrice: 250, pricePerUnit: 2.5 },
      { id: 'sq-200', quantity: 200, totalPrice: 440, pricePerUnit: 2.2, isRecommended: true },
      { id: 'sq-300', quantity: 300, totalPrice: 630, pricePerUnit: 2.1 },
      { id: 'sq-400', quantity: 400, totalPrice: 800, pricePerUnit: 2.0 },
      { id: 'sq-500', quantity: 500, totalPrice: 900, pricePerUnit: 1.8 },
      { id: 'sq-1000', quantity: 1000, totalPrice: 1700, pricePerUnit: 1.7 },
      { id: 'sq-1500', quantity: 1500, totalPrice: 2400, pricePerUnit: 1.6 },
      { id: 'sq-2000', quantity: 2000, totalPrice: 3000, pricePerUnit: 1.5 },
    ],
    discountPercent: 0,
    rating: 4.3,
    reviewsCount: 77,
    isNew: false,
    availableSizes: [
      { id: 'sq-65x65', label: '65 × 65 mm (Compact Square)', description: 'Minimalist modern square', extraPer100: 0 },
      { id: 'sq-75x75', label: '75 × 75 mm (Statement Square)', description: 'Generous display canvas', extraPer100: 40 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS,
    productionTime: '2–3 Business Days',
    reviews: [
      {
        id: 'rev-sq-1',
        author: 'Kabir Sethi',
        company: 'Studio Nord Interiors',
        rating: 5,
        date: '2026-10-29',
        comment: '65×65 mm square cards look like a miniature art print. Packaging was super neat.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Square Visiting Cards | Starting ₹250 | teescode.store',
      metaDescription: 'Order custom Square Visiting Cards starting at ₹250 for 100 cards (₹2.50/unit). Choose 100 to 2,000 cards with exact volume rates.',
      canonicalUrl: 'https://teescode.store/visiting-cards/square-visiting-cards',
    },
  },

  // 6. LEAF VISITING CARDS
  {
    id: 'vc-shape-leaf',
    slug: 'leaf-visiting-cards',
    name: 'Leaf Visiting Cards',
    shapeType: 'leaf',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Distinctive asymmetric die-cut featuring two diagonal curved corners and two crisp 90-degree corners. A memorable organic profile tailored for wellness, hospitality, and design-led brands.',
    images: [
      VISITING_CARD_IMAGES.leaf,
      leafCardGalleryImg,
      VISITING_CARD_IMAGES.rounded,
    ],
    startingPrice: 270,
    pricePerUnit: 2.7,
    quantityTiers: [
      { id: 'leaf-100', quantity: 100, totalPrice: 270, pricePerUnit: 2.7 },
      { id: 'leaf-200', quantity: 200, totalPrice: 480, pricePerUnit: 2.4 },
      { id: 'leaf-300', quantity: 300, totalPrice: 690, pricePerUnit: 2.3 },
      { id: 'leaf-400', quantity: 400, totalPrice: 880, pricePerUnit: 2.2 },
      { id: 'leaf-500', quantity: 500, totalPrice: 1000, pricePerUnit: 2.0, isRecommended: true },
      { id: 'leaf-600', quantity: 600, totalPrice: 1200, pricePerUnit: 2.0 },
      { id: 'leaf-700', quantity: 700, totalPrice: 1400, pricePerUnit: 2.0 },
      { id: 'leaf-800', quantity: 800, totalPrice: 1600, pricePerUnit: 2.0 },
      { id: 'leaf-900', quantity: 900, totalPrice: 1800, pricePerUnit: 2.0 },
      { id: 'leaf-1000', quantity: 1000, totalPrice: 1900, pricePerUnit: 1.9 },
      { id: 'leaf-1500', quantity: 1500, totalPrice: 2700, pricePerUnit: 1.8 },
      { id: 'leaf-2000', quantity: 2000, totalPrice: 3400, pricePerUnit: 1.7 },
    ],
    discountPercent: 0,
    rating: 4.6,
    reviewsCount: 57,
    isNew: false,
    availableSizes: [
      { id: 'leaf-89x51', label: '89 × 51 mm (Standard Leaf Cut)', description: 'Two diagonal 12mm leaf curves', extraPer100: 0 },
      { id: 'leaf-85x55', label: '85 × 55 mm (Wide Leaf Cut)', description: 'Broader botanical curve profile', extraPer100: 30 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS,
    productionTime: '2–3 Business Days',
    reviews: [
      {
        id: 'rev-leaf-1',
        author: 'Ananya Verma',
        company: 'Verdant Botanicals',
        rating: 5,
        date: '2026-11-15',
        comment: 'Every single client pauses to admire the leaf-cut edge. Print sharpness on the teal side was spotless.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Leaf Visiting Cards | Starting ₹270 | teescode.store',
      metaDescription: 'Shop Leaf Visiting Cards starting at ₹270 for 100 cards (₹2.70/unit). Two opposite rounded corners for a signature look.',
      canonicalUrl: 'https://teescode.store/visiting-cards/leaf-visiting-cards',
    },
  },

  // 7. OVAL VISITING CARDS
  {
    id: 'vc-shape-oval',
    slug: 'oval-visiting-cards',
    name: 'Oval Visiting Cards',
    shapeType: 'oval',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Smoothly contoured oval die-cut visiting cards that break free from rectangular convention. Popular with artisanal cafes, fashion labels, photographers, and lifestyle founders.',
    images: [
      VISITING_CARD_IMAGES.oval,
      ovalCardGalleryImg,
      VISITING_CARD_IMAGES.circle,
    ],
    startingPrice: 270,
    pricePerUnit: 2.7,
    quantityTiers: [
      { id: 'oval-100', quantity: 100, totalPrice: 270, pricePerUnit: 2.7 },
      { id: 'oval-200', quantity: 200, totalPrice: 480, pricePerUnit: 2.4 },
      { id: 'oval-300', quantity: 300, totalPrice: 690, pricePerUnit: 2.3 },
      { id: 'oval-400', quantity: 400, totalPrice: 880, pricePerUnit: 2.2 },
      { id: 'oval-500', quantity: 500, totalPrice: 1000, pricePerUnit: 2.0 },
      { id: 'oval-600', quantity: 600, totalPrice: 1200, pricePerUnit: 2.0 },
      { id: 'oval-700', quantity: 700, totalPrice: 1400, pricePerUnit: 2.0, isRecommended: true },
      { id: 'oval-800', quantity: 800, totalPrice: 1600, pricePerUnit: 2.0 },
      { id: 'oval-900', quantity: 900, totalPrice: 1800, pricePerUnit: 2.0 },
      { id: 'oval-1000', quantity: 1000, totalPrice: 1900, pricePerUnit: 1.9 },
      { id: 'oval-1500', quantity: 1500, totalPrice: 2700, pricePerUnit: 1.8 },
      { id: 'oval-2000', quantity: 2000, totalPrice: 3400, pricePerUnit: 1.7 },
    ],
    discountPercent: 0,
    rating: 4.7,
    reviewsCount: 19,
    isNew: false,
    availableSizes: [
      { id: 'oval-89x54', label: '89 × 54 mm (Classic Oval)', description: 'Pocket-sized horizontal ellipse', extraPer100: 0 },
      { id: 'oval-95x60', label: '95 × 60 mm (Grand Oval)', description: 'Generous showcase oval cut', extraPer100: 45 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS,
    productionTime: '3 Business Days',
    reviews: [
      {
        id: 'rev-oval-1',
        author: 'Sanya Bhatia',
        company: 'Terra & Clay Studio',
        rating: 5,
        date: '2026-11-08',
        comment: 'Super clean die cutting with zero rough edges. Works brilliantly as both a visiting card and product packaging insert.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Oval Visiting Cards | Starting ₹270 | teescode.store',
      metaDescription: 'Order Oval Visiting Cards starting at ₹270 for 100 cards (₹2.70/unit). Smooth elliptical die-cut on thick 300–400 GSM board.',
      canonicalUrl: 'https://teescode.store/visiting-cards/oval-visiting-cards',
    },
  },

  // 8. CIRCLE VISITING CARDS
  {
    id: 'vc-shape-circle',
    slug: 'circle-visiting-cards',
    name: 'Circle Visiting Cards',
    shapeType: 'circle',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description:
      'Playful yet sophisticated circular visiting cards cut with millimeter precision. Ideal for monogram emblems, circular logos, coffee roasters, and creative agencies.',
    images: [
      VISITING_CARD_IMAGES.circle,
      circleCardGalleryImg,
      VISITING_CARD_IMAGES.oval,
    ],
    startingPrice: 270,
    pricePerUnit: 2.7,
    quantityTiers: [
      { id: 'cir-100', quantity: 100, totalPrice: 270, pricePerUnit: 2.7 },
      { id: 'cir-200', quantity: 200, totalPrice: 480, pricePerUnit: 2.4 },
      { id: 'cir-300', quantity: 300, totalPrice: 690, pricePerUnit: 2.3 },
      { id: 'cir-400', quantity: 400, totalPrice: 880, pricePerUnit: 2.2 },
      { id: 'cir-500', quantity: 500, totalPrice: 1000, pricePerUnit: 2.0, isRecommended: true },
      { id: 'cir-600', quantity: 600, totalPrice: 1200, pricePerUnit: 2.0 },
      { id: 'cir-700', quantity: 700, totalPrice: 1400, pricePerUnit: 2.0 },
      { id: 'cir-800', quantity: 800, totalPrice: 1600, pricePerUnit: 2.0 },
      { id: 'cir-900', quantity: 900, totalPrice: 1800, pricePerUnit: 2.0 },
      { id: 'cir-1000', quantity: 1000, totalPrice: 1900, pricePerUnit: 1.9 },
      { id: 'cir-1500', quantity: 1500, totalPrice: 2700, pricePerUnit: 1.8 },
      { id: 'cir-2000', quantity: 2000, totalPrice: 3400, pricePerUnit: 1.7 },
    ],
    discountPercent: 0,
    rating: 4.1,
    reviewsCount: 21,
    isNew: false,
    availableSizes: [
      { id: 'cir-65', label: '65 mm Diameter', description: 'Compact round badge size', extraPer100: 0 },
      { id: 'cir-75', label: '75 mm Diameter', description: 'Coaster-inspired statement circle', extraPer100: 40 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS,
    productionTime: '3 Business Days',
    reviews: [
      {
        id: 'rev-cir-1',
        author: 'Devansh Joshi',
        company: 'Orbit Roasters',
        rating: 4,
        date: '2026-10-22',
        comment: 'Our circular brand crest fits like a glove on the 65mm circle card. Fast turnaround and sturdy box packaging.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Circle Visiting Cards | Starting ₹270 | teescode.store',
      metaDescription: 'Print Circle Visiting Cards starting at ₹270 for 100 cards (₹2.70/unit). Crisp round die-cut cards with exact quantity pricing.',
      canonicalUrl: 'https://teescode.store/visiting-cards/circle-visiting-cards',
    },
  },

  // 9. CUSTOM SHAPE VISITING CARDS (Price: Depends on design)
  {
    id: 'vc-shape-custom',
    slug: 'custom-shape-visiting-cards',
    name: 'Custom Shape Visiting Cards',
    shapeType: 'custom',
    enabled: true,
    pricingMode: 'custom_quote',
    description:
      'Bespoke contour laser & flatbed die-cut visiting cards crafted to match your exact logo outline, hexagon, arch, shield, ticket stub, or custom brand silhouette. Final pricing depends on die-line complexity and design specifications, approved directly by our print studio.',
    images: [
      VISITING_CARD_IMAGES.custom,
      VISITING_CARD_IMAGES.leaf,
      VISITING_CARD_IMAGES.oval,
    ],
    startingPrice: 0,
    pricePerUnit: 0,
    quantityTiers: [],
    discountPercent: 0,
    rating: 4.8,
    reviewsCount: 14,
    isNew: true,
    availableSizes: [
      { id: 'cst-max-90x55', label: 'Custom Contour (Up to 90 × 55 mm)', description: 'Hexagon, arch, shield, or logo die-line', extraPer100: 0 },
      { id: 'cst-max-100x70', label: 'Oversized Custom Cut (Up to 100 × 70 mm)', description: 'Large bespoke silhouette cut', extraPer100: 0 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES,
    gsmOptions: DEFAULT_GSM_OPTIONS,
    finishes: DEFAULT_FINISHES,
    printingSides: DEFAULT_PRINTING_SIDES,
    quantityDiscounts: [],
    productionTime: '4–5 Business Days',
    reviews: [
      {
        id: 'rev-cst-1',
        author: 'Vikramaditya Rao',
        company: 'Apex Auto Detailing',
        rating: 5,
        date: '2026-11-28',
        comment: 'teescode.store cut our cards in our exact shield crest shape. The pre-press engineer shared the die-line proof and final quote within 3 hours.',
        verified: true,
      },
    ],
    seo: {
      metaTitle: 'Custom Shape Visiting Cards (NEW) | Custom Quotation | teescode.store',
      metaDescription: 'Bespoke Custom Shape Die-Cut Visiting Cards — Price depends on design. Upload reference & print-ready artwork or request a custom quotation via WhatsApp.',
      canonicalUrl: 'https://teescode.store/visiting-cards/custom-shape-visiting-cards',
    },
  },
];

export const INITIAL_CUSTOMER_DESIGNS: CustomerDesignUpload[] = [
  {
    id: 'DSN-4091',
    orderId: 'BND-ORD-991204',
    customerName: 'Rajesh Nair',
    customerEmail: 'procurement@hdfcsec.com',
    productId: 'vc-shape-standard',
    productName: 'Standard Visiting Cards',
    fileName: 'HDFC_Exec_VisitingCard_CMYK_v3.pdf',
    fileType: 'application/pdf',
    fileSize: '2.4 MB',
    requestCustomDesign: false,
    configurationSummary: '89 × 51 mm · 350 GSM · Velvet Soft-Touch · Matte Lamination · Double-Sided',
    quantity: 500,
    status: 'approved',
    uploadedAt: '2026-11-29 14:22',
  },
  {
    id: 'DSN-4092',
    orderId: 'ORD-7025',
    customerName: 'Ananya Verma',
    customerEmail: 'ananya@verdantbotanicals.in',
    productId: 'vc-shape-leaf',
    productName: 'Leaf Visiting Cards',
    fileName: 'Verdant_Leaf_Card_FrontBack.png',
    fileType: 'image/png',
    fileSize: '1.8 MB',
    fileDataUrl: VISITING_CARD_IMAGES.leaf,
    requestCustomDesign: false,
    configurationSummary: '89 × 51 mm · 350 GSM · Textured Linen Cotton · Matte Lamination · Double-Sided',
    quantity: 500,
    status: 'pending_review',
    uploadedAt: '2026-12-03 11:05',
  },
];

export const INITIAL_CUSTOM_QUOTES: CustomShapeQuoteRequest[] = [
  {
    id: 'CSQ-8101',
    productId: 'vc-shape-custom',
    productName: 'Custom Shape Visiting Cards',
    customerName: 'Vikramaditya Rao',
    customerEmail: 'vikram@apexdetailing.in',
    customerPhone: '9820011223',
    companyName: 'Apex Auto Detailing',
    selectedShape: 'Shield / Crest Cut',
    estimatedQuantity: 500,
    paperAndFinish: '400 GSM Extra Rigid · Velvet Soft-Touch · Matte + Spot UV Highlight',
    referenceFileName: 'Apex_Shield_Sketch.png',
    referenceFileType: 'image/png',
    referenceFileSize: '1.1 MB',
    referenceFileUrl: VISITING_CARD_IMAGES.custom,
    artworkFileName: 'Apex_Shield_DieLine_CMYK.pdf',
    artworkFileType: 'application/pdf',
    artworkFileSize: '3.2 MB',
    notes: 'Obsidian matte card with raised glossy logo on shield contour.',
    approvedPrice: 3600,
    adminNote: 'Includes custom steel die mold & Spot UV setup.',
    status: 'quoted',
    createdAt: '2026-12-05 16:40',
  },
];

/**
 * Exact fixed-table pricing resolver for Visiting Cards.
 * Uses the EXACT fixed totalPrice & pricePerUnit supplied in card.quantityTiers.
 * Optional upgrades (size/paper/GSM/finish/printing side) only add extra when non-zero;
 * on default base selections, the returned totalPrice & unitPrice match the table verbatim.
 */
export function resolveExactTierPricing(params: {
  card: VisitingCardProduct;
  tier: VisitingCardQuantityTier;
  size?: VisitingCardOption;
  paper?: VisitingCardOption;
  gsm?: VisitingCardOption;
  finish?: VisitingCardOption;
  side?: VisitingCardOption;
}) {
  const { card, tier, size, paper, gsm, finish, side } = params;
  const packsOf100 = tier.quantity / 100;

  const optionsExtraPer100 =
    (size?.extraPer100 || 0) +
    (paper?.extraPer100 || 0) +
    (gsm?.extraPer100 || 0) +
    (finish?.extraPer100 || 0) +
    (side?.extraPer100 || 0);

  const optionsExtraTotal = Math.round(optionsExtraPer100 * packsOf100);
  const adminDiscountPct = card.discountPercent || 0;

  // Exact table price when no extra upgrades or admin discounts are applied
  const rawTotal = tier.totalPrice + optionsExtraTotal;
  const discountAmount = adminDiscountPct > 0 ? Math.round((rawTotal * adminDiscountPct) / 100) : 0;
  const finalTotal = Math.max(1, rawTotal - discountAmount);

  // Preserve the exact provided per-unit display figure when no upgrades/discounts alter the table row
  const unitPrice =
    optionsExtraTotal === 0 && discountAmount === 0
      ? tier.pricePerUnit
      : Number((finalTotal / tier.quantity).toFixed(2));

  return {
    tierQuantity: tier.quantity,
    tierBaseTotal: tier.totalPrice,
    tierBasePerUnit: tier.pricePerUnit,
    optionsExtraPer100,
    optionsExtraTotal,
    adminDiscountPct,
    discountAmount,
    finalTotal,
    unitPrice,
  };
}
