import { useState } from 'react';
import { 
  Star, Quote, ChevronDown, ChevronUp, Sparkles, 
  Send, Check, ShieldCheck, Layers, Truck, FileText, 
  ArrowRight, Award, Palette, PackageCheck, HelpCircle 
} from 'lucide-react';
import { TESTIMONIALS, FAQS, PRODUCTS } from '../data';
import { Product } from '../types';
import ProductCard from './ProductCard';

// 1. WHY CHOOSE TEESCODE.STORE (Section 12)
export function WhyChooseTeescodeSection() {
  const pillars = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-orange-600" />,
      title: '100% Reprint Quality Guarantee',
      description: 'Every file passes automated vector pre-flight and CMYK validation. If there is a print or manufacturing defect, we reprint or refund immediately.',
    },
    {
      icon: <Layers className="w-6 h-6 text-orange-600" />,
      title: 'Flexible Minimums & Tiered Savings',
      description: 'Order as few as 10 units for boutique requirements or scale up to 50,000+ units with automatic bulk pricing discounts up to 40% off.',
    },
    {
      icon: <Truck className="w-6 h-6 text-orange-600" />,
      title: 'Nationwide Split Corporate Dropship',
      description: 'Express shipping covering 24,000+ Indian PIN codes via BlueDart & Delhivery. We can split and courier individual parcels direct to remote employee homes.',
    },
    {
      icon: <FileText className="w-6 h-6 text-orange-600" />,
      title: 'GST Invoicing & Input Tax Credit (ITC)',
      description: 'Fully compliant 18% CGST/SGST/IGST tax invoices with valid HSN/SAC codes. Claim 100% input tax credit for your corporate books.',
    },
  ];

  return (
    <section className="py-16 bg-white border-t border-slate-100 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">The teescode.store Advantage</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Why Leading Enterprises Partner with teescode.store
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-light mt-2">
            Engineered from the ground up for modern corporate branding, high print fidelity, and hassle-free B2B procurement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p, idx) => (
            <div 
              key={idx}
              className="p-6 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 hover:shadow-xs transition-all space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center shadow-2xs">
                {p.icon}
              </div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                {p.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-light">
                {p.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 2. HOW CUSTOMIZATION WORKS (Section 13)
export function HowCustomizationWorksSection({ onOpenDesignStudio }: { onOpenDesignStudio?: () => void }) {
  const steps = [
    {
      number: '01',
      title: 'Select Product & Volume',
      desc: 'Browse over 100+ business items—from apparel and drinkware to visiting cards and branded boxes. Pick your quantity tier.',
    },
    {
      number: '02',
      title: 'Upload Logo or Design Artwork',
      desc: 'Use our online Design Studio to upload vector PDF/PNG files, configure custom text, and choose placement areas.',
    },
    {
      number: '03',
      title: 'Free 3D Digital Proof Approval',
      desc: 'Our pre-press technicians inspect bleed, DPI resolution, and color profiles. You approve the digital mockup before a single unit is printed.',
    },
    {
      number: '04',
      title: 'Precision Print & Fast Delivery',
      desc: 'High-speed industrial manufacturing with computerized quality control, tracked dispatch, and door-to-door delivery.',
    },
  ];

  return (
    <section className="py-16 bg-slate-950 text-white text-left overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold text-orange-400 tracking-widest uppercase">Streamlined Workflow</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
              How Customization Works at teescode.store
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 font-light mt-1 max-w-xl">
              From concept to finished product in four transparent, verified steps.
            </p>
          </div>

          {onOpenDesignStudio && (
            <button
              onClick={onOpenDesignStudio}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center gap-1.5"
            >
              <span>Launch Design Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((st, i) => (
            <div 
              key={i}
              className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all space-y-3 relative group"
            >
              <span className="text-3xl font-black font-mono text-slate-800 group-hover:text-orange-500/30 transition-colors">
                {st.number}
              </span>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {st.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                {st.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 3. PRODUCT SHOWCASE CATEGORY SECTION (Sections 4-11)
interface CategoryShowcaseSectionProps {
  title: string;
  subtitle: string;
  categoryFilter: string;
  onAddToCart: (product: Product, quantity: number, selectedColor: string, customLogo?: string) => void;
  onOpenQuickView: (product: Product) => void;
  onOpenBulkQuote: (product: Product) => void;
  onOpenProductDetail?: (product: Product) => void;
  onViewCategory: (categoryId: string) => void;
  categoryId: string;
  badgeText?: string;
  bgColor?: string;
}

export function CategoryShowcaseSection({
  title,
  subtitle,
  categoryFilter,
  onAddToCart,
  onOpenQuickView,
  onOpenBulkQuote,
  onOpenProductDetail,
  onViewCategory,
  categoryId,
  badgeText,
  bgColor = 'bg-white',
}: CategoryShowcaseSectionProps) {
  const filtered = PRODUCTS
    .filter(
      (product) =>
        product.id !== 'mkt-signage-standees-03' &&
        product.id !== 'mkt-custom-posters-01' &&
        product.category.toLowerCase().includes(categoryFilter.toLowerCase())
    )
    .sort(
      (a, b) =>
        Number(b.id === 'mkt-standee-02') -
        Number(a.id === 'mkt-standee-02')
    )
    .slice(0, 3);

  if (filtered.length === 0) return null;

  return (
    <section className={`py-14 border-t border-slate-100 ${bgColor} text-left`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-3">
          <div>
            {badgeText && (
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest block mb-1">
                {badgeText}
              </span>
            )}
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {title}
            </h2>
            <p className="text-xs text-slate-500 font-light mt-0.5">
              {subtitle}
            </p>
          </div>

          <button
            onClick={() => onViewCategory(categoryId)}
            className="text-xs font-bold text-slate-900 hover:text-orange-600 flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>View All in {title}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              onAddToCart={onAddToCart}
              onOpenQuickView={onOpenQuickView}
              onOpenProductDetail={onOpenProductDetail}
              onOpenBulkQuote={onOpenBulkQuote}
              onToggleWishlist={() => {}}
              isInWishlist={false}
            />
          ))}
        </div>

      </div>
    </section>
  );
}

// 4. BULK ORDER INQUIRY BANNER (Section 16)
export function BulkOrderInquiryBanner({ onOpenBulkQuote }: { onOpenBulkQuote: () => void }) {
  return (
    <section className="py-14 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-600 text-white text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8 border border-slate-800">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-400 bg-orange-950/70 px-3 py-1 rounded-full border border-orange-800/60 inline-block">
              Corporate Accounts &amp; Enterprise Procurement
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
              Need 100+ Custom Corporate Welcome Kits or Bulk Apparel?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
              Partner with teescode.store for customized brand packages, dedicated account managers, physical pre-production sample couriers, and tailored Net-30 payment invoicing.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
            <button
              onClick={onOpenBulkQuote}
              className="px-6 py-3.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl shadow-lg transition-colors text-center"
            >
              Request a Bulk Quote Now
            </button>
            <button
              onClick={() => alert('Official teescode.store Corporate Product Catalog (PDF, 42MB) download initiated.')}
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors border border-white/20 text-center"
            >
              Download Catalog (PDF)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// 5. TESTIMONIALS SECTION (Section 14)
export function TestimonialsSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section className="py-16 bg-white border-t border-slate-100 text-left">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">Corporate Endorsements</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Trusted by Procurement &amp; HR Leaders
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div 
              key={t.id}
              className="p-6 rounded-3xl bg-slate-50 border border-slate-100/90 shadow-2xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex text-amber-500">
                  {[...Array(t.rating)].map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed italic font-light">
                  &ldquo;{t.review}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-200/60">
                <img 
                  src={t.image} 
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover border" 
                />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{t.name}</h4>
                  <span className="text-[11px] text-slate-500 font-medium block">
                    {t.role} • <strong className="text-slate-800">{t.company}</strong>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 6. FREQUENTLY ASKED QUESTIONS (Section 15)
export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id || null);

  return (
    <section className="py-16 bg-slate-50 border-t border-slate-200/80 text-left">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">Support &amp; Answers</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-500 font-light mt-1">
            Everything you need to know about our customization, GST compliance, artwork proofing, and bulk shipping.
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div 
                key={faq.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left font-bold text-xs sm:text-sm text-slate-900 hover:text-orange-600 transition-colors"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-orange-600 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed font-light border-t border-slate-100">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// 7. NEWSLETTER SECTION (Section 17)
export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    if (!consent) {
      alert('Please check the consent box to receive our corporate catalogues.');
      return;
    }
    setSubscribed(true);
  };

  return (
    <section className="py-14 bg-white border-t border-slate-100 text-left">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
        <span className="text-xs font-bold text-orange-600 tracking-widest uppercase">Stay Informed</span>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Subscribe to the teescode.store B2B Branding Dispatch
        </h2>
        <p className="text-xs text-slate-500 font-light max-w-lg mx-auto">
          Get quarterly corporate gifting trends, new product release previews, and exclusive bulk discount invitations. No spam, ever.
        </p>

        {subscribed ? (
          <div className="p-4 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-2xl border border-emerald-100 flex items-center justify-center gap-2 max-w-md mx-auto">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Thank you for subscribing! Your corporate welcome guide is on its way.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-3 pt-2">
            <div className="flex gap-2">
              <input 
                type="email"
                placeholder="Enter your corporate work email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 px-4 py-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors shrink-0 shadow-xs"
              >
                Subscribe
              </button>
            </div>

            <label className="flex items-start gap-2 text-left cursor-pointer select-none">
              <input 
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded text-orange-600 focus:ring-orange-500" 
              />
              <span className="text-[11px] text-slate-400 font-light leading-snug">
                I agree to receive communications from teescode.store regarding corporate products and offers. I can unsubscribe anytime.
              </span>
            </label>
          </form>
        )}
      </div>
    </section>
  );
}
