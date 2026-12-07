import { EnvelopeConfig, EnvelopeQuantityTier, Product } from './types';

export const ENVELOPE_IMAGE_URL =
  'https://res.cloudinary.com/dtzyjynai/image/upload/v1796578479/ZZ_n9zflu.webp';

// Exact 20 fixed quantity pricing tiers (never approximated via formula)
export const ENVELOPE_EXACT_TIERS: EnvelopeQuantityTier[] = [
  { id: 'env-10', quantity: 10, totalPrice: 179.0, pricePerUnit: 17.9 },
  { id: 'env-20', quantity: 20, totalPrice: 304.0, pricePerUnit: 15.2 },
  { id: 'env-30', quantity: 30, totalPrice: 456.0, pricePerUnit: 15.2 },
  { id: 'env-40', quantity: 40, totalPrice: 600.0, pricePerUnit: 15.0 },
  { id: 'env-50', quantity: 50, totalPrice: 745.0, pricePerUnit: 14.9, isRecommended: true },
  { id: 'env-60', quantity: 60, totalPrice: 837.0, pricePerUnit: 13.95 },
  { id: 'env-70', quantity: 70, totalPrice: 956.0, pricePerUnit: 13.66 },
  { id: 'env-80', quantity: 80, totalPrice: 1092.0, pricePerUnit: 13.65 },
  { id: 'env-90', quantity: 90, totalPrice: 1229.0, pricePerUnit: 13.66 },
  { id: 'env-100', quantity: 100, totalPrice: 1237.0, pricePerUnit: 12.37 },
  { id: 'env-150', quantity: 150, totalPrice: 1785.0, pricePerUnit: 11.9 },
  { id: 'env-200', quantity: 200, totalPrice: 2370.0, pricePerUnit: 11.85 },
  { id: 'env-250', quantity: 250, totalPrice: 2950.0, pricePerUnit: 11.8 },
  { id: 'env-300', quantity: 300, totalPrice: 3540.0, pricePerUnit: 11.8 },
  { id: 'env-400', quantity: 400, totalPrice: 4720.0, pricePerUnit: 11.8 },
  { id: 'env-500', quantity: 500, totalPrice: 5900.0, pricePerUnit: 11.8 },
  { id: 'env-600', quantity: 600, totalPrice: 7080.0, pricePerUnit: 11.8 },
  { id: 'env-700', quantity: 700, totalPrice: 8260.0, pricePerUnit: 11.8 },
  { id: 'env-800', quantity: 800, totalPrice: 9440.0, pricePerUnit: 11.8 },
  { id: 'env-2000', quantity: 2000, totalPrice: 23600.0, pricePerUnit: 11.8 },
];

