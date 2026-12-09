import {
  LetterheadConfig,
  LetterheadDeliveryConfig,
  LetterheadQuantityTier,
  Product,
} from './types';

export const LETTERHEAD_IMAGE_URL =
  'https://res.cloudinary.com/dtzyjynai/image/upload/v1796575721/LETTERHEAD_ywnnuc.webp';

export const LETTERHEAD_EXACT_TIERS: LetterheadQuantityTier[] = [
  { id: 'lh-qty-10', quantity: 10, totalPrice: 230.0, pricePerUnit: 23.0 },
  { id: 'lh-qty-25', quantity: 25, totalPrice: 420.0, pricePerUnit: 16.8 },
  { id: 'lh-qty-50', quantity: 50, totalPrice: 570.0, pricePerUnit: 11.4, isRecommended: true },
  { id: 'lh-qty-100', quantity: 100, totalPrice: 700.0, pricePerUnit: 7.0 },
  { id: 'lh-qty-250', quantity: 250, totalPrice: 1700.0, pricePerUnit: 6.8 },
  { id: 'lh-qty-500', quantity: 500, totalPrice: 3370.0, pricePerUnit: 6.74 },
  { id: 'lh-qty-1000', quantity: 1000, totalPrice: 5500.0, pricePerUnit: 5.5 },
  { id: 'lh-qty-2000', quantity: 2000, totalPrice: 11000.0, pricePerUnit: 5.5 },
  { id: 'lh-qty-3000', quantity: 3000, totalPrice: 16500.0, pricePerUnit: 5.5 },
  { id: 'lh-qty-4000', quantity: 4000, totalPrice: 22000.0, pricePerUnit: 5.5 },
  { id: 'lh-qty-5000', quantity: 5000, totalPrice: 27500.0, pricePerUnit: 5.5 },
];

export const INITIAL_LETTERHEAD_CONFIG: LetterheadConfig = {
  id: 'bp-letterhead-03',
  slug: 'letter-head',
  name: 'Letter Head',
  tagline: 'Add a professional touch to every letter, invoice or quote.',
  category: 'Stationery, Letterheads & Notebooks',
  enabled: true,
  images: [LETTERHEAD_IMAGE_URL],
  description:
    'Make every official letter, business proposal, invoice, or client quotation unmistakable with custom full-colour Letter Heads. Printed at crisp high resolution on durable acid-free stationery stock (21.3 × 30 cm), engineered for effortless laser and inkjet printer feeding without ink bleed or curling.',
  specifications: {
    size: '21.3 × 30 cm',
    printing: 'Full Colour Printing',
    paperQuality: 'Acid-free paper for durability.',
    deliverySummary: 'Same Day Delivery available on select pin codes in Mumbai.',
  },
  paperOptions: [
    {
      id: 'paper-120-matte',
      name: '120 GSM Smooth Finish Matte Paper',
      description: 'Crisp smooth matte surface with rich full-colour print vibrancy',
      enabled: true,
    },
    {
      id: 'paper-100-bond',
      name: '100 GSM Excel Bond Paper',
      description: 'Classic executive bond stock ideal for everyday correspondence and office printers',
      enabled: true,
    },
  ],
  quantityTiers: LETTERHEAD_EXACT_TIERS.map((t) => ({ ...t })),
  delivery: {
    sameDayEnabled: true,
    eligiblePinCodes: [],
    cutoffHour: 12,
    cutoffMinute: 0,
    codEnabled: true,
    standardDeliveryEstimate: '3–5 Working Days',
  },
  rating: 4.8,
  reviewsCount: 142,
  seo: {
    metaTitle: 'Letter Head Printing Online | Full Colour 120 GSM Matte & 100 GSM Bond | teescode.store',
    metaDescription:
      'Add a professional touch to every letter, invoice or quote. Custom 21.3 × 30 cm Full Colour Letter Head printing on acid-free paper starting at ₹230 for 10 sheets (MRP inclusive of all taxes).',
    canonicalUrl: 'https://teescode.store/#/stationery/letter-head',
  },
};

/**
 * Returns the exact fixed quantity tiers for the selected paper type.
 * Never calculates total prices via a generic per-unit formula.
 */
export function getLetterheadTiersForPaper(
  config: LetterheadConfig,
  paperOptionId: string
): LetterheadQuantityTier[] {
  const paper = config.paperOptions.find((p) => p.id === paperOptionId);
  if (paper?.customQuantityTiers && paper.customQuantityTiers.length > 0) {
    return paper.customQuantityTiers;
  }
  return config.quantityTiers;
}

export function formatCutoffTime(hour: number, minute: number): string {
  const clampedH = Math.max(0, Math.min(23, Math.floor(hour)));
  const clampedM = Math.max(0, Math.min(59, Math.floor(minute)));
  if (clampedH === 12 && clampedM === 0) return '12:00 noon';
  const suffix = clampedH >= 12 ? 'PM' : 'AM';
  const h12 = clampedH % 12 === 0 ? 12 : clampedH % 12;
  const mm = String(clampedM).padStart(2, '0');
  return `${h12}:${mm} ${suffix}`;
}

