import { Product, TentCardConfig } from './types';

export const INITIAL_TENT_CARD_CONFIG: TentCardConfig = {
  id: 'mkt-tent-cards-01',
  name: 'Custom Printed Tent Cards',
  category: 'Signs, Posters & Marketing Materials',
  tagline: 'Instant advertising you can bring anywhere and set up in seconds.',
  description:
    'Promote your business, products, offers, and special events with professionally printed tent cards. Lightweight, attractive, and easy to set up, these cards are ideal for restaurants, cafés, retail counters, exhibitions, events, promotions, and tabletop advertising.',
  images: [
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796750860/image_20261208_225519_zw0cza.jpg',
    'https://res.cloudinary.com/dtzyjynai/image/upload/v1796752067/cccc_po7nhy.webp',
  ],
  printedSidesSize: '12.7 cm × 17.78 cm',
  printing: 'Double-sided, full-colour printing',
  cardStock: 'Lightweight and durable 350 GSM card stock',
  finishes: ['Glossy', 'Matte'],
  quantityTiers: [
    { quantity: 25, totalPrice: 370, pricePerUnit: 14.8 },
    { quantity: 50, totalPrice: 630, pricePerUnit: 12.6 },
    { quantity: 100, totalPrice: 1050, pricePerUnit: 10.5 },
    { quantity: 250, totalPrice: 2370, pricePerUnit: 9.48 },
    { quantity: 500, totalPrice: 4210, pricePerUnit: 8.42 },
    { quantity: 1000, totalPrice: 8430, pricePerUnit: 8.43 },
    { quantity: 1500, totalPrice: 12640, pricePerUnit: 8.43 },
    { quantity: 2000, totalPrice: 16860, pricePerUnit: 8.43 },
    { quantity: 2500, totalPrice: 21070, pricePerUnit: 8.43 },
    { quantity: 5000, totalPrice: 42140, pricePerUnit: 8.43 },
    { quantity: 10000, totalPrice: 84290, pricePerUnit: 8.43 },
  ],
};

export const tentCardConfigToProduct = (config: TentCardConfig): Product => {
  const startingPrice = config.quantityTiers[0]?.totalPrice ?? 0;
  return {
    id: config.id,
    name: config.name,
    category: config.category,
    subCategory: 'tent-cards',
    description: config.description,
    images: config.images,
    mrp: startingPrice,
    price: startingPrice,
    rating: 5,
    reviewsCount: 0,
    colors: config.finishes.map((name) => ({
      name,
      hex: name.toLowerCase() === 'matte' ? '#CBD5E1' : '#F8FAFC',
    })),
    inStock: true,
    bulkPricing: config.quantityTiers.map((tier) => ({
      minQty: tier.quantity,
      pricePerUnit: tier.pricePerUnit,
    })),
    features: [
      `Printed sides: ${config.printedSidesSize}`,
      config.printing,
      config.cardStock,
      `Available finishes: ${config.finishes.join(', ')}`,
      'Cash on Delivery available',
      'MRP inclusive of all applicable taxes',
    ],
    dimensions: config.printedSidesSize,
    printingMethod: config.printing,
    minOrder: config.quantityTiers[0]?.quantity ?? 1,
    availabilityStatus: 'in_stock',
  };
};
