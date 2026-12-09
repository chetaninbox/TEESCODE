import { MousePadConfig, Product } from './types';

export const MOUSE_PAD_IMAGE_URL =
  'https://res.cloudinary.com/dtzyjynai/image/upload/v1796578900/JJJJ_wgkmwf.webp';

export const DEFAULT_MOUSEPAD_MUMBAI_PINCODES: string[] = [
  '400001',
  '400002',
  '400005',
  '400011',
  '400012',
  '400013',
  '400014',
  '400018',
  '400020',
  '400021',
  '400025',
  '400028',
  '400030',
  '400050',
  '400051',
  '400052',
  '400053',
  '400054',
  '400055',
  '400056',
  '400057',
  '400058',
  '400059',
  '400063',
  '400064',
  '400069',
  '400070',
  '400072',
  '400076',
  '400093',
];

export const INITIAL_MOUSE_PAD_CONFIG: MousePadConfig = {
  id: 'st-mousepad-01',
  slug: 'custom-mouse-pad',
  name: 'Custom Mouse Pad',
  tagline:
    'Professional and practical, custom mouse pads are a great gift for customers, employees or family',
  subHeadline:
    'Add a touch of design and elegance to your workspace with personalised mouse pads',
  category: 'Stationery, Letterheads & Notebooks',
  enabled: true,
  images: [MOUSE_PAD_IMAGE_URL],
  basePrice: 300,
  noSetupFee: true,
  maxDirectOrderQty: 200,
  sizeLabel: '23.5 x 19.5 cm',
  printingMethod: 'Vivid, full-colour dye-sublimation printing',
  surfaceDetails: 'Smooth fabric finish top surface with rounded corners for precise mouse control and better glide',
  bottomGripDetails: 'Rubber anti-slip bottom for adequate grip on office or study desks',
  highlights: [
    'Personalise with a photo, logo or message',
    'With dye-sublimation printing, a smooth feel and rounded corners',
    'Vivid, full-colour printing',
    'Thickness: Standard Mousepad: 0.3 cm; Premium Mousepad: 0.6 cm',
    'Size: 23.5 x 19.5 cm',
    '2026 Calendar templates are available',
  ],
  descriptionParagraphs: [
    'Want to elevate the look of your desk? Custom Mouse pads for laptop or desktops are a great way to reflect your personality and add a bit of branding to your workspace. Add your memorable photo or choose from readymade templates or design options and start customising a mouse pad online. With our full-color printing, your photos will come out looking great.',
    'A good quality printed mousepad by teescode.store can certainly be a great gifting option to employees, clients, friends and family. Mouse pads with company logo, image and message are an ideal corporate gift that keep your brand on top of your client’s mind.',
    'We use dye-sublimation technique for mouse mat printing, which gives a permanent and durable print output. The mouse pad has a rubber anti-slip bottom which provides adequate grip when the pad is placed on your office/study table / any other surface near your laptop. The top of the surface has a fabric finish for precise mouse control and better glide. High-quality top and bottom surfaces of the personalized mouse pad makes it ideal for daily and long usage.',
    'It is quite easy to print your mouse pad design online at teescode.store. After you have selected the type of mouse mat, start customizing it by adding your name, message or image or choose from hundreds of readymade templates or design options. You can also choose from color and theme options. Next, sit back and relax while we print your unique personalised mouse pad!',
  ],
  templateOptions: [
    '2026 Desk Calendar Template',
    '2026 Minimal Corporate Calendar',
    'Company Logo & Tagline Grid',
    'Photo Collage Workspace',
    'Motivational Quote Edition',
    'Executive Monogram Name',
    'Employee Welcome Kit Brand Theme',
    'Minimal Geometric Desk Pattern',
  ],
  themeColors: [
    { name: 'Classic Crisp White', hex: '#FFFFFF' },
    { name: 'Obsidian Slate', hex: '#0F172A' },
    { name: 'TeesCode Orange', hex: '#EA580C' },
    { name: 'Executive Navy', hex: '#1E3A8A' },
    { name: 'Emerald Studio', hex: '#065F46' },
    { name: 'Warm Sand', hex: '#F5EFE6' },
  ],
  thicknessOptions: [
    {
      id: 'mp-standard',
      name: 'Standard Mousepad',
      thicknessLabel: '0.3 cm',
      addonPrice: 0,
      description: 'Lightweight everyday 0.3 cm thickness with anti-slip rubber base & smooth fabric top',
      isDefault: true,
      enabled: true,
    },
    {
      id: 'mp-premium',
      name: 'Premium Mousepad',
      thicknessLabel: '0.6 cm',
      addonPrice: 60,
      description: 'Extra-cushioned 0.6 cm thick ergonomic comfort pad for extended desktop & laptop use',
      enabled: true,
    },
  ],
  delivery: {
    sameDayEnabled: true,
    eligiblePinCodes: DEFAULT_MOUSEPAD_MUMBAI_PINCODES,
    cutoffHour: 12,
    cutoffMinute: 0,
    codEnabled: true,
    standardDeliveryEstimate: '3–5 working days across India',
  },
  rating: 4.8,
  reviewsCount: 318,
  seo: {
    metaTitle: 'Custom Mouse Pad Printing | Dye-Sublimation 23.5 x 19.5 cm | teescode.store',
    metaDescription:
      'Personalise custom mouse pads with your photo, logo, message or 2026 Calendar template. Standard (0.3 cm) & Premium (0.6 cm), ₹300 MRP incl. taxes, no setup fee & Mumbai same-day delivery.',
    canonicalUrl: 'https://teescode.store/#/stationery/custom-mouse-pad',
    focusKeyword: 'Custom Mouse Pad',
    ogTitle: 'Custom Mouse Pad – teescode.store Stationery & Gifting',
    ogDescription:
      'Vivid full-colour dye-sublimation mouse pads (23.5 x 19.5 cm) with anti-slip rubber base, rounded corners & 2026 Calendar templates. ₹300 MRP incl. taxes.',
    ogImage: MOUSE_PAD_IMAGE_URL,
  },
};

