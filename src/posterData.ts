import {
  MarketingPosterConfig,
  Product,
} from './types';

export const MARKETING_POSTER_IMAGE_URL =
  'https://res.cloudinary.com/dtzyjynai/image/upload/v1796747351/111_afpewu.webp';

export const INITIAL_MARKETING_POSTER_CONFIG: MarketingPosterConfig = {
  id: 'mkt-custom-posters-01',
  slug: 'custom-marketing-posters',
  name: 'Custom Marketing Posters',
  tagline: 'Easy to create. Hard to miss.',
  description:
    'Create eye-catching promotional posters for businesses, retail stores, restaurants, events, exhibitions and advertising campaigns. Choose your preferred poster size and paper finish to create professional-quality marketing materials.',
  category: 'Signs, Posters & Marketing Materials',
  enabled: true,
  images: [MARKETING_POSTER_IMAGE_URL],
  basePrice: 300,
  sizes: [
    { id: 'a2', name: 'A2', dimensions: '16.5 × 23.4 inches', priceAdjustment: 0, isDefault: true },
    { id: 'a1', name: 'A1', dimensions: '23.4 × 33.1 inches', priceAdjustment: 90 },
    { id: 'size-28-6', name: '28.6 × 43.9 cm', dimensions: '28.6 × 43.9 cm', priceAdjustment: -140 },
    { id: 'size-40-64', name: '40.64 × 50.8 cm', dimensions: '40.64 × 50.8 cm', priceAdjustment: -20 },
    { id: 'size-55-88', name: '55.88 × 71.12 cm', dimensions: '55.88 × 71.12 cm', priceAdjustment: 20 },
    { id: 'size-60-96-landscape', name: '60.96 × 45.72 cm', dimensions: '60.96 × 45.72 cm', priceAdjustment: 50 },
    { id: 'size-60-96-portrait', name: '60.96 × 91.44 cm', dimensions: '60.96 × 91.44 cm', priceAdjustment: 150 },
    { id: 'size-71-12', name: '71.12 × 101.6 cm', dimensions: '71.12 × 101.6 cm', priceAdjustment: 180 },
  ],
  paperOptions: [
    { id: 'premium-glossy', name: 'Premium Glossy', available: true, priceAdjustment: 0 },
    { id: 'matte', name: 'Matte', available: true, priceAdjustment: 0 },
    { id: 'glossy', name: 'Glossy', available: false, priceAdjustment: 0 },
    { id: 'glossy-card-stock', name: 'Glossy Card Stock', available: false, priceAdjustment: 0 },
    { id: 'magnetic-stock', name: 'Magnetic Stock', available: false, priceAdjustment: 0 },
    { id: 'foamboard', name: 'Foamboard', available: false, priceAdjustment: 0, isNew: true },
  ],
  quantityTiers: [],
  delivery: {
    sameDayEnabled: true,
    sameDayCities: [
      { name: 'Mumbai', pinCodes: [] },
      { name: 'Bengaluru', pinCodes: [] },
      { name: 'Hyderabad', pinCodes: [] },
      { name: 'Kolkata', pinCodes: [] },
    ],
    cutoffHour: 12,
    cutoffMinute: 0,
    fastestEligiblePinCodes: ['110001'],
    fastestCharge: 85,
    fastestDeliveryDays: 4,
    standardCharge: 0,
    standardDeliveryDays: 9,
    codEnabled: true,
  },
};

export const marketingPosterConfigToProduct = (
  config: MarketingPosterConfig
): Product => ({
  id: config.id,
  name: config.name,
  category: config.category,
  subCategory: 'posters',
  description: config.description,
  images: config.images,
  mrp: config.basePrice,
  price: config.basePrice,
  rating: 0,
  reviewsCount: 0,
  colors: [{ name: 'Standard', hex: '#FFFFFF' }],
  inStock: config.enabled,
  bulkPricing: config.quantityTiers.map((tier) => ({
    minQty: tier.minQuantity,
    pricePerUnit: tier.pricePerUnit,
  })),
  features: [
    'Available in eight poster sizes',
    'Premium Glossy and Matte paper options',
    'Upload print-ready PDF, JPG or PNG artwork',
    'Fastest and standard delivery options',
  ],
  material: 'Premium poster paper stock',
  printingMethod: 'Full-colour marketing poster printing',
  productionTime: 'Delivery estimate shown after PIN code check',
  minOrder: 1,
  availabilityStatus: config.enabled ? 'in_stock' : 'coming_soon',
  isFeatured: true,
});
