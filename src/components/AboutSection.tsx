import { Sparkles, Trophy, Sprout, Heart, Target, Star, Users } from 'lucide-react';

export default function AboutSection() {
  const TIMELINE = [
    { year: '2020', title: 'Humble Foundations', desc: 'The business launched with 2 digital printing presses in Delhi, focusing on customized corporate diaries.' },
    { year: '2022', title: 'Automated Merchandise Hub', desc: 'We inaugurated a state-of-the-art 12,000 sq ft production facility equipped with Japanese multi-head embroidery machines and precision fiber laser markers.' },
    { year: '2024', title: 'Multi-Location Delivery Network', desc: 'Fulfillment capabilities expanded nationwide. We integrated multi-location split shipping across 1,500 cities for bulk onboarding projects.' },
    { year: '2026', title: 'Interactive Procurement Engine', desc: 'We scaled to serve over 20,000+ top corporates with our intelligent digital mock-ups and climate-positive carbon-neutral welcome kit customizers.' }
  ];

  const CORE_VALUES = [
    { title: 'Sovereign Quality', desc: 'From 240 GSM pique combed cotton apparel to food-grade 304 vacuum stainless flasks, our fabrics and structures are verified for multi-year durability.', icon: <Trophy className="w-5 h-5 text-orange-500" /> },
    { title: 'Eco-System Commitment', desc: 'As a corporate agency, we actively lead with carbon-neutral materials including recycled cork-journals, plantation bamboo wood items, and azofree organic dye prints.', icon: <Sprout className="w-5 h-5 text-emerald-500" /> },
    { title: 'Flawless GST Input Compliance', desc: 'We issue transparent tax invoices with HSN coding and state codes, ensuring you reclaim up to 18% Input Tax Credit easily.', icon: <Target className="w-5 h-5 text-blue-500" /> }
  ];

  const TEAM = [
    { name: 'Ananya Sharma', role: 'Chief Executive Officer', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200', bio: 'Former Supply Chain Director at Tata Brands, leading the company’s strategic corporate alliances.' },
    { name: 'Rohan Deshmukh', role: 'Head of Printing & Laser Etch', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200', bio: 'With 15+ years managing high-density embroidery and industrial printing processes.' },
    { name: 'Kunal G.', role: 'Chief Design Engineer', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', bio: 'Pioneered our interactive 3D logo digital preview system and onboarding welcome kits designs.' }
  ];

  return (
    <section className="py-16 bg-white text-left">
      <div className="max-w-5xl mx-auto px-6">
        
        {/* Banner */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1 px-3 py-1 bg-slate-900 rounded-full border border-slate-800 text-xs font-bold text-orange-400 mb-4 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The teescode.store Story</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-none mb-4">
            Forging Exceptional Brand Connections
          </h1>
          <p className="text-sm text-slate-500 font-light leading-relaxed">
            teescode.store is the destination for customized printing, apparel, corporate gifts, and branding merchandise.
          </p>
        </div>

        {/* Mission / Vision Split card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-950 mb-1.5">Our Strategic Mission</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-light">
                To simplify corporate gifting procurement for HR and marketing teams across India by offering interactive customization workspaces, standard bulk discount tiers, and split nationwide fulfillment.
              </p>
            </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-950 mb-1.5">Our Longterm Vision</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-light">
                To build India’s most sustainable, tech-integrated corporate marketplace. Aligning luxury corporate gifting with climate action by aiming for 100% biodegradable carbon-neutral materials by 2028.
              </p>
            </div>
          </div>
        </div>

        {/* Vertical Timeline */}
        <div className="mb-20">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-8 text-center flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-orange-500" />
            <span>Our Growth Timeline & Milestones</span>
          </h2>

          <div className="relative border-l-2 border-slate-100 ml-4 md:ml-32 space-y-8">
            {TIMELINE.map((item, idx) => (
              <div key={idx} className="relative pl-6 md:pl-8 group">
                {/* Timeline year on left for wide screens */}
                <span className="hidden md:block absolute -left-32 top-0.5 text-sm font-black text-slate-900 font-mono w-24 text-right">
                  {item.year}
                </span>

                {/* Bullet point circle */}
                <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-slate-900 border-2 border-white group-hover:bg-orange-500 transition-colors" />

                <div>
                  <span className="md:hidden text-xs font-black text-orange-600 font-mono block mb-0.5">
                    {item.year}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-light">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core values block */}
        <div className="mb-20">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-10 text-center">
            Our Core Procurement Pillars
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CORE_VALUES.map((val, idx) => (
              <div key={idx} className="p-5 rounded-2xl border border-slate-100 bg-white hover:border-slate-200 shadow-xs text-left">
                <div className="mb-3.5">{val.icon}</div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">{val.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-light">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership team info cards */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-10 text-center">
            Meet the Founders & Leaders
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TEAM.map((member, idx) => (
              <div key={idx} className="group flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-slate-200/60 shadow-md mb-4 group-hover:scale-105 transition-transform">
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{member.name}</h3>
                <span className="text-[10px] font-mono font-bold text-orange-600 uppercase tracking-widest block mt-0.5 mb-2">
                  {member.role}
                </span>
                <p className="text-xs text-slate-400 font-light leading-relaxed max-w-xs">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