export function isBeforeMousePadCutoff(
  cutoffHour: number,
  cutoffMinute: number,
  now: Date = new Date()
): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? now.getHours());
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? now.getMinutes());
    if (hour < cutoffHour) return true;
    if (hour === cutoffHour && minute < cutoffMinute) return true;
    return false;
  } catch {
    const h = now.getHours();
    const m = now.getMinutes();
    return h < cutoffHour || (h === cutoffHour && m < cutoffMinute);
  }
}

export interface MousePadPinCheckResult {
  validFormat: boolean;
  sameDayEligible: boolean;
  beforeCutoff: boolean;
  headline: string;
  detail: string;
  resolvedSpeed: 'Same Day Delivery' | 'Next Working Day Delivery' | 'Standard Delivery';
}

export function evaluateMousePadPinCode(
  pinInput: string,
  config: MousePadConfig,
  now: Date = new Date()
): MousePadPinCheckResult {
  const cleaned = pinInput.trim().replace(/\D/g, '');
  if (cleaned.length !== 6) {
    return {
      validFormat: false,
      sameDayEligible: false,
      beforeCutoff: false,
      headline: 'Enter a valid 6-digit PIN code',
      detail: 'Check Same Day Delivery availability for select Mumbai PIN codes.',
      resolvedSpeed: 'Standard Delivery',
    };
  }

  const beforeCutoff = isBeforeMousePadCutoff(
    config.delivery.cutoffHour,
    config.delivery.cutoffMinute,
    now
  );
  const inEligibleList =
    config.delivery.sameDayEnabled && config.delivery.eligiblePinCodes.includes(cleaned);

  if (inEligibleList) {
    if (beforeCutoff) {
      return {
        validFormat: true,
        sameDayEligible: true,
        beforeCutoff: true,
        headline: `Same Day Delivery available for PIN ${cleaned} (Mumbai)`,
        detail:
          'You are ordering before 12 noon! Choose Same Day Delivery for dispatch today, or Standard Delivery if you prefer Cash on Delivery.',
        resolvedSpeed: 'Same Day Delivery',
      };
    }
    return {
      validFormat: true,
      sameDayEligible: true,
      beforeCutoff: false,
      headline: `Next Working Day Delivery for PIN ${cleaned} (Mumbai)`,
      detail:
        'It is past 12 noon IST — orders placed after 12 noon will be delivered the next working day. Cash on Delivery is available only for Standard delivery speed.',
      resolvedSpeed: 'Next Working Day Delivery',
    };
  }

  return {
    validFormat: true,
    sameDayEligible: false,
    beforeCutoff,
    headline: `Standard Delivery available for PIN ${cleaned}`,
    detail: `Same Day Delivery is available only on select Mumbai PIN codes. Estimated standard delivery: ${config.delivery.standardDeliveryEstimate}. Cash on Delivery is available for Standard delivery.`,
    resolvedSpeed: 'Standard Delivery',
  };
}

export function mousePadConfigToProduct(config: MousePadConfig): Product {
  return {
    id: config.id,
    name: config.name,
    category: config.category,
    subCategory: 'custom-mouse-pad',
    description: `${config.tagline}. ${config.subHeadline}. ${config.sizeLabel}, dye-sublimation full-colour print, rounded corners, rubber anti-slip bottom & 2026 Calendar templates.`,
    images: config.images.length > 0 ? config.images : [MOUSE_PAD_IMAGE_URL],
    mrp: config.basePrice,
    price: config.basePrice,
    rating: config.rating,
    reviewsCount: config.reviewsCount,
    colors: config.themeColors.slice(0, 4),
    sizes: config.thicknessOptions
      .filter((t) => t.enabled)
      .map((t) => `${t.name} (${t.thicknessLabel})`),
    inStock: config.enabled,
    bulkPricing: [{ minQty: 1, pricePerUnit: config.basePrice }],
    features: config.highlights,
    material: 'Fabric Finish Top + Rubber Anti-Slip Bottom',
    dimensions: config.sizeLabel,
    printingMethod: config.printingMethod,
    productionTime: 'Same Day (Eligible Mumbai PINs) / Standard Delivery',
    minOrder: 1,
    availabilityStatus: 'in_stock',
    isBestSeller: true,
    isFeatured: true,
    seo: config.seo,
  };
}
