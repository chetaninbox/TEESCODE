import { useState, useEffect, useRef } from 'react';
import { Sparkles, Play, Pause, Volume2, VolumeX, ArrowRight, X } from 'lucide-react';

interface CategoryScrollProps {
  onSelectCategory: (catId: string | null) => void;
  selectedCategory: string | null;
}

export default function CategoryScroll({ onSelectCategory, selectedCategory }: CategoryScrollProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Custom circular categories representing the exact items with video / image assets
  const CIRCLE_BADGES = [
    {
      id: 'making',
      label: 'Making',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670007/From_Klickpin.com-_Crochet_Project_Ideas_Inspiration_for_Winter-pin-id-26458716563352631_oo48ug.mp4',
      image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=200',
      category: 'office',
      description: 'Go behind the scenes of our premium custom manufacturing process. Watch precision machinery craft bespoke branding solutions with absolute perfection.',
    },
    {
      id: 'badges',
      label: 'Badges',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783669997/From_Klickpin.com-_Beautiful_gratitude_lines_for_boards_that_feel_current_and_with_timeless_style_that_feel_calm_and_cl-pin-id-989525349367075457_c7kihp.mp4',
      image: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&q=80&w=200',
      category: 'office',
      description: 'Our classic embossed leather, metallic, and acrylic branding plates. Crafted with clean lines that feel calm, current, and timelessly professional.',
    },
    {
      id: 'pen-set',
      label: '6 In 1 Pen Set',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670754/From_Klickpin.com-_Viral_Pinterest_Marketing_Tips_for_2026-pin-id-850265604678550696_swity6.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669993/From_Klickpin.com-_Recreate_this_cozy_wedding_favors_roundup_perfect_for_saving_sharing_and_recreating_later_using_simple_ideas_you_can_actually_p_io8gco.jpg',
      category: 'office',
      description: 'A multi-functional elite writing kit. Combines multi-color ink refills, smart stylus tips, and custom laser-engraved details inside an exquisite gift box.',
    },
    {
      id: 'mobile-stand',
      label: 'Mobile Stand',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670747/From_Klickpin.com-_Cozy_small_bedroom_decor_ideas_that_help_you_create_a_polished_look_with_very_simple_and_affordable_details_for_beginners_who_w_adrcgy.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669992/From_Klickpin.com-_Nail_design_inspiration_that_look_expensive_while_staying_practical_realistic_and_beginner_friendly_for_anyone_who_wants_easy_b_dllc2f.jpg',
      category: 'tech',
      description: 'Solid aluminum-alloy smartphone and tablet desk docks. Designed for clean cable routing, adjustable angles, and premium laser-etched logos.',
    },
    {
      id: 'metal-pens',
      label: 'Metal Pens',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783669997/From_Klickpin.com-_Beautiful_gratitude_lines_for_boards_that_feel_current_and_with_timeless_style_that_feel_calm_and_cl-pin-id-989525349367075457_c7kihp.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669992/From_Klickpin.com-_Ocean-inspired_sea_breeze_moments_for_people_who_love_beauty_today_for_ocean_lovers_everywhere-pin-id-1122240800905078683_wk2nmk.jpg',
      category: 'office',
      description: 'Heavyweight, premium twist-action brass writing instruments with smooth gliding German-refill inks. Perfectly weighted for signature confidence.',
    },
    {
      id: 'metal-keychain',
      label: 'Metal Keychain',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783669997/From_Klickpin.com-_Beautiful_gratitude_lines_for_boards_that_feel_current_and_with_timeless_style_that_feel_calm_and_cl-pin-id-989525349367075457_c7kihp.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669990/From_Klickpin.com-_Love_these_viral_ways_to_style_your_motivational_words_that_bring_style_function_and_personality_together_with_smart_steps_cute_doqgj3.jpg',
      category: 'office',
      description: 'Bespoke split-ring metallic key chains coupled with vegan leather tags. A humble yet powerful daily reminder of your professional brand identity.',
    },
    {
      id: 'variants-1',
      label: 'Variants',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670007/From_Klickpin.com-_Crochet_Project_Ideas_Inspiration_for_Winter-pin-id-26458716563352631_oo48ug.mp4',
      image: 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&q=80&w=200',
      category: 'office',
      description: 'Dozens of premium combinations across different textures, sizes, and finishes. Tailor every detail to create unique brand assets for your team.',
    },
    {
      id: 'colors',
      label: 'Colors',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783669997/From_Klickpin.com-_Beautiful_gratitude_lines_for_boards_that_feel_current_and_with_timeless_style_that_feel_calm_and_cl-pin-id-989525349367075457_c7kihp.mp4',
      image: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=200',
      category: 'apparel',
      description: 'Choose from our carefully balanced seasonal color palettes. Dyed-to-match branding fabric guarantees pristine, high-fidelity matches for your guidelines.',
    },
    {
      id: 'variants-2',
      label: 'Variants 2',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670847/From_Klickpin.com-_Explore_these_27_Cozy_productive_morning_routine_ideas_that_are_perfect_when_you_want_something_stylish_modern_and_easy_to_copy_ykmmj2.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669993/From_Klickpin.com-_Recreate_this_cozy_wedding_favors_roundup_perfect_for_saving_sharing_and_recreating_later_using_simple_ideas_you_can_actually_p_io8gco.jpg',
      category: 'office',
      description: 'Explore our versatile aesthetic collections that are cozy, stylish, modern, and easily customisable for any corporate theme or workspace orientation.',
    },
    {
      id: 'variants-3',
      label: 'Variants 3',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670759/From_Klickpin.com-_48_Bold_Glowy_Skin_Tips-pin-id-638737159686956701_cvnaqr.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669992/From_Klickpin.com-_Nail_design_inspiration_that_look_expensive_while_staying_practical_realistic_and_beginner_friendly_for_anyone_who_wants_easy_b_dllc2f.jpg',
      category: 'tech',
      description: 'Stunning premium accessories that look premium and expensive while remaining practical, functional, and highly convenient for modern active professionals.',
    },
    {
      id: 'fabric-quality',
      label: 'Fabric Quality',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670754/From_Klickpin.com-_Viral_Pinterest_Marketing_Tips_for_2026-pin-id-850265604678550696_swity6.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669992/From_Klickpin.com-_Ocean-inspired_sea_breeze_moments_for_people_who_love_beauty_today_for_ocean_lovers_everywhere-pin-id-1122240800905078683_wk2nmk.jpg',
      category: 'apparel',
      description: 'Uncompromising corporate apparel material standards. Learn viral marketing and premium fabric selection methodologies for absolute top quality.',
    },
    {
      id: 'quality',
      label: 'Quality Studio',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670751/From_Klickpin.com-_Viral_Pinterest_Marketing_Tips_for_2026-pin-id-850265604678550696_1_nodtaj.mp4',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669990/From_Klickpin.com-_Love_these_viral_ways_to_style_your_motivational_words_that_bring_style_function_and_personality_together_with_smart_steps_cute_doqgj3.jpg',
      category: 'apparel',
      description: 'Observe dynamic content flows and branding strategies that bring style, function, and personality together with smart steps and flawless execution.',
    },
    {
      id: 'packaging',
      label: 'Packaging',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670007/From_Klickpin.com-_Crochet_Project_Ideas_Inspiration_for_Winter-pin-id-26458716563352631_oo48ug.mp4',
      image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=200',
      category: 'kits',
      description: 'Custom premium rigid packaging boxes fitted with precise dual-layer EVA foam inserts. Creating a highly memorable unboxing experience for clients.',
    },
    {
      id: 'exclusive-gift-set',
      label: 'Exclusive Gift Set',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783669997/From_Klickpin.com-_Beautiful_gratitude_lines_for_boards_that_feel_current_and_with_timeless_style_that_feel_calm_and_cl-pin-id-989525349367075457_c7kihp.mp4',
      image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=200',
      category: 'kits',
      description: 'Luxury corporate hampers and custom-curated VIP gift packs containing temperature-retentive bottles, notebooks, and smart tech gears.',
    },
    {
      id: 'factory-tour',
      label: 'Factory Tour',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669993/From_Klickpin.com-_Recreate_this_cozy_wedding_favors_roundup_perfect_for_saving_sharing_and_recreating_later_using_simple_ideas_you_can_actually_p_io8gco.jpg',
      category: 'office',
      description: 'Observe sustainable manufacturing first-hand. High throughput assembly systems coupled with ethical materials sourcing for your green initiatives.',
    },
    {
      id: 'curation',
      label: 'Curation Feed',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670847/From_Klickpin.com-_Explore_these_27_Cozy_productive_morning_routine_ideas_that_are_perfect_when_you_want_something_stylish_modern_and_easy_to_copy_ykmmj2.mp4',
      image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=200',
      category: 'kits',
      description: 'A beautifully organized and curated aesthetic showcase, demonstrating how modern productive morning routines align with bespoke office kits.',
    },
    {
      id: 'wellness',
      label: 'Wellness Glow',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670759/From_Klickpin.com-_48_Bold_Glowy_Skin_Tips-pin-id-638737159686956701_cvnaqr.mp4',
      image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=200',
      category: 'kits',
      description: 'Corporate self-care kits designed to bring healthy, radiant energy to your employees’ desks. Includes organic scrubs, herbal remedies, and hydration bottles.',
    },
    {
      id: 'viral-promo',
      label: 'Viral Promo',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670754/From_Klickpin.com-_Viral_Pinterest_Marketing_Tips_for_2026-pin-id-850265604678550696_swity6.mp4',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=200',
      category: 'tech',
      description: 'Strategic marketing and promotional products that drive brand visibility. Tailored templates and physical merch designed to go viral and make impressions.',
    },
    {
      id: 'design-lab',
      label: 'Design Lab',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670751/From_Klickpin.com-_Viral_Pinterest_Marketing_Tips_for_2026-pin-id-850265604678550696_1_nodtaj.mp4',
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=200',
      category: 'tech',
      description: 'Our premium collaborative visual playground where brand strategy meets high-density custom merchandise. We turn creative concepts into corporate staples.',
    },
    {
      id: 'cozy-space',
      label: 'Cozy Space',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670747/From_Klickpin.com-_Cozy_small_bedroom_decor_ideas_that_help_you_create_a_polished_look_with_very_simple_and_affordable_details_for_beginners_who_w_adrcgy.mp4',
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=200',
      category: 'office',
      description: 'Transform workstations into polished, comfortable, and warm creative spaces with our custom candles, wool-felt organizers, and comfort accessories.',
    },
    {
      id: 'craft-station',
      label: 'Craft Station',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783670007/From_Klickpin.com-_Crochet_Project_Ideas_Inspiration_for_Winter-pin-id-26458716563352631_oo48ug.mp4',
      image: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&q=80&w=200',
      category: 'office',
      description: 'Bespoke artisanal hand-woven elements combined with sleek modern desk accessories. Creates a welcoming, warm, and highly personalized workspace.',
    },
    {
      id: 'gratitude',
      label: 'Gratitude Board',
      video: 'https://res.cloudinary.com/aozorcfz/video/upload/v1783669997/From_Klickpin.com-_Beautiful_gratitude_lines_for_boards_that_feel_current_and_with_timeless_style_that_feel_calm_and_cl-pin-id-989525349367075457_c7kihp.mp4',
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=200',
      category: 'office',
      description: 'Beautifully styled motivational chalkboards, premium gratitude boards, and customized acrylic planners that feel calm, current, and timeless.',
    },
    {
      id: 'luxury-leather',
      label: 'Luxury Leather',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669992/From_Klickpin.com-_Nail_design_inspiration_that_look_expensive_while_staying_practical_realistic_and_beginner_friendly_for_anyone_who_wants_easy_b_dllc2f.jpg',
      category: 'office',
      description: 'Handstitched full-grain vegan leather desk mats, document portfolios, and charging trays designed to convey ultimate executive authority.',
    },
    {
      id: 'ocean-theme',
      label: 'Ocean Breeze',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669992/From_Klickpin.com-_Ocean-inspired_sea_breeze_moments_for_people_who_love_beauty_today_for_ocean_lovers_everywhere-pin-id-1122240800905078683_wk2nmk.jpg',
      category: 'kits',
      description: 'Coastal-themed sustainable corporate packs. Features sea-salt home diffuser scents, recycled oceanic plastic tumblers, and cool blue pastel stationery.',
    },
    {
      id: 'motivation-core',
      label: 'Motivation Core',
      image: 'https://res.cloudinary.com/aozorcfz/image/upload/v1783669990/From_Klickpin.com-_Love_these_viral_ways_to_style_your_motivational_words_that_bring_style_function_and_personality_together_with_smart_steps_cute_doqgj3.jpg',
      category: 'apparel',
      description: 'Premium apparel and canvas art embedded with high-contrast, elegant typography prints to inspire, encourage, and drive daily excellence.',
    }
  ];

  // Repeat all circles to make a continuous infinite horizontal scroll feed
  const ALL_BADGES = [...CIRCLE_BADGES, ...CIRCLE_BADGES];

  const activeBadge = ALL_BADGES[activeIdx];

  // Control video play state on active index and modal change
  useEffect(() => {
    if (videoRef.current) {
      if (isModalOpen && isPlaying) {
        videoRef.current.play().catch((err) => console.log('Video error:', err));
      } else {
        videoRef.current.pause();
      }
    }
  }, [activeIdx, isPlaying, isModalOpen]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch((err) => console.log('Video play error:', err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <section className="py-6 bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Categories Horizontal Scroll Container with exactly 1mm (gap-[4px]) spacing */}
        <div className="flex items-center gap-[4px] sm:gap-[6px] overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent -mx-4 px-4 sm:-mx-6 sm:px-6 justify-start">
          
          {ALL_BADGES.map((badge, idx) => {
            const isSelected = activeIdx === idx;
            return (
              <button
                key={`${badge.id}-${idx}`}
                onClick={() => {
                  setActiveIdx(idx);
                  setIsPlaying(true);
                  setIsModalOpen(true);
                }}
                className="flex flex-col items-center gap-1 shrink-0 group focus:outline-none"
              >
                {/* Visual circle with thin hot-pink outer ring matching screenshots */}
                <div className={`p-[2px] rounded-full border bg-white transition-all duration-300 group-hover:scale-105 group-hover:shadow-md ${isSelected && isModalOpen ? 'border-orange-500 scale-105 shadow-md ring-2 ring-orange-500/20' : 'border-pink-600/80 group-hover:border-orange-500'}`}>
                  <div className="w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] rounded-full overflow-hidden relative border border-slate-100 bg-slate-50">
                    
                    {/* Render video loop inside circle badges if video is available */}
                    {badge.video ? (
                      <video
                        src={badge.video}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        muted
                        loop
                        playsInline
                        autoPlay
                      />
                    ) : null}

                    {/* Image tag kept inside DOM and absolutely placed/opacity-0 if video is playing to comply with CSS selectors */}
                    <img
                      src={badge.image}
                      alt={badge.label}
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${badge.video ? 'absolute inset-0 opacity-0 pointer-events-none' : ''}`}
                      referrerPolicy="no-referrer"
                    />

                    {/* Soft dark overlay */}
                    <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
                  </div>
                </div>

                {/* Title styled with elegant lightweight typography and closer spacing */}
                <span className={`text-[11px] sm:text-[12px] font-semibold tracking-tight transition-colors duration-200 ${isSelected && isModalOpen ? 'text-orange-600' : 'text-slate-800 group-hover:text-orange-600'}`}>
                  {badge.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Highlight Media Player Card as a Beautiful Pop-up Modal */}
        {isModalOpen && activeBadge && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            {/* Dark Backdrop */}
            <div 
              className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
              onClick={() => setIsModalOpen(false)}
            />
            
            {/* Modal Card Box */}
            <div className="bg-slate-950 text-white rounded-[24px] overflow-hidden max-w-md w-full border border-slate-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200">
              
              {/* Elegant Close Button inside/over Modal */}
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 z-50 p-2 bg-black/60 hover:bg-black/90 border border-white/10 rounded-full text-slate-300 hover:text-white transition-all cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Media Container (Video/Image Screen) */}
              <div className="w-full aspect-video relative bg-black overflow-hidden flex items-center justify-center shrink-0 border-b border-slate-900">
                {activeBadge.video ? (
                  <video
                    ref={videoRef}
                    src={activeBadge.video}
                    className="w-full h-full object-cover"
                    muted={isMuted}
                    loop
                    playsInline
                    autoPlay
                  />
                ) : (
                  <img
                    src={activeBadge.image}
                    alt={activeBadge.label}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}

                {/* Glowing Hot-Spot Badge Overlay */}
                <div className="absolute top-4 left-4 bg-orange-600/90 backdrop-blur-md text-white text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full uppercase flex items-center gap-1.5 shadow-lg border border-orange-400/30">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  <span>STUDIO STREAM</span>
                </div>

                {/* Video Controls Panel if active badge has video */}
                {activeBadge.video && (
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/40 backdrop-blur-md border border-white/10 rounded-xl p-2.5 shadow-xl transition-opacity duration-300 hover:bg-black/65">
                    <button
                      onClick={togglePlay}
                      className="p-1.5 bg-white/20 hover:bg-white/40 text-white rounded-lg transition-all"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                    </button>

                    <div className="text-[10px] font-mono text-slate-300 select-none">
                      {isPlaying ? 'Highlight Playing' : 'Playback Paused'}
                    </div>

                    <button
                      onClick={toggleMute}
                      className="p-1.5 bg-white/20 hover:bg-white/40 text-white rounded-lg transition-all"
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                )}
              </div>

              {/* Info Details & Call to Action */}
              <div className="p-6 flex flex-col justify-between items-start text-left bg-slate-950/85 backdrop-blur-md">
                <div className="space-y-4 w-full">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black tracking-widest text-orange-500 uppercase">Interactive Studio Highlight</span>
                    <span className="text-slate-700">•</span>
                    <span className="text-[10px] font-mono text-slate-400 capitalize">{activeBadge.id} Feed</span>
                  </div>

                  <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                    <span>{activeBadge.label}</span>
                    <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    {activeBadge.description}
                  </p>
                </div>

                <div className="pt-6 w-full">
                  <button
                    onClick={() => {
                      onSelectCategory(activeBadge.category);
                      setIsModalOpen(false);
                    }}
                    className="w-full px-6 py-3 bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-950/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer border border-orange-400/20"
                  >
                    <span>View Customized {activeBadge.label} Collection</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
