import { MarketingBannerConfig } from './types';

export const MARKETING_BANNER_IMAGE_URL =
  'https://res.cloudinary.com/dtzyjynai/image/upload/v1796750398/aaaaa_onm5vi.webp';

export const INITIAL_MARKETING_BANNER_CONFIG: MarketingBannerConfig = {
  id: 'mkt-custom-banners-01',
  name: 'Custom Advertising & Marketing Banners',
  tagline: 'Make Your Brand Impossible to Miss.',
  description:
    'Promote your business, products, services and events with high-quality custom-printed banners. Ideal for shops, retail outlets, exhibitions, corporate events, promotional campaigns, outdoor advertising and indoor branding.',
  category: 'Signs, Posters & Marketing Materials',
  images: [MARKETING_BANNER_IMAGE_URL],
  bannerTypes: [
    'Flex Banner',
    'Vinyl Banner',
    'Promotional Banner',
    'Indoor Banner',
    'Outdoor Banner',
    'Custom Advertising Banner',
  ],
  sizeOptions: ['Custom Width', 'Custom Height', 'Custom Dimensions'],
  printingOptions: [
    'Single-Side Printing',
    'Double-Side Printing',
    'Full-Colour Printing',
    'Custom Printing Requirements',
  ],
  quantityOptions: [
    '1 Piece',
    '5 Pieces',
    '10 Pieces',
    '25 Pieces',
    '50 Pieces',
    '100+ Pieces',
    'Custom Quantity',
  ],
  featureHighlights: [
    'Custom Sizes Available',
    'Professional Quality Printing',
    'Indoor & Outdoor Advertising',
    'Business & Promotional Branding',
    'Bulk Order Enquiries',
    'Custom Printing Solutions',
  ],
};
