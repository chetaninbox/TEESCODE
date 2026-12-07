import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, BookOpen, Star } from 'lucide-react';
import { BlogPost } from '../types';

interface BlogsCarouselProps {
  blogs: BlogPost[];
  onSelectBlog: (blog: BlogPost) => void;
}

// Media renderer that auto-plays/pauses and loops videos elegantly
function CarouselMedia({ blog, isActive }: { blog: BlogPost; isActive: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        // Play the video when active
        videoRef.current.play().catch((err) => {
          console.log("Video playback paused or interrupted:", err);
        });
      } else {
        // Pause and reset video when not active
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isActive]);

  if (blog.video) {
    return (
      <video
        ref={videoRef}
        src={blog.video}
        className="w-full h-full object-cover transition-transform duration-700"
        muted
        loop
        playsInline
      />
    );
  }

  return (
    <img
      src={blog.image}
      alt={blog.title}
      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      referrerPolicy="no-referrer"
    />
  );
}

export default function BlogsCarousel({ blogs, onSelectBlog }: BlogsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(2); // Start with third item (index 2) as active

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + blogs.length) % blogs.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % blogs.length);
  };

  // Auto scroll every 5 seconds, pausing if the currently highlighted item is a video
  useEffect(() => {
    const currentBlog = blogs[activeIndex];
    if (currentBlog && currentBlog.video) {
      // Keep video playing uninterrupted
      return;
    }
    const timer = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(timer);
  }, [blogs.length, activeIndex]);

  // Helper to calculate relative distance from activeIndex with wrapping
  const getRelativePosition = (index: number) => {
    const len = blogs.length;
    let diff = index - activeIndex;
    
    // Wrap around for circular feel
    if (diff > len / 2) diff -= len;
    if (diff < -len / 2) diff += len;
    
    return diff;
  };

  return (
    <div className="w-full py-12 bg-slate-50 relative overflow-hidden flex flex-col items-center">
      {/* Custom Styles for 3D/Perspective 5-Card Layout */}
      <style>{`
        .carousel-perspective {
          perspective: 1200px;
        }

        .blog-carousel-card {
          position: absolute;
          transition: all 0.7s cubic-bezier(0.25, 1, 0.5, 1);
          width: 135px;
          height: 250px;
        }
        @media (min-width: 640px) {
          .blog-carousel-card {
            width: 185px;
            height: 330px;
          }
        }
        @media (min-width: 1024px) {
          .blog-carousel-card {
            width: 235px;
            height: 410px;
          }
        }

        /* 5-Card Positioning */
        /* Center (Active) */
        .card-pos-0 {
          transform: translateX(0) translateZ(80px) scale(1.1);
          z-index: 30;
          opacity: 1;
        }

        /* Left Adjacent (-1) */
        .card-pos-minus-1 {
          transform: translateX(-78%) translateZ(-30px) scale(0.88);
          z-index: 20;
          opacity: 0.85;
        }
        @media (min-width: 640px) {
          .card-pos-minus-1 {
            transform: translateX(-98%) translateZ(-30px) scale(0.88);
          }
        }
        @media (min-width: 1024px) {
          .card-pos-minus-1 {
            transform: translateX(-108%) translateZ(-30px) scale(0.88);
          }
        }

        /* Right Adjacent (1) */
        .card-pos-1 {
          transform: translateX(78%) translateZ(-30px) scale(0.88);
          z-index: 20;
          opacity: 0.85;
        }
        @media (min-width: 640px) {
          .card-pos-1 {
            transform: translateX(98%) translateZ(-30px) scale(0.88);
          }
        }
        @media (min-width: 1024px) {
          .card-pos-1 {
            transform: translateX(108%) translateZ(-30px) scale(0.88);
          }
        }

        /* Left Outer (-2) - Smaller than adjacent */
        .card-pos-minus-2 {
          transform: translateX(-140%) translateZ(-120px) scale(0.68);
          z-index: 10;
          opacity: 0.45;
        }
        @media (min-width: 640px) {
          .card-pos-minus-2 {
            transform: translateX(-182%) translateZ(-120px) scale(0.72);
            opacity: 0.55;
          }
        }
        @media (min-width: 1024px) {
          .card-pos-minus-2 {
            transform: translateX(-202%) translateZ(-120px) scale(0.72);
            opacity: 0.55;
          }
        }

        /* Right Outer (2) - Smaller than adjacent */
        .card-pos-2 {
          transform: translateX(140%) translateZ(-120px) scale(0.68);
          z-index: 10;
          opacity: 0.45;
        }
        @media (min-width: 640px) {
          .card-pos-2 {
            transform: translateX(182%) translateZ(-120px) scale(0.72);
            opacity: 0.55;
          }
        }
        @media (min-width: 1024px) {
          .card-pos-2 {
            transform: translateX(202%) translateZ(-120px) scale(0.72);
            opacity: 0.55;
          }
        }
      `}</style>

      {/* Perspective Container */}
      <div className="relative w-full max-w-5xl h-[330px] sm:h-[450px] md:h-[480px] flex items-center justify-center px-4 carousel-perspective">
        
        {/* Navigation Buttons */}
        <button
          onClick={handlePrev}
          aria-label="Previous slide"
          className="absolute left-2 sm:left-4 z-40 p-2 sm:p-3 bg-white hover:bg-slate-100 text-slate-800 rounded-full shadow-lg border border-slate-200 transition-all duration-200 hover:scale-105"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          onClick={handleNext}
          aria-label="Next slide"
          className="absolute right-2 sm:right-4 z-40 p-2 sm:p-3 bg-white hover:bg-slate-100 text-slate-800 rounded-full shadow-lg border border-slate-200 transition-all duration-200 hover:scale-105"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* The 5-Card Frame Stack */}
        <div className="relative w-full h-full flex items-center justify-center">
          {blogs.map((blog, index) => {
            const rel = getRelativePosition(index);
            
            // Only display items within a relative distance of -2, -1, 0, 1, 2
            const isVisible = Math.abs(rel) <= 2;
            
            if (!isVisible) return null;

            // Resolve positioning class name
            let posClass = "";
            if (rel === 0) posClass = "card-pos-0 border-2 border-orange-500 shadow-[0_15px_40px_rgba(249,115,22,0.25)]";
            else if (rel === -1) posClass = "card-pos-minus-1 border border-slate-100 shadow-lg cursor-pointer";
            else if (rel === 1) posClass = "card-pos-1 border border-slate-100 shadow-lg cursor-pointer";
            else if (rel === -2) posClass = "card-pos-minus-2 border border-slate-100/50 shadow-md cursor-pointer pointer-events-none sm:pointer-events-auto";
            else if (rel === 2) posClass = "card-pos-2 border border-slate-100/50 shadow-md cursor-pointer pointer-events-none sm:pointer-events-auto";

            return (
              <div
                key={blog.id}
                onClick={() => rel !== 0 && setActiveIndex(index)}
                className={`blog-carousel-card bg-white rounded-[24px] sm:rounded-[32px] overflow-hidden select-none flex flex-col justify-between ${posClass}`}
              >
                {/* Image Section */}
                <div className="w-full h-full relative overflow-hidden group bg-slate-900">
                  <CarouselMedia blog={blog} isActive={rel === 0} />
                  
                  {/* Dark gradient overlay for text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

                  {/* Play / Action indicator in the center */}
                  <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${rel === 0 ? 'scale-100 opacity-100' : 'scale-90 opacity-0 pointer-events-none'}`}>
                    <button
                      onClick={(e) => {
                        if (rel === 0) {
                          e.stopPropagation();
                          onSelectBlog(blog);
                        } else {
                          setActiveIndex(index);
                        }
                      }}
                      className="p-3 sm:p-4 bg-white/20 backdrop-blur-md rounded-full border border-white/40 text-white shadow-xl hover:bg-white hover:text-orange-600 hover:scale-110 active:scale-95 transition-all duration-300"
                    >
                      <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                    </button>
                  </div>

                  {/* Category Badge */}
                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-orange-600 text-white text-[8px] sm:text-[9px] font-black tracking-widest px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full uppercase">
                    {blog.category}
                  </div>

                  {/* Stars indicators like the screenshot references */}
                  <div className="absolute bottom-16 sm:bottom-20 left-3 sm:left-4 right-3 sm:right-4 flex gap-0.5 justify-start">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  {/* Metadata and Title Overlays */}
                  <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 text-left">
                    <span className="text-[8px] sm:text-[9px] font-medium text-slate-300 uppercase tracking-wider block">
                      {blog.date} • {blog.readTime}
                    </span>
                    <h3 className="text-[10px] sm:text-xs md:text-sm font-black text-white leading-tight mt-1 tracking-tight line-clamp-2">
                      {blog.title}
                    </h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="flex gap-2 mt-6">
        {blogs.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${activeIndex === index ? 'w-6 bg-orange-600' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
          />
        ))}
      </div>
    </div>
  );
}
