import { BillBookConfig, BillBookDeliveryConfig, BillBookSizeOption, Product } from './types';

export const BILL_BOOK_IMAGE_URL =
  'https://res.cloudinary.com/dtzyjynai/image/upload/v1796577963/TTT_hn1une.webp';

export const BILL_BOOK_DEFAULT_SIZES: BillBookSizeOption[] = [
  {
    id: 'size-3.8x7.8',
    label: '3.8" x 7.8"',
    addonPrice: 40,
    isDefault: false,
    enabled: true,
  },
  {
    id: 'size-4x5.5',
    label: '4" x 5.5"',
    addonPrice: 0,
    isDefault: true,
    enabled: true,
  },
  {
    id: 'size-5.5x8.5',
    label: '5.5" x 8.5"',
    addonPrice: 90,
    isDefault: false,
    enabled: true,
  },
  {
    id: 'size-8.5x11',
    label: '8.5" x 11"',
    addonPrice: 335,
    isDefault: false,
    enabled: true,
  },
];

export const INITIAL_BILL_BOOK_CONFIG: BillBookConfig = {
  id: 'st-billbook-01',
  slug: 'bill-book',
  name: 'Bill Book',
  category: 'Stationery, Letterheads & Notebooks',
  enabled: true,
  images: [BILL_BOOK_IMAGE_URL],
  basePrice: 160,
  magneticAddonPrice: 0,
  description:
    'Custom printed Bill Books on 90 GSM acid-free paper with 50 sheets per pad. Available in 4 convenient sizes with an optional magnetic backing for fridges or desks. Upload your own bill book design or customize with your logo and address — can also be used as Notepads.',
  highlights: [
    '50 sheets per pad',
    'Available in 4 sizes',
    '90 gsm acid-free paper',
    'Magnetic option for fridges or desks',
    'Upload your own bill book design or customize with your logo and address',
    'Can also be used as – Notepads.',
  ],
  disclaimerNotice:
    'We don’t provide carbon copy OR pink / yellow copies OR serial numbers',
  specifications: {
    sheetsPerPad: '50 sheets per pad',
    paperWeight: '90 gsm acid-free paper',
    paperQuality: 'Acid-free writing stock for crisp ink legibility & durability',
    magneticOption: 'Magnetic option for fridges or desks',
    usageNote: 'Can also be used as – Notepads.',
    deliverySummary: 'Next Day Delivery available on select pin codes in Mumbai',
  },
  sizes: BILL_BOOK_DEFAULT_SIZES,
  delivery: {
    nextDayEnabled: true,
    // Admin-configurable eligible Mumbai PIN codes (intentionally not hardcoded)
    eligiblePinCodes: [],
    cutoffHour: 12,
    cutoffMinute: 0,
    codEnabled: true,
    standardDeliveryEstimate: '3–5 Working Days across India',
  },
  rating: 4.8,
  reviewsCount: 186,
  seo: {
    metaTitle: 'Custom Bill Book & Notepads Printing Online (₹160) | teescode.store Stationery',
    metaDescription:
      'Print custom Bill Books & Notepads starting at ₹160.00 (MRP incl. all taxes). 50 sheets per pad, 90 gsm acid-free paper, 4 sizes, optional magnetic backing & Cash on Delivery.',
    canonicalUrl: 'https://teescode.store/#/stationery/bill-book',
    ogImage: BILL_BOOK_IMAGE_URL,
  },
};

export function formatBillBookCutoffTime(hour: number, minute: number): string {
  const h = Math.max(0, Math.min(23, Math.floor(hour)));
  const m = Math.max(0, Math.min(59, Math.floor(minute)));
  if (h === 12 && m === 0) return '12 noon';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 === 0 ? 12 : h % 12;
  const displayMin = m.toString().padStart(2, '0');
  return m === 0 ? `${displayHour}:00 ${suffix}` : `${displayHour}:${displayMin} ${suffix}`;
}

export interface BillBookPinCheckResult {
  valid: boolean;
  pinCode: string;
  eligibleForNextDay: boolean;
  beforeCutoff: boolean;
  deliverySpeed: 'Next Day Delivery' | 'Following Working Day Delivery' | 'Standard Delivery';
  headline: string;
  subtext: string;
}

