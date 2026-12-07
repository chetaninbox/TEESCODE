import { Sparkles } from 'lucide-react';

interface MarqueeItem {
  id: string;
  title: string;
  image: string;
  category: string;
  price?: string;
}

interface InfiniteMarqueeProps {
  setActivePage: (page: string) => void;
  setSelectedCategory: (cat: string | null) => void;
}

export default function InfiniteMarquee({ setActivePage, setSelectedCategory }: InfiniteMarqueeProps) {
  const items: MarqueeItem[] = [
    {
      id: 'im-1',
      title: 'Premium Custom Polo T-Shirt',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783661512/84199770-c1fd-4a44-9d8e-828890c1adea_owdtkz.png',
      category: 'apparel',
      price: '₹649',
    },
    {
      id: 'im-2',
      title: 'Customized Magnetic Badge',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783661508/2551aaf5-853e-443a-a7e8-494f78df9190_ytix2y.png',
      category: 'office',
      price: '₹300',
    },
    {
      id: 'im-3',
      title: 'Customized Premium Caps',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783661511/42a36055-98df-4b6d-8a98-9c9080dc08b2_ng4qha.png',
      category: 'apparel',
      price: '₹300',
    },
    {
      id: 'im-4',
      title: 'Premium Mobile Stand',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783661508/1_dgjjw7.png',
      category: 'tech',
      price: '₹999',
    },
    {
      id: 'im-5',
      title: 'Customized Polo with Cutout Badge',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783661509/9b258947-dc2b-4804-8630-fc96c62a07f3_ozed4n.png',
      category: 'apparel',
      price: '₹1,799',
    },
    {
      id: 'im-6',
      title: 'Premium Metal Pen',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783664638/bc88defc-6c6a-4188-aa26-7540c3dc0c30_plrnxn.png',
      category: 'office',
      price: '₹129',
    },
    {
      id: 'im-7',
      title: 'Premium Metal Keychain',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783664513/db7513af-9f2c-47c1-9321-ec0ebe3d7bfe_ukgzmw.png',
      category: 'office',
      price: '₹99',
    },
    {
      id: 'im-8',
      title: 'Smart Vacuum Bottle',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=600',
      category: 'office',
      price: '₹899',
    },
    {
      id: 'im-9',
      title: 'Premium Pen Set - 6 In 1',
      image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
      price: '₹3,690',
    },
    {
      id: 'im-10',
      title: 'Exclusive Corporate Gift Set',
      image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
      price: '₹3,890',
    },
    {
      id: 'im-11',
      title: '3 In 1 Diary Pen Keychain Set',
      image: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
      price: '₹3,209',
    },
    {
      id: 'im-12',
      title: 'Premium Leather Wallet',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=600',
      category: 'office',
      price: '₹1,200',
    }
  ];

  // Duplicate items to ensure a seamless circular/never-ending movement
  const tripleItems = [...items, ...items, ...items];

  const handleItemClick = (category: string) => {
    setSelectedCategory(category);
    setActivePage('all-products');
  };

  return (
    <div className="w-full overflow-hidden bg-slate-50 py-10 relative">
      {/* Styles for smooth never-ending marquee */}
      <style>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.33333%);
          }
        }
        .animate-marquee-infinite {
          display: flex;
          width: max-content;
          animation: marquee 45s linear infinite;
        }
        .animate-marquee-infinite:hover {
          animation-play-state: paused;
        }
      `}</style>

      {/* Subtle fade overlay on sides to enhance infinity look */}
      <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

      {/* Marquee Scroller Container */}
      <div className="w-full overflow-hidden">
        <div className="animate-marquee-infinite flex gap-[3px]">
          {tripleItems.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              onClick={() => handleItemClick(item.category)}
              className="w-[172px] h-[258px] bg-white border border-slate-150 rounded-[12px] overflow-hidden shrink-0 group cursor-pointer hover:border-slate-350 hover:shadow-md transition-all duration-300 relative flex flex-col justify-between"
            >
              {/* Product Image */}
              <div className="w-full h-[200px] overflow-hidden bg-slate-100 relative">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                
                {/* Micro Category Badge */}
                <div className="absolute top-2 left-2 bg-slate-900/75 backdrop-blur-xs text-[8px] font-bold tracking-wider text-white px-2 py-0.5 rounded-[4px] uppercase border border-white/5">
                  {item.category}
                </div>
              </div>

              {/* Minimalist Info Bar */}
              <div className="h-[58px] p-2 flex flex-col justify-center bg-white border-t border-slate-100">
                <h4 className="text-[10px] font-bold text-slate-800 truncate" title={item.title}>
                  {item.title}
                </h4>
                {item.price && (
                  <span className="text-[10px] font-extrabold text-orange-600 mt-0.5">
                    {item.price}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
