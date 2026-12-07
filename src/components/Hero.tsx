import { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, ChevronRight, Star, Crown, Shield, Hexagon,
  Sparkles, Check, Send, ShoppingBag, Plus, Minus, X, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeroProps {
  setActivePage: (page: string) => void;
}

const SLIDES = [
  'https://res.cloudinary.com/aozorcfz/image/upload/v1783661512/84199770-c1fd-4a44-9d8e-828890c1adea_owdtkz.png',
  'https://res.cloudinary.com/aozorcfz/image/upload/v1783661511/42a36055-98df-4b6d-8a98-9c9080dc08b2_ng4qha.png',
  'https://res.cloudinary.com/aozorcfz/image/upload/v1783661509/9b258947-dc2b-4804-8630-fc96c62a07f3_ozed4n.png',
  'https://res.cloudinary.com/aozorcfz/image/upload/v1783661508/1_dgjjw7.png',
  'https://res.cloudinary.com/aozorcfz/image/upload/v1783661508/2551aaf5-853e-443a-a7e8-494f78df9190_ytix2y.png'
];

// Helper to resolve Lucide Icon elements for customized previews
function getLogoIcon(name: string) {
  switch (name) {
    case 'star':
      return Star;
    case 'crown':
      return Crown;
    case 'shield':
      return Shield;
    case 'hexagon':
    default:
      return Hexagon;
  }
}

// ----------------------------------------------------
// DYNAMIC SVG WORKSPACE MOCKUPS
// ----------------------------------------------------

function PoloMockup({ color, logoIconName, logoText }: { color: string; logoIconName: string; logoText: string }) {
  const Icon = getLogoIcon(logoIconName);
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full max-h-[140px] drop-shadow-md select-none pointer-events-none" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Main Shirt folds */}
      <path d="M45,55 L155,55 L165,180 L35,180 Z" fill={color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      
      {/* Dark shadow depth overlays */}
      <path d="M45,55 L85,180 L35,180 Z" fill="#000000" opacity="0.05" />
      <path d="M155,55 L115,180 L165,180 Z" fill="#000000" opacity="0.03" />
      
      {/* Sleeves */}
      <path d="M45,55 L15,85 L35,105 L45,95 Z" fill={color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M155,55 L185,85 L165,105 L155,95 Z" fill={color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      
      {/* Left/Right Collar leaves */}
      <path d="M52,55 L100,82 L80,55 Z" fill={color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M148,55 L100,82 L120,55 Z" fill={color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      
      {/* Placket */}
      <path d="M92,80 L108,80 L108,120 L92,120 Z" fill={color} stroke="#1e293b" strokeWidth="2.5" />
      <circle cx="100" cy="92" r="2.5" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
      <circle cx="100" cy="108" r="2.5" fill="#ffffff" stroke="#1e293b" strokeWidth="1" />
      
      {/* Dynamic Chest Emblem */}
      <g transform="translate(130, 95)">
        <circle cx="0" cy="0" r="14" fill="#ffffff" opacity="0.15" />
        <g transform="translate(-6, -14)">
          <Icon className="w-3.5 h-3.5 text-amber-300 stroke-[2.5] drop-shadow-xs" />
        </g>
        <text x="0" y="8" textAnchor="middle" fill="#ffffff" fontSize="5.5" fontWeight="900" fontFamily="sans-serif" className="tracking-wider uppercase select-none drop-shadow-md">
          {logoText.slice(0, 8) || 'LOGO'}
        </text>
      </g>
    </svg>
  );
}

function CapMockup({ color, logoIconName, logoText }: { color: string; logoIconName: string; logoText: string }) {
  const Icon = getLogoIcon(logoIconName);
  return (
    <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px] drop-shadow-md select-none pointer-events-none" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Dome */}
      <path d="M30,110 C30,45 170,45 170,110" fill={color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      
      {/* Visor */}
      <path d="M32,105 C42,132 158,132 168,105 C146,122 54,122 32,105 Z" fill={color} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
      
      {/* Dynamic patch logo embroidery */}
      <rect x="70" y="62" width="60" height="34" rx="6" fill="#18181b" fillOpacity="0.85" stroke="#f59e0b" strokeWidth="1.5" />
      <g transform="translate(100, 75)">
        <g transform="translate(-6, -10)">
          <Icon className="w-3.5 h-3.5 text-amber-400 stroke-[2.5]" />
        </g>
        <text x="0" y="14" textAnchor="middle" fill="#ffffff" fontSize="6.5" fontWeight="900" fontFamily="sans-serif" className="tracking-widest uppercase">
          {logoText.slice(0, 8) || 'LOGO'}
        </text>
      </g>
    </svg>
  );
}

function PenMockup({ finish, text }: { finish: 'black' | 'gold'; text: string }) {
  const isBlack = finish === 'black';
  const barrelColor = isBlack ? '#1e293b' : '#b45309';
  const trimColor = isBlack ? '#eab308' : '#e2e8f0';
  const textColor = isBlack ? '#fef08a' : '#ffffff';

  return (
    <svg viewBox="0 0 240 100" className="w-full h-full max-h-[120px] drop-shadow-md select-none pointer-events-none" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Matte black felt velvet pen base */}
      <rect x="10" y="20" width="220" height="60" rx="8" fill="#0f172a" />
      <rect x="14" y="24" width="212" height="52" rx="6" fill="#1e293b" stroke="#334155" strokeWidth="1" />
      
      <g transform="translate(25, 48) rotate(-4)">
        {/* Pen elements */}
        <path d="M10,10 L25,5 L25,15 Z" fill={trimColor} stroke="#0f172a" strokeWidth="1.5" />
        <rect x="25" y="5" width="40" height="10" fill={barrelColor} stroke="#0f172a" strokeWidth="1.5" />
        <rect x="65" y="4" width="8" height="12" fill={trimColor} stroke="#0f172a" strokeWidth="1.5" />
        <rect x="73" y="5" width="110" height="10" fill={barrelColor} stroke="#0f172a" strokeWidth="1.5" />
        <path d="M140,2 L175,2 L175,6 L171,6" fill={trimColor} stroke="#0f172a" strokeWidth="1.5" />
        
        {/* Dynamic customized name laser engraving */}
        <text x="128" y="12" textAnchor="middle" fill={textColor} fontSize="5.5" fontWeight="bold" fontFamily="Georgia, serif" fontStyle="italic" className="tracking-wide">
          {text.slice(0, 20) || 'Your Company Name'}
        </text>
      </g>
    </svg>
  );
}

function BadgeMockup({ finish, shape, text, logoIconName }: { finish: 'silver' | 'gold' | 'black'; shape: 'rectangle' | 'circle' | 'oval'; text: string; logoIconName: string }) {
  const Icon = getLogoIcon(logoIconName);
  
  const bgStyle = 
    finish === 'gold' 
      ? 'bg-gradient-to-br from-amber-100 via-amber-300 to-amber-600 border-amber-500 text-amber-950 shadow-amber-900/10' 
      : finish === 'black'
      ? 'bg-gradient-to-br from-zinc-700 via-zinc-900 to-black border-zinc-800 text-amber-400 shadow-zinc-900/40'
      : 'bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 border-slate-400 text-slate-900 shadow-slate-900/10';

  const shapeStyle = 
    shape === 'circle' 
      ? 'rounded-full w-28 h-28' 
      : shape === 'oval' 
      ? 'rounded-[50%] w-32 h-20' 
      : 'rounded-xl w-36 h-20';

  return (
    <div className="relative w-full h-36 flex flex-col items-center justify-center p-1 bg-slate-50/20 rounded-xl">
      <div className={`relative flex flex-col items-center justify-center p-3 border shadow-md transition-all duration-300 ${shapeStyle} ${bgStyle}`}>
        {/* Beveled frame effect */}
        <div className={`absolute inset-1 border border-white/20 pointer-events-none ${shape === 'circle' ? 'rounded-full' : shape === 'oval' ? 'rounded-[50%]' : 'rounded-lg'}`} />
        
        <div className="flex flex-col items-center text-center gap-1">
          <Icon className="w-4 h-4 drop-shadow-xs stroke-[2]" />
          <span className="text-[9px] font-black tracking-widest uppercase truncate max-w-[100px] font-sans">
            {text.slice(0, 14) || 'YOUR LOGO HERE'}
          </span>
          <span className="text-[6px] font-mono tracking-widest uppercase opacity-75">
            MAGNETIC BADGE
          </span>
        </div>
      </div>
    </div>
  );
}

function KeychainMockup({ shape, text, logoIconName }: { shape: 'rectangle' | 'shield' | 'circle'; text: string; logoIconName: string }) {
  const Icon = getLogoIcon(logoIconName);
  
  const shapeStyle = 
    shape === 'circle' 
      ? 'rounded-full w-20 h-20' 
      : shape === 'shield' 
      ? 'rounded-b-2xl rounded-t-lg w-24 h-24' 
      : 'rounded-xl w-28 h-16';

  return (
    <div className="relative w-full h-36 flex flex-col items-center justify-center p-1 bg-slate-50/20 rounded-xl">
      <div className="flex flex-col items-center">
        {/* Ring */}
        <div className="w-9 h-9 rounded-full border-2.5 border-slate-300 bg-transparent flex items-center justify-center relative">
          <div className="w-6 h-6 rounded-full border border-slate-200 absolute" />
          <div className="w-1.5 h-4 bg-slate-400 border border-slate-500 absolute -bottom-3 rounded-full z-10" />
        </div>
        
        {/* Keychain body */}
        <div className={`mt-2 flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-slate-400 border border-slate-400 shadow-md p-3 relative ${shapeStyle}`}>
          <div className="flex flex-col items-center text-center gap-1">
            <Icon className="w-3.5 h-3.5 text-slate-700 stroke-[2.5]" />
            <span className="text-[8px] font-black text-slate-800 tracking-wider uppercase truncate max-w-[90px] font-sans">
              {text.slice(0, 12) || 'BRANDORA'}
            </span>
            <span className="text-[5px] text-slate-600 font-mono tracking-widest uppercase">
              DOUBLE ENGRAVING
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero({ setActivePage }: HeroProps) {
  // Slider states
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const slideCount = SLIDES.length;

  // Dynamic customizer states (Branding Lab Workspace)
  const [poloColor, setPoloColor] = useState('#1e3a8a'); // Default Navy
  const [poloColorName, setPoloColorName] = useState('Navy Blue');
  const [poloSize, setPoloSize] = useState('M');
  const [logoText, setLogoText] = useState('ACME CORP');
  const [logoIconName, setLogoIconName] = useState('star'); // star, crown, shield, hexagon

  const [badgeShape, setBadgeShape] = useState<'rectangle' | 'circle' | 'oval'>('rectangle');
  const [badgeFinish, setBadgeFinish] = useState<'silver' | 'gold' | 'black'>('silver');
  const [badgeText, setBadgeText] = useState('DIRECTOR');

  const [penText, setPenText] = useState('Acme International');
  const [penFinish, setPenFinish] = useState<'black' | 'gold'>('black');

  const [keychainText, setKeychainText] = useState('ACME 2026');
  const [keychainShape, setKeychainShape] = useState<'rectangle' | 'shield' | 'circle'>('rectangle');

  // Checkout Quote Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [quoteQty, setQuoteQty] = useState(250);
  const [corporateName, setCorporateName] = useState('');
  const [corporateEmail, setCorporateEmail] = useState('');
  const [corporatePhone, setCorporatePhone] = useState('');
  const [quoteSuccess, setQuoteSuccess] = useState(false);

  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      handleNext();
    }, 5000);
  };

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [current]);

  const handleNext = () => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % slideCount);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleDotClick = (index: number) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const handleApplyQuoteRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!corporateName || !corporateEmail || !corporatePhone) {
      alert('Please fill out all required corporate contact details.');
      return;
    }
    setQuoteSuccess(true);
    setTimeout(() => {
      setIsModalOpen(false);
      setQuoteSuccess(false);
      // Optional: redirect to home or catalog
    }, 4000);
  };

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? '100%' : '-100%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir < 0 ? '100%' : '-100%',
      opacity: 0,
    }),
  };

  // Preset Corporate Color List for T-Shirt customizing
  const COLORS_LIST = [
    { name: 'Navy Blue', hex: '#1e3a8a', class: 'bg-blue-900' },
    { name: 'Crimson Red', hex: '#991b1b', class: 'bg-red-800' },
    { name: 'Golden Yellow', hex: '#eab308', class: 'bg-yellow-500' },
    { name: 'Charcoal Black', hex: '#18181b', class: 'bg-zinc-900' },
    { name: 'Forest Green', hex: '#166534', class: 'bg-green-800' },
  ];

  const ActiveIconComponent = getLogoIcon(logoIconName);

  return (
    <div id="hero-banner-root" className="relative w-full overflow-hidden bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8">
        
        {/* Brandora Official Brand Statement */}
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <span className="text-[10px] sm:text-xs font-black tracking-[0.2em] uppercase text-orange-600 font-mono">
              BRANDORA &bull; PRINT · APPAREL · MERCHANDISE
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Your Brand. <span className="bg-gradient-to-r from-orange-600 via-rose-600 to-indigo-600 bg-clip-text text-transparent">Our Canvas.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto">
            From custom T-shirts and corporate merchandise to premium printing, business stationery, bags, and promotional products, Brandora brings your branding needs together in one place.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setActivePage('all-products')}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span>Explore Products</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActivePage('bulk-order')}
              className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs sm:text-sm rounded-xl shadow-xs hover:border-slate-300 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span>Request a Bulk Quote</span>
            </button>
          </div>
        </div>

        {/* ----------------------------------------------------
            TOP HERO SLIDE DECK (PRESERVED)
            ---------------------------------------------------- */}
        <div 
          id="hero-banner-container"
          className="relative w-full aspect-[21/9] sm:aspect-[21/8] md:aspect-[21/7] rounded-xl sm:rounded-2xl overflow-hidden shadow-xs border border-slate-200/60 bg-slate-100 group"
        >
          <div 
            className="relative w-full h-full cursor-pointer" 
            onClick={() => setActivePage('all-products')}
            title="Click to view all products"
          >
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={current}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: 'spring', stiffness: 300, damping: 30 },
                  opacity: { duration: 0.25 }
                }}
                className="absolute inset-0 w-full h-full"
              >
                <img
                  src={SLIDES[current]}
                  alt={`Premium Banner Slide ${current + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/5 transition-colors duration-300 pointer-events-none" />
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs shadow-md border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-white hover:text-rose-600 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none z-20 cursor-pointer"
            title="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs shadow-md border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-white hover:text-rose-600 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none z-20 cursor-pointer"
            title="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-slate-950/40 backdrop-blur-xs px-3 py-1.5 rounded-full">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  handleDotClick(idx);
                }}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === current 
                    ? 'bg-rose-500 w-6' 
                    : 'bg-white/70 hover:bg-white'
                }`}
                title={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* ----------------------------------------------------
            DYNAMIC & INTERACTIVE DESIGN STUDIO WORKSPACE
            ---------------------------------------------------- */}
        <div className="mt-12 mb-10 px-4 sm:px-0 text-left">
          
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-rose-500 tracking-widest uppercase bg-rose-50 px-3 py-1.5 rounded-full inline-block">
              Interactive Branding Lab
            </span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
              Personalize Your Premium Swag Kit
            </h2>
            <p className="text-sm text-slate-500 font-light mt-1.5">
              Select any card to change its properties. Watch your custom brand identity assemble on the central corporate gift collection deck in real-time!
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
            
            {/* ==========================================
                LEFT COLUMN (T-Shirts & Badges)
                ========================================== */}
            <div className="flex flex-col gap-6">
              
              {/* Card 1: Collar T-shirts */}
              <div className="flex flex-col justify-between bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
                <div className="p-4 space-y-4">
                  {/* Dynamic graphic display */}
                  <div className="bg-slate-50/50 p-2 rounded-xl border border-slate-100 flex items-center justify-center relative overflow-hidden group/tshirt">
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img 
                        src="https://res.cloudinary.com/aozorcfz/image/upload/v1783663223/Screenshot_2026-07-10_at_11.27.21_AM_u0hfpx.png" 
                        alt="Customized Collar T-Shirt" 
                        className="w-full h-full max-h-[140px] object-contain drop-shadow-sm rounded-lg cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 z-10"
                        referrerPolicy="no-referrer"
                        onClick={() => setActivePage('tshirt-detail')}
                        title="Click to customize this Polo T-Shirt"
                      />
                      
                      {/* Interactive Customize Badge Overlay */}
                      <div 
                        onClick={() => setActivePage('tshirt-detail')}
                        className="absolute inset-0 bg-slate-950/5 hover:bg-slate-950/20 flex items-center justify-center transition-colors duration-300 cursor-pointer rounded-lg"
                        title="Click to customize this Polo T-Shirt"
                      >
                        <span className="bg-orange-600/90 text-white text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded shadow-md border border-orange-400/20 opacity-0 group-hover/tshirt:opacity-100 transform translate-y-2 group-hover/tshirt:translate-y-0 transition-all duration-300 z-20">
                          Customize Live
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Controls */}
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Select Corporate Color: <span className="text-slate-800 font-black">{poloColorName}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {COLORS_LIST.map((col) => (
                          <button
                            key={col.name}
                            onClick={() => {
                              setPoloColor(col.hex);
                              setPoloColorName(col.name);
                            }}
                            className={`w-6 h-6 rounded-full ${col.class} border-2 relative transition-all cursor-pointer ${
                              poloColor === col.hex 
                                ? 'border-rose-500 scale-110 ring-2 ring-rose-200' 
                                : 'border-transparent hover:scale-105'
                            }`}
                            title={col.name}
                          >
                            {poloColor === col.hex && (
                              <Check className="w-3 h-3 text-white absolute inset-0 m-auto" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Available Sizes</span>
                      <div className="flex items-center gap-1.5">
                        {['S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                          <button
                            key={size}
                            onClick={() => setPoloSize(size)}
                            className={`w-8 h-8 rounded-md text-xs font-bold transition-all border cursor-pointer ${
                              poloSize === size 
                                ? 'bg-slate-900 border-slate-900 text-white shadow-sm' 
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Logo Icon</span>
                        <div className="grid grid-cols-4 gap-1">
                          {['star', 'crown', 'shield', 'hexagon'].map((ic) => {
                            const Comp = getLogoIcon(ic);
                            return (
                              <button
                                key={ic}
                                onClick={() => setLogoIconName(ic)}
                                className={`p-1.5 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
                                  logoIconName === ic 
                                    ? 'bg-amber-500/10 border-amber-500 text-amber-600' 
                                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                                }`}
                                title={ic}
                              >
                                <Comp className="w-3.5 h-3.5" />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Logo Embroidery</span>
                        <input
                          type="text"
                          maxLength={12}
                          value={logoText}
                          onChange={(e) => setLogoText(e.target.value)}
                          className="w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:border-rose-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                {/* Visual Label matching requested styles */}
                <div className="bg-slate-900 text-white text-center py-2.5 px-4 font-black text-xs uppercase tracking-wider border-t border-slate-800">
                  Customized Collar T-Shirts
                </div>
              </div>

              {/* Card 2: Customized Magnetic Badges */}
              <div className="flex flex-col justify-between bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
                <div className="p-4 space-y-4">
                  {/* Dynamic preview */}
                  <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden">
                    <BadgeMockup finish={badgeFinish} shape={badgeShape} text={badgeText} logoIconName={logoIconName} />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Badge Shape</span>
                      <div className="flex items-center gap-1.5">
                        {(['rectangle', 'circle', 'oval'] as const).map((sh) => (
                          <button
                            key={sh}
                            onClick={() => setBadgeShape(sh)}
                            className={`flex-1 py-1.5 px-2 text-[10px] font-bold uppercase rounded-md border transition-all cursor-pointer ${
                              badgeShape === sh 
                                ? 'bg-slate-900 border-slate-900 text-white' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {sh}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Metal Finish</span>
                        <div className="flex gap-1.5">
                          {(['silver', 'gold', 'black'] as const).map((fin) => (
                            <button
                              key={fin}
                              onClick={() => setBadgeFinish(fin)}
                              className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-all ${
                                fin === 'gold' 
                                  ? 'bg-gradient-to-br from-amber-300 to-amber-500' 
                                  : fin === 'black' 
                                  ? 'bg-zinc-900' 
                                  : 'bg-slate-300'
                              } ${
                                badgeFinish === fin ? 'border-rose-500 scale-110 ring-2 ring-rose-200' : 'border-transparent'
                              }`}
                              title={fin}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Engraved Text</span>
                        <input
                          type="text"
                          maxLength={15}
                          value={badgeText}
                          onChange={(e) => setBadgeText(e.target.value)}
                          className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md focus:border-rose-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-slate-900 text-white text-center py-2.5 px-4 font-black text-xs uppercase tracking-wider border-t border-slate-800">
                  Customized Magnetic Badges
                </div>
              </div>

            </div>

            {/* ==========================================
                CENTER COLUMN (Corporate Swag Showcase Board)
                ========================================== */}
            <div className="lg:col-span-2 flex flex-col justify-between bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden group min-h-[500px]">
              {/* Outer decorative brand outline card lines */}
              <div className="absolute inset-4 border border-dashed border-slate-100 pointer-events-none rounded-2xl" />
              
              <div className="relative w-full h-full flex flex-col items-center justify-center z-10 my-auto p-2">
                <img 
                  src="https://res.cloudinary.com/aozorcfz/image/upload/v1783664409/9e9903a5-819c-4dd6-a4e1-cf1f2db4eeff_j5lypy.png" 
                  alt="Premium Customized Corporate Gifts Showcase" 
                  className="w-full h-auto max-h-[460px] object-contain rounded-2xl drop-shadow-sm transition-transform duration-300 group-hover:scale-[1.01]"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Order Now Trigger Panel */}
              <div className="relative z-10 pt-4 text-center border-t border-slate-100">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-black text-sm uppercase tracking-wider rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2 mx-auto"
                >
                  <ShoppingBag className="w-4 h-4 text-rose-200" />
                  <span>ORDER NOW</span>
                </button>
                <span className="text-[9px] font-mono text-slate-400 uppercase mt-2.5 block tracking-widest">
                  Bulk order discounts apply automatically starting from 50 units
                </span>
              </div>
            </div>

            {/* ==========================================
                RIGHT COLUMN (Pens & Keychains)
                ========================================== */}
            <div className="flex flex-col gap-6">
              
              {/* Card 3: Executive Pens */}
              <div className="flex flex-col justify-between bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
                <div className="p-4">
                  <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden flex items-center justify-center p-2 h-[268px]">
                    <img 
                      src="https://res.cloudinary.com/aozorcfz/image/upload/v1783664638/bc88defc-6c6a-4188-aa26-7540c3dc0c30_plrnxn.png" 
                      alt="Customized Executive Pens" 
                      className="w-full h-full object-contain drop-shadow-sm rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
                <div className="bg-slate-900 text-white text-center py-2.5 px-4 font-black text-xs uppercase tracking-wider border-t border-slate-800">
                  Customized Metal Pens
                </div>
              </div>

              {/* Card 4: Customized Metal Keychains */}
              <div className="flex flex-col justify-between bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group">
                <div className="p-4 space-y-4">
                  <div className="bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden flex items-center justify-center p-2 h-[120px]">
                    <img 
                      src="https://res.cloudinary.com/aozorcfz/image/upload/v1783664513/db7513af-9f2c-47c1-9321-ec0ebe3d7bfe_ukgzmw.png" 
                      alt="Customized Metal Keychains" 
                      className="w-full h-full object-contain drop-shadow-sm rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Keychain Medal Shape</span>
                      <div className="flex gap-1.5">
                        {(['rectangle', 'shield', 'circle'] as const).map((sh) => (
                          <button
                            key={sh}
                            onClick={() => setKeychainShape(sh)}
                            className={`flex-1 py-1.5 text-[9px] font-bold uppercase rounded-md border cursor-pointer transition-all ${
                              keychainShape === sh 
                                ? 'bg-slate-900 border-slate-900 text-white' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {sh}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Double Side Engrave Text</span>
                      <input
                        type="text"
                        maxLength={15}
                        value={keychainText}
                        onChange={(e) => setKeychainText(e.target.value)}
                        placeholder="Type Tag..."
                        className="w-full px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:border-rose-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-slate-900 text-white text-center py-2.5 px-4 font-black text-xs uppercase tracking-wider border-t border-slate-800">
                  Customized Metal Keychains
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ----------------------------------------------------
          ORDER NOW CONFIGURATION MODAL
          ---------------------------------------------------- */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs cursor-pointer"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl z-10 border border-slate-100 text-left"
            >
              
              {/* Header */}
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base tracking-tight uppercase flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                    <span>Your Custom Swag Pack Swatch</span>
                  </h3>
                  <p className="text-[10px] text-slate-300 font-mono tracking-widest mt-0.5">
                    CONFIGURED IDENTITIES RECOGNIZED
                  </p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content Form */}
              <form onSubmit={handleApplyQuoteRequest} className="p-6 space-y-5">
                
                {quoteSuccess ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center text-center py-12 space-y-4"
                  >
                    <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <Check className="w-10 h-10 stroke-[3]" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xl font-bold text-slate-900">Customizer Dispatched!</h4>
                      <p className="text-xs text-slate-500 max-w-sm font-light">
                        We have compiled your exact configurations ({poloColorName} Polo sizes, {badgeFinish} finish badges, engraved pens and {keychainShape} keychains). Our swatches design desk will mail you back a formal mockup layout with high-resolution layout grids in 15 minutes!
                      </p>
                    </div>
                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      Processing Custom Request Quote ID: SWG-{Math.floor(1000 + Math.random() * 9000)}
                    </p>
                  </motion.div>
                ) : (
                  <>
                    {/* Item list layout review */}
                    <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                        Swag Pack Components Overview:
                      </h4>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>Polo: <strong className="text-slate-900 font-bold">{poloColorName}</strong> (Size {poloSize})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>Cap: <strong className="text-slate-900 font-bold">{poloColorName}</strong> (Logo: {logoText})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>Pen: <strong className="text-slate-900 font-bold">{penFinish === 'black' ? 'Matte Black' : 'Gold'}</strong> (Engrave: "{penText}")</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          <span>Badge: <strong className="text-slate-900 font-bold">{badgeShape}</strong> ({badgeFinish} Metal)</span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity selectors */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        Required Order Quantity: <strong className="text-rose-600 font-black text-sm">{quoteQty} units</strong>
                      </label>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setQuoteQty(prev => Math.max(50, prev - 50))}
                          className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <input
                          type="range"
                          min="50"
                          max="2000"
                          step="50"
                          value={quoteQty}
                          onChange={(e) => setQuoteQty(Number(e.target.value))}
                          className="flex-1 accent-rose-500 cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() => setQuoteQty(prev => Math.min(2000, prev + 50))}
                          className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-light">
                        *Minimum order quantity for customized corporate packages is 50 units.
                      </span>
                    </div>

                    {/* Contact fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Company / Brand Name *</label>
                        <input
                          type="text"
                          required
                          value={corporateName}
                          onChange={(e) => setCorporateName(e.target.value)}
                          placeholder="Acme Corporation Ltd"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-rose-500 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Business Corporate Email *</label>
                        <input
                          type="email"
                          required
                          value={corporateEmail}
                          onChange={(e) => setCorporateEmail(e.target.value)}
                          placeholder="purchase@acme.com"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-rose-500 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Corporate Contact Phone *</label>
                        <input
                          type="tel"
                          required
                          value={corporatePhone}
                          onChange={(e) => setCorporatePhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-rose-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Action */}
                    <button
                      type="submit"
                      className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-rose-200" />
                      <span>Submit Customized Bulk Swag Inquiry</span>
                    </button>
                  </>
                )}
              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