export interface PinCodeCheckResult {
  pinCode: string;
  valid: boolean;
  sameDayEligible: boolean;
  beforeCutoff: boolean;
  recommendedSpeed: 'Same Day Delivery' | 'Next Working Day Delivery' | 'Standard Delivery';
  headline: string;
  details: string;
  codNote: string;
}

export function evaluatePinCodeDelivery(
  rawPin: string,
  delivery: LetterheadDeliveryConfig,
  now: Date = new Date()
): PinCodeCheckResult {
  const pinCode = rawPin.replace(/\D/g, '').slice(0, 6);
  if (pinCode.length !== 6) {
    return {
      pinCode,
      valid: false,
      sameDayEligible: false,
      beforeCutoff: false,
      recommendedSpeed: 'Standard Delivery',
      headline: 'Enter a valid 6-digit PIN code',
      details: 'Please enter a 6-digit Indian postal PIN code to check delivery speed eligibility.',
      codNote: delivery.codEnabled
        ? 'Cash on Delivery available only for Standard delivery speed.'
        : 'Cash on Delivery is currently disabled.',
    };
  }

  const normalizedPins = delivery.eligiblePinCodes.map((p) => p.trim());
  const isPinConfiguredEligible = delivery.sameDayEnabled && normalizedPins.includes(pinCode);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const cutoffMinutes = delivery.cutoffHour * 60 + delivery.cutoffMinute;
  const beforeCutoff = currentMinutes < cutoffMinutes;
  const cutoffLabel = formatCutoffTime(delivery.cutoffHour, delivery.cutoffMinute);

  if (isPinConfiguredEligible && beforeCutoff) {
    return {
      pinCode,
      valid: true,
      sameDayEligible: true,
      beforeCutoff: true,
      recommendedSpeed: 'Same Day Delivery',
      headline: `Same Day Delivery Available for ${pinCode}`,
      details: `Order before ${cutoffLabel} today for same-day delivery to PIN ${pinCode}.`,
      codNote: delivery.codEnabled
        ? 'Cash on Delivery is available only for Standard delivery speed (not Same Day Delivery).'
        : 'Prepaid payment required (Cash on Delivery is currently disabled).',
    };
  }

  if (isPinConfiguredEligible && !beforeCutoff) {
    return {
      pinCode,
      valid: true,
      sameDayEligible: false,
      beforeCutoff: false,
      recommendedSpeed: 'Next Working Day Delivery',
      headline: `Next Working Day Delivery for ${pinCode}`,
      details: `Orders placed after ${cutoffLabel} for eligible PIN ${pinCode} will be delivered on the next working day.`,
      codNote: delivery.codEnabled
        ? 'Cash on Delivery is available only for Standard delivery speed.'
        : 'Prepaid payment required (Cash on Delivery is currently disabled).',
    };
  }

  return {
    pinCode,
    valid: true,
    sameDayEligible: false,
    beforeCutoff,
    recommendedSpeed: 'Standard Delivery',
    headline: `Standard Delivery Available for ${pinCode} (${delivery.standardDeliveryEstimate})`,
    details:
      normalizedPins.length === 0
        ? `Same-day delivery is not currently configured for PIN ${pinCode}. Standard nationwide insured delivery applies.`
        : `PIN ${pinCode} is outside the configured Same Day Delivery service area. Standard delivery applies.`,
    codNote: delivery.codEnabled
      ? 'Cash on Delivery is available for Standard delivery speed.'
      : 'Cash on Delivery is currently disabled.',
  };
}

/**
 * Converts LetterheadConfig into a standard Product for seamless catalog listing, search, and wishlist support.
 */
export function letterheadConfigToProduct(config: LetterheadConfig): Product {
  const firstTier = config.quantityTiers[0];
  const startPrice = firstTier?.totalPrice ?? 230;
  return {
    id: config.id,
    name: config.name,
    category: config.category,
    subCategory: 'letterheads-envelopes',
    description: `${config.tagline} ${config.description}`,
    images: config.images.length > 0 ? config.images : [LETTERHEAD_IMAGE_URL],
    mrp: startPrice,
    price: startPrice,
    rating: config.rating,
    reviewsCount: config.reviewsCount,
    colors: config.paperOptions
      .filter((p) => p.enabled)
      .map((p, idx) => ({
        name: p.name,
        hex: idx === 0 ? '#FFFFFF' : '#FAF8F5',
      })),
    inStock: config.enabled,
    bulkPricing: config.quantityTiers.map((t) => ({
      minQty: t.quantity,
      pricePerUnit: t.pricePerUnit,
    })),
    features: [
      `Size: ${config.specifications.size}`,
      `Printing: ${config.specifications.printing}`,
      ...config.paperOptions.filter((p) => p.enabled).map((p) => p.name),
      config.specifications.paperQuality,
      config.specifications.deliverySummary,
    ],
    material: config.paperOptions
      .filter((p) => p.enabled)
      .map((p) => p.name)
      .join(' / '),
    dimensions: config.specifications.size,
    printingMethod: config.specifications.printing,
    productionTime: 'Same Day (Eligible PINs) / Standard 3–5 Days',
    minOrder: firstTier?.quantity ?? 10,
    availabilityStatus: 'in_stock',
    isBestSeller: true,
    isFeatured: true,
    seo: config.seo,
  };
}
