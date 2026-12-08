import { Mail, Phone, MapPin, Instagram, Facebook, Linkedin, Twitter, ShieldCheck } from 'lucide-react';
import { BRANDORA_LOGO_URL } from '../data';

interface FooterProps {
  setActivePage: (page: string) => void;
  setSelectedCategory: (cat: string | null) => void;
}

export default function Footer({ setActivePage, setSelectedCategory }: FooterProps) {
  const collections = [
    { name: 'Custom T-shirts and Apparel', id: 'apparel' },
    { name: 'Corporate Merchandise', id: 'merchandise' },
    { name: 'Bags and Accessories', id: 'bags' },
    { name: 'Visiting Cards', id: 'visiting-cards' },
    { name: 'Business Printing', id: 'printing' },
    { name: 'Brochures, Pamphlets & Flyers', id: 'flyers' },
    { name: 'Promotional Products', id: 'promotional' },
    { name: 'Corporate Kits & Packages', id: 'kits' },
  ];

  const quickLinks = [
    { label: 'Browse Products', id: 'all-products' },
    { label: 'Interactive Kit Studio', id: 'custom-kits' },
    { label: 'Bulk Quote Configurator', id: 'bulk-order' },
    { label: 'Customer Account & Invoices', id: 'account' },
    { label: 'Our Story & Heritage', id: 'about' },
    { label: 'Contact Help Desk', id: 'contact' },
    { label: 'Signage, Marketing & Standees', id: 'signage-product' },
    { label: 'Admin Control Hub', id: 'admin' },
  ];

  return (
    <footer className="bg-slate-950 text-white pt-16 pb-8 text-left border-t border-slate-800 relative z-20">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        
        {/* Brand details */}
        <div className="space-y-4">
          <div
            onClick={() => {
              setSelectedCategory(null);
              setActivePage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center bg-white rounded-xl px-3 py-1.5 shadow-sm cursor-pointer hover:opacity-95 transition-opacity"
          >
            <img
              src={BRANDORA_LOGO_URL}
              alt="BRANDORA - Print, Apparel & Merchandise"
              referrerPolicy="no-referrer"
              className="h-[75px] w-auto max-w-[280px] object-contain"
            />
          </div>
          <p className="text-[11px] text-orange-400 font-semibold tracking-wide">
            Your Brand. Our Canvas.
          </p>
          <p className="text-[11px] text-slate-400 leading-relaxed font-light">
            Printing • Custom T-shirts • Bags • Business Stationery • Promotional Products. From corporate merchandise to premium printing, Brandora brings your branding needs together in one place.
          </p>
          
          {/* Social icons */}
          <div className="flex items-center gap-3 pt-2">
            <a href="#" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors" aria-label="Instagram">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors" aria-label="LinkedIn">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors" aria-label="Facebook">
              <Facebook className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors" aria-label="Twitter">
              <Twitter className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-4">Quick Links</h4>
          <ul className="space-y-2.5 text-xs">
            {quickLinks.map((link, idx) => (
              <li key={idx}>
                <button
                  onClick={() => {
                    setActivePage(link.id);
                    setSelectedCategory(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-slate-400 hover:text-white hover:underline transition-all block"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Collections */}
        <div>
          <h4 className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-4">Categories</h4>
          <ul className="space-y-2.5 text-xs">
            {collections.map((col, idx) => (
              <li key={idx}>
                <button
                  onClick={() => {
                    setSelectedCategory(col.id);
                    setActivePage(col.id === 'visiting-cards' ? 'visiting-cards' : 'all-products');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-slate-400 hover:text-white hover:underline transition-all block"
                >
                  {col.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* National Centers */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-4">National HQ</h4>
          
          <div className="space-y-3 text-xs text-slate-400">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                <strong>Industrial Hub:</strong> Okhla Industrial Area Phase-III, New Delhi, 110020
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-slate-500 shrink-0" />
              <span>+91 91234 56789</span>
            </div>

            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="truncate">corporate@brandora.in</span>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>HSN Mapping &amp; GST Compliant</span>
          </div>
        </div>

      </div>

      <hr className="border-white/10 max-w-7xl mx-auto px-6 mb-8" />

      {/* Payment Partner Badges & Copyrights */}
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <p className="text-[10px] text-slate-400 font-light">
          Copyright © 2026 Brandora Pvt. Ltd. All rights reserved. Registered trademark. GSTIN active.
        </p>
        
        {/* Mock Payment gateways icons block */}
        <div className="flex items-center gap-2.5 opacity-40 hover:opacity-75 transition-opacity">
          <span className="px-1.5 py-0.5 border border-white/20 rounded text-[9px] font-mono tracking-widest uppercase text-white font-bold">RAZORPAY</span>
          <span className="px-1.5 py-0.5 border border-white/20 rounded text-[9px] font-mono tracking-widest uppercase text-white font-bold">VISA</span>
          <span className="px-1.5 py-0.5 border border-white/20 rounded text-[9px] font-mono tracking-widest uppercase text-white font-bold">MASTERCARD</span>
          <span className="px-1.5 py-0.5 border border-white/20 rounded text-[9px] font-mono tracking-widest uppercase text-white font-bold">UPI</span>
          <span className="px-1.5 py-0.5 border border-white/20 rounded text-[9px] font-mono tracking-widest uppercase text-white font-bold">RUPAY</span>
        </div>
      </div>
    </footer>
  );
}