export const INITIAL_ENVELOPE_CONFIG: EnvelopeConfig = {
  id: 'st-envelope-01',
  slug: 'envelopes',
  name: 'Envelopes',
  tagline: 'Make your mail and invites stand out with custom-printed envelopes.',
  category: 'Stationery, Letterheads & Notebooks',
  enabled: true,
  images: [ENVELOPE_IMAGE_URL],
  highlights: [
    'Acid-free smooth, matte, uncoated, bright white paper',
    'Available in 90 gsm and 120 gsm paper stock options',
    'Standard sizes from 14.6 x 11 cm to 22.9 x 16.2 cm',
    'Pre-printed address / return address option',
    'Matching designs for most postcard and wedding templates are available',
    'Cash on Delivery available',
  ],
  descriptionParagraphs: [
    'Envelopes, in which you send your important letters, invoices, or any other correspondence need to look professional and be of high quality. Envelope designs play a crucial role in making the desired impression and you can choose from a wide range of designs. We bring you only the highest quality envelope printing technology to conduct all your correspondence in the best way.',
    'We have an exclusive security tint option that can safeguard critical information from prying eyes. You can also pre-print your self-addressed envelopes, get matching return address labels or personalized stamps to save time when mailing cards, bills and more.',
    'We also provide Shagun envelopes, wedding envelopes and gift envelopes with matching Invitations and envelope seals that are popular amongst our customers. You can print your favourite colours or themes on letter envelopes to set the mood for your event.',
    'Ready to create? Start by browsing our assortment of fully customisable designs. Once you’ve found a favourite, make it yours by adding custom touches and choosing the options that work best for you. After that, we’ll take care of the rest – professionally printing and shipping your order. Your custom creation will arrive looking crisp, polished and ready to show off.',
  ],
  foldingEdgeNote:
    'Note - For dark & bright coloured images at envelopes border there can be minor colour peel off at folding edges.',
  industryTemplates: [
    'Travel Agencies',
    'Jewellery',
    'Insurance',
    'Medical Professionals',
    'Wedding Events',
    'Agriculture & Farming',
    'Restaurants',
    'Legal',
    'Skin Care',
    'Shagun & Gift Envelopes',
    'Corporate Business Mail',
  ],
  sourcingDisclosure:
    'Brandora customizes all its products in facilities located within India. Some of our raw materials, intermediate components, and consumables used in the manufacturing of the final product could be from one or more countries. As we follow Global Sourcing, one product is likely to have a different country of origin depending on the batch sold.',
  countryOfOrigin: 'India',
  paperOptions: [
    {
      id: 'paper-90gsm',
      name: '90 gsm Acid-Free Bright White Paper',
      description: 'Smooth, matte, uncoated bright white stock for everyday letters & mailers',
      enabled: true,
    },
    {
      id: 'paper-120gsm',
      name: '120 gsm Acid-Free Bright White Paper',
      description: 'Heavier matte uncoated stock for executive mail, Shagun & wedding invites',
      enabled: true,
    },
  ],
  sizeOptions: [
    {
      id: 'size-14.6x11',
      label: '14.6 x 11 cm',
      description: 'Compact invite, postcard & Shagun envelope',
      enabled: true,
    },
    {
      id: 'size-22x11',
      label: '22 x 11 cm (DL)',
      description: 'Standard business letter, invoice & tri-fold A4 envelope',
      enabled: true,
    },
    {
      id: 'size-22.9x16.2',
      label: '22.9 x 16.2 cm (C5)',
      description: 'Large document, brochure & wedding invitation envelope',
      enabled: true,
    },
  ],
  quantityTiers: ENVELOPE_EXACT_TIERS,
  codEnabled: true,
  securityTintAvailable: true,
  rating: 4.8,
  reviewsCount: 248,
  seo: {
    metaTitle: 'Custom Printed Envelopes Online (Starting ₹179) | Brandora Stationery',
    metaDescription:
      'Make your mail and invites stand out with custom-printed envelopes. Acid-free 90 gsm & 120 gsm bright white paper, sizes 14.6 x 11 cm to 22.9 x 16.2 cm, security tint & Cash on Delivery.',
    canonicalUrl: 'https://brandora.in/#/stationery/envelopes',
    ogImage: ENVELOPE_IMAGE_URL,
  },
};

export function getEnvelopeTiersForPaper(
  config: EnvelopeConfig,
  paperOptionId: string
): EnvelopeQuantityTier[] {
  const paper = config.paperOptions.find((p) => p.id === paperOptionId);
  if (paper?.customQuantityTiers && paper.customQuantityTiers.length > 0) {
    return paper.customQuantityTiers;
  }
  return config.quantityTiers;
}

export function envelopeConfigToProduct(config: EnvelopeConfig): Product {
  const firstTier = config.quantityTiers[0] || ENVELOPE_EXACT_TIERS[0];
  return {
    id: config.id,
    name: config.name,
    category: config.category,
    subCategory: 'envelopes',
    description: config.tagline,
    images: config.images.length > 0 ? config.images : [ENVELOPE_IMAGE_URL],
    mrp: firstTier.totalPrice,
    price: firstTier.totalPrice,
    rating: config.rating,
    reviewsCount: config.reviewsCount,
    colors: [
      { name: '90 gsm Bright White', hex: '#FFFFFF' },
      { name: '120 gsm Bright White', hex: '#F8FAFC' },
    ],
    sizes: config.sizeOptions.filter((s) => s.enabled).map((s) => s.label),
    inStock: config.enabled,
    bulkPricing: config.quantityTiers.map((t) => ({
      minQty: t.quantity,
      pricePerUnit: t.pricePerUnit,
    })),
    features: [...config.highlights, config.foldingEdgeNote],
    material: '90 gsm & 120 gsm Acid-Free Smooth Matte Bright White Paper',
    dimensions: '14.6 x 11 cm to 22.9 x 16.2 cm',
    printingMethod: 'Full Colour Custom Envelope Printing',
    productionTime: '2–4 Working Days',
    minOrder: firstTier.quantity,
    availabilityStatus: config.enabled ? 'in_stock' : 'coming_soon',
    isBestSeller: true,
    isFeatured: true,
    seo: config.seo,
  };
}