export function evaluateBillBookPinDelivery(
  rawPin: string,
  delivery: BillBookDeliveryConfig,
  now: Date = new Date()
): BillBookPinCheckResult {
  const pinCode = rawPin.replace(/\D/g, '').slice(0, 6);
  if (pinCode.length !== 6) {
    return {
      valid: false,
      pinCode,
      eligibleForNextDay: false,
      beforeCutoff: false,
      deliverySpeed: 'Standard Delivery',
      headline: 'Enter a valid 6-digit PIN code',
      subtext: 'Check Next Day Delivery eligibility for select Mumbai pin codes.',
    };
  }

  const normalizedEligible = new Set(
    delivery.eligiblePinCodes.map((p) => p.replace(/\D/g, '').trim()).filter((p) => p.length === 6)
  );
  const cutoffLabel = formatBillBookCutoffTime(delivery.cutoffHour, delivery.cutoffMinute);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const cutoffMinutes = delivery.cutoffHour * 60 + delivery.cutoffMinute;
  const beforeCutoff = currentMinutes < cutoffMinutes;

  if (!delivery.nextDayEnabled) {
    return {
      valid: true,
      pinCode,
      eligibleForNextDay: false,
      beforeCutoff,
      deliverySpeed: 'Standard Delivery',
      headline: `Standard Delivery available for PIN ${pinCode}`,
      subtext: `${delivery.standardDeliveryEstimate}.${delivery.codEnabled ? ' Cash on Delivery available.' : ''}`,
    };
  }

  if (normalizedEligible.has(pinCode)) {
    if (beforeCutoff) {
      return {
        valid: true,
        pinCode,
        eligibleForNextDay: true,
        beforeCutoff: true,
        deliverySpeed: 'Next Day Delivery',
        headline: `Next Day Delivery eligible for PIN ${pinCode}`,
        subtext: `Order before ${cutoffLabel} for next day delivery.${delivery.codEnabled ? ' Cash on Delivery available.' : ''}`,
      };
    }
    return {
      valid: true,
      pinCode,
      eligibleForNextDay: true,
      beforeCutoff: false,
      deliverySpeed: 'Following Working Day Delivery',
      headline: `Eligible Mumbai PIN ${pinCode} — Following Working Day Delivery`,
      subtext: `It is past ${cutoffLabel}. Orders placed post ${cutoffLabel} under the next day delivery option will be delivered the following working day.`,
    };
  }

  return {
    valid: true,
    pinCode,
    eligibleForNextDay: false,
    beforeCutoff,
    deliverySpeed: 'Standard Delivery',
    headline: `Standard Delivery available for PIN ${pinCode}`,
    subtext:
      normalizedEligible.size === 0
        ? `Next Day Delivery applies only to select Mumbai pin codes configured by the store. Standard Delivery (${delivery.standardDeliveryEstimate}) is available.${delivery.codEnabled ? ' Cash on Delivery available.' : ''}`
        : `PIN ${pinCode} is outside eligible Next Day Delivery Mumbai service areas. Standard Delivery (${delivery.standardDeliveryEstimate}) is available.${delivery.codEnabled ? ' Cash on Delivery available.' : ''}`,
  };
}

export function billBookConfigToProduct(config: BillBookConfig): Product {
  const enabledSizes = config.sizes.filter((s) => s.enabled);
  const minPrice =
    enabledSizes.length > 0
      ? Math.min(...enabledSizes.map((s) => config.basePrice + s.addonPrice))
      : config.basePrice;

  return {
    id: config.id,
    name: config.name,
    category: config.category,
    subCategory: 'bill-book',
    description: config.description,
    images: config.images.length > 0 ? config.images : [BILL_BOOK_IMAGE_URL],
    mrp: minPrice,
    price: minPrice,
    rating: config.rating,
    reviewsCount: config.reviewsCount,
    colors: [{ name: '90 GSM Acid-Free White', hex: '#FFFFFF' }],
    sizes: enabledSizes.map((s) => s.label),
    inStock: config.enabled,
    bulkPricing: [{ minQty: 1, pricePerUnit: minPrice }],
    features: [
      ...config.highlights,
      config.disclaimerNotice,
      config.specifications.deliverySummary,
    ],
    material: config.specifications.paperWeight,
    dimensions: enabledSizes.map((s) => s.label).join(' · '),
    printingMethod: 'Full Colour Custom Bill Book & Notepad Printing',
    productionTime: 'Next Day (Eligible Mumbai PINs) / Standard Delivery',
    minOrder: 1,
    availabilityStatus: config.enabled ? 'in_stock' : 'coming_soon',
    isBestSeller: true,
    isFeatured: true,
    seo: config.seo,
  };
}
