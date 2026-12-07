import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Eye, Sparkles, ArrowRight } from 'lucide-react';

interface PromoGridProps {
  setActivePage: (page: string) => void;
  setSelectedCategory: (cat: string | null) => void;
}

export default function PromoGrid({ setActivePage, setSelectedCategory }: PromoGridProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const bestGifts = [
    {
      id: 'bg-1',
      title: 'Customized Polo T-shirt With Your Company Logo',
      price: '₹700',
      mrp: '₹850',
      views: '32K',
      image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670747/From_Klickpin.com-_Cozy_small_bedroom_decor_ideas_that_help_you_create_a_polished_look_with_very_simple_and_affordable_details_for_beginners_who_w_adrcgy.mp4',
      category: 'apparel',
    },
    {
      id: 'bg-2',
      title: 'Customized Magnetic Badge | Wear Your Brand',
      price: '₹300',
      mrp: '₹1,099',
      views: '58K',
      image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-3',
      title: 'Premium Pen Set - 6 In 1 | Luxury Desk Collection',
      price: '₹3,690',
      mrp: '₹3,890',
      views: '6K',
      image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
    },
    {
      id: 'bg-4',
      title: 'Premium Mobile Stand | Perfect Corporate Utility',
      price: '₹999',
      mrp: '₹1,199',
      views: '21K',
      image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&q=80&w=600',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670007/From_Klickpin.com-_Crochet_Project_Ideas_Inspiration_for_Winter-pin-id-26458716563352631_oo48ug.mp4',
      category: 'tech',
    },
    {
      id: 'bg-5',
      title: 'Premium Metal Pen | Exquisite Laser Engraved Gift',
      price: '₹129',
      mrp: '₹1,975',
      views: '23K',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783664638/bc88defc-6c6a-4188-aa26-7540c3dc0c30_plrnxn.png',
      category: 'office',
    },
    {
      id: 'bg-6',
      title: 'Premium Metal Keychain | Classic Shield Design',
      price: '₹99.90',
      mrp: '₹810',
      views: '27K',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783664513/db7513af-9f2c-47c1-9321-ec0ebe3d7bfe_ukgzmw.png',
      category: 'office',
    },
    {
      id: 'bg-7',
      title: 'Premium Customized Circle Keychain | Dual Side Engrave',
      price: '₹3,358',
      mrp: '₹4,499',
      views: '16K',
      image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
    },
    {
      id: 'bg-8',
      title: '3 In 1 Diary Pen & Keychain Gift Set Combo',
      price: '₹3,209',
      mrp: '₹3,784',
      views: '247',
      image: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
    },
    {
      id: 'bg-9',
      title: 'Customized Polo T-shirt With Laser Cutout Badge',
      price: '₹4,050',
      mrp: '₹4,730',
      views: '263',
      image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=600',
      category: 'apparel',
    },
    {
      id: 'bg-10',
      title: 'Exclusive Premium Corporate Gift Set For Clients',
      price: '₹3,890',
      mrp: '₹4,201',
      views: '208',
      image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
    },
    {
      id: 'bg-11',
      title: 'Customized Premium Caps | Vibrant Embroidered Logo',
      price: '₹300',
      mrp: '₹1,690',
      views: '595',
      image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=600',
      category: 'apparel',
    },
    {
      id: 'bg-12',
      title: 'Plastic Paper Weight | Crystal Clear Office Stand',
      price: '₹1,690',
      mrp: '₹1,890',
      views: '339',
      image: 'https://images.unsplash.com/photo-1609592424085-f52f829f0775?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-13',
      title: 'Customized Micro Polyester Breathable Polo T-shirt',
      price: '₹1,799',
      mrp: '₹1,990',
      views: '429',
      image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=600',
      category: 'apparel',
    },
    {
      id: 'bg-14',
      title: 'Premium Handcrafted Leather Wallet | Sleek Fit Holder',
      price: '₹1,200',
      mrp: '₹1,499',
      views: '12K',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-15',
      title: 'Smart Vacuum Insulated Bottle | High-Grade Temp Sensor',
      price: '₹899',
      mrp: '₹1,299',
      views: '44K',
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-16',
      title: 'Eco Wooden Multi-Storage Desk Organizer Stand',
      price: '₹1,450',
      mrp: '₹1,800',
      views: '9K',
      image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-17',
      title: 'Corporate Wireless Bluetooth Earbuds | Deep Bass Active',
      price: '₹2,499',
      mrp: '₹3,499',
      views: '19K',
      image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=600',
      category: 'tech',
    },
    {
      id: 'bg-18',
      title: 'Premium Custom Hardbound Notebook & Signature Pen Set',
      price: '₹650',
      mrp: '₹890',
      views: '15K',
      image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&q=80&w=600',
      category: 'kits',
    },
    {
      id: 'bg-19',
      title: 'Luxury Brass Finish Coaster Set | Engraved Patterns',
      price: '₹799',
      mrp: '₹1,100',
      views: '3K',
      image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-20',
      title: 'Pure Copper Wellness Drink Flask Bottle | Anti-Oxidizing',
      price: '₹1,150',
      mrp: '₹1,500',
      views: '25K',
      image: 'https://images.unsplash.com/photo-1610555356070-d0efb6505f21?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-21',
      title: 'Hard Anodized Aluminum Multi-Tool Tech Pen',
      price: '₹349',
      mrp: '₹699',
      views: '8K',
      image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-22',
      title: 'Genuine Leather Magnetic Card Sleeve Wallet Holder',
      price: '₹450',
      mrp: '₹799',
      views: '14K',
      image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&q=80&w=600',
      category: 'office',
    },
    {
      id: 'bg-23',
      title: 'Premium RGB Intelligent LED Touch Desk Lamp',
      price: '₹1,899',
      mrp: '₹2,499',
      views: '11K',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600',
      category: 'tech',
    }
  ];

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 180; // Scaled down scroll amount for 172px cards + gap
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleCardClick = (category: string) => {
    setSelectedCategory(category);
    setActivePage('all-products');
  };

  return (
    <section className="py-14 bg-white overflow-hidden border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-8">
          <div className="flex items-center justify-center gap-1 text-orange-600 mb-1">
            <Sparkles className="w-4 h-4 fill-current" />
            <span className="text-[10px] font-bold tracking-widest uppercase text-slate-500">Curated Collection</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Best Gifts
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-light">
            Nationwide corporate logistics & exquisite customized branding, lined up flawlessly.
          </p>
        </div>

        {/* Carousel Viewport Container */}
        <div className="relative group/carousel">
          
          {/* Navigation Arrows */}
          <button
            onClick={() => handleScroll('left')}
            className="absolute -left-2 sm:-left-5 top-[50%] -translate-y-1/2 z-20 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all text-slate-850 cursor-pointer opacity-90 hover:opacity-100"
            aria-label="Scroll Left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleScroll('right')}
            className="absolute -right-2 sm:-right-5 top-[50%] -translate-y-1/2 z-20 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all text-slate-850 cursor-pointer opacity-90 hover:opacity-100"
            aria-label="Scroll Right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Horizontal Scroll Box with 1mm (approx 3px) tight gap, and 172x357 rounded cards */}
          <div
            ref={scrollContainerRef}
            className="flex gap-[3px] overflow-x-auto scroll-smooth py-2 px-1 scrollbar-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory"
          >
            {bestGifts.map((gift) => (
              <div
                key={gift.id}
                onClick={() => handleCardClick(gift.category)}
                style={{ width: '172px', height: '357px' }}
                className="shrink-0 bg-white border border-slate-200 rounded-[10px] overflow-hidden hover:border-slate-400 transition-all duration-300 group cursor-pointer snap-start flex flex-col justify-between shadow-xs hover:shadow-md"
              >
                
                {/* Tall Rectangular Image Section (height: 357px - 52px = 305px) */}
                <div className="relative w-full h-[305px] overflow-hidden bg-slate-50">
                  {gift.video ? (
                    <video
                      src={gift.video}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      muted
                      loop
                      playsInline
                      autoPlay
                    />
                  ) : (
                    <img
                      src={gift.image}
                      alt={gift.title}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  
                  {/* Views count tag */}
                  <div className="absolute top-1.5 left-1.5 bg-slate-900/85 backdrop-blur-md text-white text-[8px] font-bold px-1.5 py-0.5 rounded-[4px] flex items-center gap-1 border border-white/10">
                    <Eye className="w-2.5 h-2.5 text-slate-300" />
                    <span>{gift.views}</span>
                  </div>

                  {/* Hover Overlay Action Indicator */}
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <span className="bg-white text-slate-900 font-extrabold text-[8px] uppercase tracking-wider py-1 px-2.5 rounded-full shadow-md border border-slate-200 transform translate-y-1.5 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-1">
                      <span>Explore</span>
                      <ArrowRight className="w-2.5 h-2.5 text-orange-600" />
                    </span>
                  </div>
                </div>

                {/* Bottom Bar Info Panel - 52px height, beautifully styled with rounded matching curves */}
                <div className="h-[52px] p-2 border-t border-slate-100 flex items-center gap-2 bg-white">
                  {/* Left: Mini square thumbnail */}
                  <div className="w-8 h-8 rounded-[4px] border border-slate-100 flex-shrink-0 overflow-hidden flex items-center justify-center bg-slate-50/50">
                    <img
                      src={gift.image}
                      alt={gift.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Right: Text & Pricing Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[9px] leading-tight font-bold text-slate-800 truncate" title={gift.title}>
                      {gift.title}
                    </h3>
                    <div className="flex items-baseline mt-0.5">
                      <span className="text-[10px] font-black text-slate-950">
                        {gift.price}
                      </span>
                      <span className="text-[8px] text-slate-400 line-through ml-1.5 font-normal">
                        {gift.mrp}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
