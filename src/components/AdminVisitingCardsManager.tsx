import React, { useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  X,
  Check,
  Upload,
  FileText,
  Download,
  Sparkles,
  Image as ImageIcon,
  Layers,
  ExternalLink,
  CheckCircle2,
  Star,
  Eye,
  EyeOff,
  FileSignature,
  IndianRupee,
} from 'lucide-react';
import {
  VisitingCardProduct,
  VisitingCardOption,
  VisitingCardQuantityTier,
  CustomerDesignUpload,
  CustomShapeQuoteRequest,
} from '../types';
import {
  DEFAULT_PAPER_QUALITIES,
  DEFAULT_GSM_OPTIONS,
  DEFAULT_FINISHES,
  DEFAULT_PRINTING_SIDES,
  DEFAULT_QUANTITY_DISCOUNTS,
} from '../visitingCardsData';
import { OrangeStarRating, VisitingCardVisual } from './VisitingCardsPage';

interface AdminVisitingCardsManagerProps {
  cards: VisitingCardProduct[];
  onAddCard: (card: VisitingCardProduct) => void;
  onUpdateCard: (card: VisitingCardProduct) => void;
  onDeleteCard: (cardId: string) => void;
  designs: CustomerDesignUpload[];
  onUpdateDesignStatus: (
    designId: string,
    status: CustomerDesignUpload['status']
  ) => void;
  onDeleteDesign: (designId: string) => void;
  customQuotes: CustomShapeQuoteRequest[];
  onUpdateCustomQuote: (quote: CustomShapeQuoteRequest) => void;
  onDeleteCustomQuote: (quoteId: string) => void;
  onPreviewCard?: (card: VisitingCardProduct) => void;
}

const SHAPE_OPTIONS: { value: VisitingCardProduct['shapeType']; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'classic', label: 'Classic' },
  { value: 'rounded', label: 'Rounded Corner' },
  { value: 'square', label: 'Square' },
  { value: 'leaf', label: 'Leaf' },
  { value: 'oval', label: 'Oval' },
  { value: 'circle', label: 'Circle' },
  { value: 'custom', label: 'Custom Shape' },
];

const DEFAULT_NEW_TIERS: VisitingCardQuantityTier[] = [
  { id: 'tier-100', quantity: 100, totalPrice: 250, pricePerUnit: 2.5 },
  { id: 'tier-200', quantity: 200, totalPrice: 440, pricePerUnit: 2.2, isRecommended: true },
  { id: 'tier-500', quantity: 500, totalPrice: 900, pricePerUnit: 1.8 },
  { id: 'tier-1000', quantity: 1000, totalPrice: 1650, pricePerUnit: 1.65 },
];

function createBlankCard(): VisitingCardProduct {
  const id = `vc-shape-${Date.now()}`;
  return {
    id,
    slug: `visiting-card-${Date.now()}`,
    name: '',
    shapeType: 'standard',
    enabled: true,
    pricingMode: 'fixed_tiers',
    description: '',
    images: [],
    startingPrice: 250,
    pricePerUnit: 2.5,
    quantityTiers: DEFAULT_NEW_TIERS.map((t) => ({ ...t })),
    discountPercent: 0,
    rating: 4.5,
    reviewsCount: 1,
    isNew: true,
    availableSizes: [
      { id: 'sz-1', label: '89 × 51 mm (Standard)', description: 'Wallet-friendly cut', extraPer100: 0 },
    ],
    paperQualities: DEFAULT_PAPER_QUALITIES.map((o) => ({ ...o })),
    gsmOptions: DEFAULT_GSM_OPTIONS.map((o) => ({ ...o })),
    finishes: DEFAULT_FINISHES.map((o) => ({ ...o })),
    printingSides: DEFAULT_PRINTING_SIDES.map((o) => ({ ...o })),
    quantityDiscounts: DEFAULT_QUANTITY_DISCOUNTS.map((d) => ({ ...d })),
    productionTime: '2–3 Business Days',
    reviews: [],
  };
}

export const AdminVisitingCardsManager: React.FC<AdminVisitingCardsManagerProps> = ({
  cards,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  designs,
  onUpdateDesignStatus,
  onDeleteDesign,
  customQuotes,
  onUpdateCustomQuote,
  onDeleteCustomQuote,
  onPreviewCard,
}) => {
  const [subTab, setSubTab] = useState<'products' | 'designs' | 'quotes'>('products');
  const [editingCard, setEditingCard] = useState<VisitingCardProduct | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [previewDesign, setPreviewDesign] = useState<CustomerDesignUpload | null>(null);
  const [inspectQuote, setInspectQuote] = useState<CustomShapeQuoteRequest | null>(null);
  const [quoteDraftPrice, setQuoteDraftPrice] = useState<string>('');
  const [quoteDraftNote, setQuoteDraftNote] = useState<string>('');
  const [quoteDraftStatus, setQuoteDraftStatus] = useState<CustomShapeQuoteRequest['status']>('quoted');

  const flashBanner = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 3200);
  };

  const openEditor = (card: VisitingCardProduct, isNew: boolean) => {
    setEditingCard({
      ...card,
      enabled: card.enabled !== false,
      pricingMode: card.pricingMode || 'fixed_tiers',
      images: [...card.images],
      quantityTiers: (card.quantityTiers || []).map((t) => ({ ...t })),
      availableSizes: card.availableSizes.map((o) => ({ ...o })),
      paperQualities: card.paperQualities.map((o) => ({ ...o })),
      gsmOptions: card.gsmOptions.map((o) => ({ ...o })),
      finishes: card.finishes.map((o) => ({ ...o })),
      printingSides: card.printingSides.map((o) => ({ ...o })),
    });
    setIsCreatingNew(isNew);
    setNewImageUrl('');
  };

  const openQuoteInspector = (quote: CustomShapeQuoteRequest) => {
    setInspectQuote(quote);
    setQuoteDraftPrice(quote.approvedPrice != null ? String(quote.approvedPrice) : '');
    setQuoteDraftNote(quote.adminNote || '');
    setQuoteDraftStatus(quote.status);
  };

  const handleSaveQuoteDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectQuote) return;
    const parsedPrice = quoteDraftPrice.trim() ? Number(quoteDraftPrice) : undefined;
    const updated: CustomShapeQuoteRequest = {
      ...inspectQuote,
      approvedPrice: parsedPrice && parsedPrice > 0 ? Math.round(parsedPrice) : undefined,
      adminNote: quoteDraftNote.trim() || undefined,
      status: quoteDraftStatus,
    };
    onUpdateCustomQuote(updated);
    setInspectQuote(null);
    flashBanner(
      updated.approvedPrice
        ? `Saved custom quotation ${updated.id} with approved price ₹${updated.approvedPrice.toLocaleString('en-IN')}.`
        : `Updated quotation ${updated.id} status to ${updated.status}.`
    );
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard || !editingCard.name.trim()) return;

    const cleanSlug =
      editingCard.slug.trim() ||
      editingCard.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const isCustomQuote = editingCard.pricingMode === 'custom_quote';
    const sortedTiers = isCustomQuote
      ? []
      : [...editingCard.quantityTiers]
          .filter((t) => Number(t.quantity) > 0 && Number(t.totalPrice) > 0)
          .sort((a, b) => a.quantity - b.quantity)
          .map((t) => ({
            ...t,
            quantity: Math.round(Number(t.quantity)),
            totalPrice: Math.round(Number(t.totalPrice)),
            pricePerUnit:
              Number(t.pricePerUnit) > 0
                ? Number(Number(t.pricePerUnit).toFixed(2))
                : Number((Number(t.totalPrice) / Number(t.quantity)).toFixed(2)),
          }));

    const lowestTier = sortedTiers[0];
    const finalized: VisitingCardProduct = {
      ...editingCard,
      name: editingCard.name.trim(),
      slug: cleanSlug,
      enabled: editingCard.enabled !== false,
      pricingMode: isCustomQuote ? 'custom_quote' : 'fixed_tiers',
      quantityTiers: sortedTiers,
      startingPrice: isCustomQuote
        ? 0
        : lowestTier?.totalPrice ?? Math.max(50, Number(editingCard.startingPrice) || 200),
      pricePerUnit: isCustomQuote
        ? 0
        : lowestTier?.pricePerUnit ?? Math.max(0.5, Number(editingCard.pricePerUnit) || 2.0),
      discountPercent: Math.max(0, Math.min(80, Number(editingCard.discountPercent) || 0)),
      rating: Math.max(1, Math.min(5, Number(editingCard.rating) || 4.5)),
      reviewsCount: Math.max(0, Math.round(Number(editingCard.reviewsCount) || 0)),
    };

    if (isCreatingNew) {
      onAddCard(finalized);
      flashBanner(`Added "${finalized.name}" to Visiting Cards catalog.`);
    } else {
      onUpdateCard(finalized);
      flashBanner(`Updated "${finalized.name}" pricing table, images & visibility.`);
    }
    setEditingCard(null);
    setIsCreatingNew(false);
  };

  const handleUploadLocalProductImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingCard) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingCard((prev) =>
          prev ? { ...prev, images: [...prev.images, reader.result as string] } : prev
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Quantity Tier Table Helpers
  const updateTier = (idx: number, patch: Partial<VisitingCardQuantityTier>) => {
    if (!editingCard) return;
    const nextTiers = editingCard.quantityTiers.map((tier, i) => {
      if (i !== idx) return tier;
      const merged = { ...tier, ...patch };
      // Auto-recompute pricePerUnit when quantity or totalPrice is edited directly
      if (
        (patch.quantity !== undefined || patch.totalPrice !== undefined) &&
        patch.pricePerUnit === undefined &&
        merged.quantity > 0 &&
        merged.totalPrice > 0
      ) {
        merged.pricePerUnit = Number((merged.totalPrice / merged.quantity).toFixed(2));
      }
      return merged;
    });
    setEditingCard({ ...editingCard, quantityTiers: nextTiers });
  };

  const toggleRecommendedTier = (idx: number) => {
    if (!editingCard) return;
    const currentlyRec = Boolean(editingCard.quantityTiers[idx]?.isRecommended);
    const nextTiers = editingCard.quantityTiers.map((tier, i) => ({
      ...tier,
      isRecommended: i === idx ? !currentlyRec : false,
    }));
    setEditingCard({ ...editingCard, quantityTiers: nextTiers });
  };

  const addQuantityTier = () => {
    if (!editingCard) return;
    const last = editingCard.quantityTiers[editingCard.quantityTiers.length - 1];
    const nextQty = last ? last.quantity + 500 : 100;
    const nextTotal = last ? Math.round(last.totalPrice * 1.4) : 250;
    const nextUnit = Number((nextTotal / nextQty).toFixed(2));
    setEditingCard({
      ...editingCard,
      quantityTiers: [
        ...editingCard.quantityTiers,
        {
          id: `tier-${Date.now()}`,
          quantity: nextQty,
          totalPrice: nextTotal,
          pricePerUnit: nextUnit,
        },
      ],
    });
  };

  const removeQuantityTier = (idx: number) => {
    if (!editingCard || editingCard.quantityTiers.length <= 1) return;
    setEditingCard({
      ...editingCard,
      quantityTiers: editingCard.quantityTiers.filter((_, i) => i !== idx),
    });
  };

  // Generic option list helpers for sizes / paper / GSM / finishes
  type OptionField = 'availableSizes' | 'paperQualities' | 'gsmOptions' | 'finishes';

  const updateOption = (
    field: OptionField,
    idx: number,
    patch: Partial<VisitingCardOption>
  ) => {
    if (!editingCard) return;
    const nextList = editingCard[field].map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    setEditingCard({ ...editingCard, [field]: nextList });
  };

  const addOption = (field: OptionField) => {
    if (!editingCard) return;
    const newOpt: VisitingCardOption = {
      id: `${field}-${Date.now()}`,
      label: 'New Option',
      description: '',
      extraPer100: 0,
    };
    setEditingCard({ ...editingCard, [field]: [...editingCard[field], newOpt] });
  };

  const removeOption = (field: OptionField, idx: number) => {
    if (!editingCard || editingCard[field].length <= 1) return;
    setEditingCard({
      ...editingCard,
      [field]: editingCard[field].filter((_, i) => i !== idx),
    });
  };

  const renderOptionEditor = (title: string, field: OptionField) => {
    if (!editingCard) return null;
    const list = editingCard[field];
    return (
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
            {title} ({list.length})
          </h4>
          <button
            type="button"
            onClick={() => addOption(field)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-orange-500 text-[11px] font-bold text-slate-700 hover:text-orange-600"
          >
            <Plus className="w-3 h-3" />
            <span>Add</span>
          </button>
        </div>

        <div className="space-y-2">
          {list.map((opt, idx) => (
            <div
              key={opt.id}
              className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-xl border border-slate-200/70"
            >
              <input
                type="text"
                value={opt.label}
                onChange={(e) => updateOption(field, idx, { label: e.target.value })}
                placeholder="Option name"
                className="col-span-5 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
              <input
                type="text"
                value={opt.description || ''}
                onChange={(e) => updateOption(field, idx, { description: e.target.value })}
                placeholder="Short note"
                className="col-span-4 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
              <div className="col-span-2 flex items-center gap-1">
                <span className="text-[10px] text-slate-400">+₹</span>
                <input
                  type="number"
                  min={0}
                  value={opt.extraPer100}
                  onChange={(e) =>
                    updateOption(field, idx, {
                      extraPer100: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  title="Extra INR per 100 cards"
                  className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <button
                type="button"
                disabled={list.length <= 1}
                onClick={() => removeOption(field, idx)}
                className="col-span-1 flex justify-center p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                title="Remove option"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const pendingQuoteCount = customQuotes.filter((q) => q.status === 'pending').length;

  return (
    <div className="space-y-5 text-left">
      {/* Top Sub-Navigation & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-2xs gap-1">
          <button
            type="button"
            onClick={() => setSubTab('products')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'products'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Visiting Card Products ({cards.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quotes')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'quotes'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileSignature className="w-3.5 h-3.5" />
            <span>Custom Quotations ({customQuotes.length})</span>
            {pendingQuoteCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-orange-600 text-white text-[10px] font-mono">
                {pendingQuoteCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('designs')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              subTab === 'designs'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Customer Designs ({designs.length})</span>
          </button>
        </div>

        {subTab === 'products' && (
          <button
            type="button"
            onClick={() => openEditor(createBlankCard(), true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Visiting Card Product</span>
          </button>
        )}
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* SUB-TAB 1: VISITING CARD PRODUCTS CRUD & FIXED PRICING TABLE MANAGEMENT */}
      {subTab === 'products' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Visiting Card</th>
                  <th className="py-3.5 px-4">Pricing &amp; Tiers</th>
                  <th className="py-3.5 px-4">Recommended Tier</th>
                  <th className="py-3.5 px-4">Rating</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {cards.map((card) => {
                  const isCustomQuote = card.pricingMode === 'custom_quote';
                  const isEnabled = card.enabled !== false;
                  const firstTier = card.quantityTiers[0];
                  const recommendedTier = card.quantityTiers.find((t) => t.isRecommended);

                  return (
                    <tr
                      key={card.id}
                      className={`hover:bg-slate-50/70 transition-colors ${!isEnabled ? 'opacity-60 bg-slate-50/40' : ''}`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-50">
                            <VisitingCardVisual card={card} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900">{card.name}</span>
                              {card.isNew && (
                                <span className="px-1.5 py-0.5 rounded bg-orange-600 text-white text-[9px] font-extrabold uppercase">
                                  NEW
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono block">
                              /{card.slug} · {card.productionTime}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 tabular-nums">
                        {isCustomQuote ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-extrabold">
                              Depends on design
                            </span>
                            <span className="block text-[10px] text-slate-400 mt-0.5">
                              Custom Quote Only
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className="font-mono font-bold text-slate-900">
                              ₹{(firstTier?.totalPrice ?? card.startingPrice).toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] text-slate-400 ml-1">
                              (₹{(firstTier?.pricePerUnit ?? card.pricePerUnit).toFixed(2)}/unit)
                            </span>
                            <span className="block text-[10px] text-slate-500 mt-0.5">
                              {card.quantityTiers.length} fixed quantity tiers
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 tabular-nums">
                        {isCustomQuote ? (
                          <span className="text-[11px] text-slate-400">—</span>
                        ) : recommendedTier ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-bold">
                            <Star className="w-3 h-3 fill-orange-500 text-orange-500" />
                            <span>
                              {recommendedTier.quantity.toLocaleString('en-IN')} @ ₹{recommendedTier.totalPrice.toLocaleString('en-IN')}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">None set</span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <OrangeStarRating
                          rating={card.rating}
                          reviewsCount={card.reviewsCount}
                        />
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateCard({ ...card, enabled: !isEnabled });
                            flashBanner(
                              `${card.name} is now ${!isEnabled ? 'enabled on storefront' : 'hidden from storefront'}.`
                            );
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-colors ${
                            isEnabled
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                          }`}
                          title="Toggle storefront visibility"
                        >
                          {isEnabled ? (
                            <>
                              <Eye className="w-3 h-3" />
                              <span>Enabled</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>Disabled</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {onPreviewCard && (
                            <button
                              type="button"
                              onClick={() => onPreviewCard(card)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-orange-600 hover:border-orange-300"
                              title="View Live Product Page"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditor(card, false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-colors"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Pricing</span>
                          </button>
                          {confirmDeleteId === card.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteCard(card.id);
                                  setConfirmDeleteId(null);
                                  flashBanner(`Deleted "${card.name}".`);
                                }}
                                className="px-2 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-[10px]"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-lg bg-slate-100 text-slate-600 font-bold text-[10px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(card.id)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                              title="Delete product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CUSTOM SHAPE QUOTATION REQUESTS & ADMIN PRICING APPROVAL */}
      {subTab === 'quotes' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Quote ID &amp; Date</th>
                  <th className="py-3.5 px-4">Customer &amp; Contact</th>
                  <th className="py-3.5 px-4">Shape &amp; Specs</th>
                  <th className="py-3.5 px-4">Uploaded Files</th>
                  <th className="py-3.5 px-4">Approved Price &amp; Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {customQuotes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No Custom Shape Visiting Card quotation requests received yet.
                    </td>
                  </tr>
                ) : (
                  customQuotes.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900 block">{q.id}</span>
                        <span className="text-[10px] text-slate-400">{q.createdAt}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 block">
                          {q.customerName}
                          {q.companyName ? ` (${q.companyName})` : ''}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          {q.customerEmail} · {q.customerPhone}
                        </span>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <span className="font-bold text-slate-900 block">
                          {q.selectedShape} · {q.estimatedQuantity.toLocaleString('en-IN')} cards
                        </span>
                        <span className="text-[10px] text-slate-500 block truncate">
                          {q.paperAndFinish}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          {q.referenceFileName ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded max-w-[170px] truncate">
                              <ImageIcon className="w-3 h-3 shrink-0" />
                              <span className="truncate">Ref: {q.referenceFileName}</span>
                            </span>
                          ) : null}
                          {q.artworkFileName ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded max-w-[170px] truncate">
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate">Art: {q.artworkFileName}</span>
                            </span>
                          ) : null}
                          {!q.referenceFileName && !q.artworkFileName && (
                            <span className="text-[10px] text-slate-400">No files attached</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          {q.approvedPrice ? (
                            <span className="font-mono font-extrabold text-emerald-700 block">
                              ₹{q.approvedPrice.toLocaleString('en-IN')}
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-amber-700 block">
                              Awaiting custom price
                            </span>
                          )}
                          <select
                            value={q.status}
                            onChange={(e) =>
                              onUpdateCustomQuote({
                                ...q,
                                status: e.target.value as CustomShapeQuoteRequest['status'],
                              })
                            }
                            className="px-2 py-1 text-[11px] rounded-lg font-bold border border-slate-200 bg-white"
                          >
                            <option value="pending">Pending Review</option>
                            <option value="quoted">Quote Sent</option>
                            <option value="approved">Approved</option>
                            <option value="completed">Completed</option>
                          </select>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openQuoteInspector(q)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold transition-colors"
                          >
                            <IndianRupee className="w-3.5 h-3.5" />
                            <span>Quote / Inspect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCustomQuote(q.id);
                              flashBanner(`Deleted custom quotation ${q.id}.`);
                            }}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                            title="Delete quotation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CUSTOMER UPLOADED DESIGNS & CUSTOM DESIGN REQUESTS */}
      {subTab === 'designs' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Design ID &amp; Date</th>
                  <th className="py-3.5 px-4">Customer &amp; Order</th>
                  <th className="py-3.5 px-4">Card &amp; Specs</th>
                  <th className="py-3.5 px-4">Uploaded File / Brief</th>
                  <th className="py-3.5 px-4">Pre-Press Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {designs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No customer design files or custom design requests received yet.
                    </td>
                  </tr>
                ) : (
                  designs.map((dsn) => (
                    <tr key={dsn.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900 block">{dsn.id}</span>
                        <span className="text-[10px] text-slate-400">{dsn.uploadedAt}</span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 block">{dsn.customerName}</span>
                        <span className="text-[10px] text-slate-500 block">{dsn.customerEmail}</span>
                        {dsn.orderId && (
                          <span className="text-[10px] font-mono text-orange-600 font-bold">
                            Order: {dsn.orderId}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <span className="font-bold text-slate-900 block">
                          {dsn.productName} ({dsn.quantity.toLocaleString('en-IN')} cards)
                        </span>
                        <span className="text-[11px] text-slate-500 line-clamp-2">
                          {dsn.configurationSummary}
                        </span>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        {dsn.requestCustomDesign ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              <Sparkles className="w-3 h-3" />
                              Custom Design Requested
                            </span>
                            <p className="text-[11px] text-slate-600 line-clamp-2">
                              {dsn.designBrief || 'No brief specified'}
                            </p>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-orange-600 shrink-0" />
                            <div className="min-w-0">
                              <span className="font-bold text-slate-900 block truncate max-w-[180px]">
                                {dsn.fileName || 'Print File'}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {dsn.fileSize || 'Attached'}
                              </span>
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <select
                          value={dsn.status}
                          onChange={(e) =>
                            onUpdateDesignStatus(
                              dsn.id,
                              e.target.value as CustomerDesignUpload['status']
                            )
                          }
                          className="px-2.5 py-1.5 text-xs rounded-lg font-bold border border-slate-200 bg-white"
                        >
                          <option value="pending_review">Pending Review</option>
                          <option value="proof_sent">Proof Sent</option>
                          <option value="approved">Approved</option>
                          <option value="print_ready">Print Ready</option>
                        </select>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewDesign(dsn)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
                          >
                            Inspect
                          </button>
                          {dsn.fileDataUrl && (
                            <a
                              href={dsn.fileDataUrl}
                              download={dsn.fileName || `${dsn.id}-artwork`}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-orange-600"
                              title="Download artwork file"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteDesign(dsn.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                            title="Delete design record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FULL VISITING CARD EDITOR MODAL (INCLUDING EXACT QUANTITY PRICING TABLE) */}
      {editingCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
                  {isCreatingNew ? 'New Visiting Card Style' : 'Edit Visiting Card Product & Pricing Table'}
                </span>
                <h3 className="text-base font-extrabold text-slate-900">
                  {editingCard.name || 'Untitled Visiting Card'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingCard(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveCard}
              className="flex-1 overflow-y-auto p-6 space-y-5 text-xs"
            >
              {/* Core Identity & Visibility */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editingCard.name}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, name: e.target.value })
                    }
                    placeholder="e.g. Standard Visiting Cards"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Shape Category</label>
                  <select
                    value={editingCard.shapeType}
                    onChange={(e) =>
                      setEditingCard({
                        ...editingCard,
                        shapeType: e.target.value as VisitingCardProduct['shapeType'],
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    {SHAPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pricing Mode</label>
                  <select
                    value={editingCard.pricingMode}
                    onChange={(e) => {
                      const nextMode = e.target.value as VisitingCardProduct['pricingMode'];
                      setEditingCard({
                        ...editingCard,
                        pricingMode: nextMode,
                        quantityTiers:
                          nextMode === 'fixed_tiers' && editingCard.quantityTiers.length === 0
                            ? DEFAULT_NEW_TIERS.map((t) => ({ ...t }))
                            : editingCard.quantityTiers,
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-semibold"
                  >
                    <option value="fixed_tiers">Fixed Quantity Pricing Table</option>
                    <option value="custom_quote">Custom Quote Only (Depends on Design)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Rating (1.0 – 5.0)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={5}
                    value={editingCard.rating}
                    onChange={(e) =>
                      setEditingCard({
                        ...editingCard,
                        rating: Number(e.target.value) || 4.5,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Reviews Count</label>
                  <input
                    type="number"
                    min={0}
                    value={editingCard.reviewsCount}
                    onChange={(e) =>
                      setEditingCard({
                        ...editingCard,
                        reviewsCount: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Production Time</label>
                  <input
                    type="text"
                    value={editingCard.productionTime}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, productionTime: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={editingCard.slug}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, slug: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Admin Extra Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={editingCard.discountPercent || 0}
                    onChange={(e) =>
                      setEditingCard({
                        ...editingCard,
                        discountPercent: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingCard.enabled !== false}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, enabled: e.target.checked })
                    }
                    className="rounded text-orange-600 focus:ring-orange-500"
                  />
                  <span>Product Enabled (Visible on Storefront)</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(editingCard.isNew)}
                    onChange={(e) =>
                      setEditingCard({ ...editingCard, isNew: e.target.checked })
                    }
                    className="rounded text-orange-600 focus:ring-orange-500"
                  />
                  <span>Display NEW Badge on Product Card</span>
                </label>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Product Description</label>
                <textarea
                  rows={3}
                  value={editingCard.description}
                  onChange={(e) =>
                    setEditingCard({ ...editingCard, description: e.target.value })
                  }
                  placeholder="Describe the card shape, edge precision, paper feel, and best use cases..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              {/* FIXED QUANTITY PRICING TABLE EDITOR */}
              {editingCard.pricingMode === 'fixed_tiers' ? (
                <div className="p-4 rounded-2xl bg-orange-50/40 border border-orange-200/80 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                        Quantity &amp; Exact Fixed Pricing Table ({editingCard.quantityTiers.length} tiers)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Edit quantities, total prices (₹), per-unit rates (₹), and mark the Recommended tier.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addQuantityTier}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Quantity Tier</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="py-2 px-3">Quantity</th>
                          <th className="py-2 px-3">Total Price (₹)</th>
                          <th className="py-2 px-3">Price / Unit (₹)</th>
                          <th className="py-2 px-3 text-center">Recommended</th>
                          <th className="py-2 px-3 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {editingCard.quantityTiers.map((tier, idx) => (
                          <tr key={tier.id} className={tier.isRecommended ? 'bg-orange-50/50' : ''}>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                min={1}
                                value={tier.quantity}
                                onChange={(e) =>
                                  updateTier(idx, { quantity: Math.max(1, Number(e.target.value) || 0) })
                                }
                                className="w-24 px-2 py-1 border border-slate-200 rounded-lg font-mono font-bold"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                min={1}
                                value={tier.totalPrice}
                                onChange={(e) =>
                                  updateTier(idx, { totalPrice: Math.max(1, Number(e.target.value) || 0) })
                                }
                                className="w-28 px-2 py-1 border border-slate-200 rounded-lg font-mono font-bold"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                step="0.01"
                                min={0.01}
                                value={tier.pricePerUnit}
                                onChange={(e) =>
                                  updateTier(idx, { pricePerUnit: Math.max(0.01, Number(e.target.value) || 0) })
                                }
                                className="w-24 px-2 py-1 border border-slate-200 rounded-lg font-mono"
                              />
                            </td>
                            <td className="py-2 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => toggleRecommendedTier(idx)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                                  tier.isRecommended
                                    ? 'bg-orange-600 text-white border-orange-600'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-orange-400'
                                }`}
                              >
                                <Star
                                  className={`w-3 h-3 ${tier.isRecommended ? 'fill-white text-white' : ''}`}
                                />
                                <span>{tier.isRecommended ? 'Recommended' : 'Set Badge'}</span>
                              </button>
                            </td>
                            <td className="py-2 px-3 text-right">
                              <button
                                type="button"
                                disabled={editingCard.quantityTiers.length <= 1}
                                onClick={() => removeQuantityTier(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                                title="Delete tier row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
                  <p className="font-extrabold flex items-center gap-1.5">
                    <FileSignature className="w-4 h-4 text-amber-700" />
                    <span>Custom Quotation Mode Active (Price: Depends on design)</span>
                  </p>
                  <p className="text-[11px] text-amber-800">
                    No fixed price is displayed on the storefront. Customers choose a custom shape, upload their reference &amp; print-ready artwork, and submit quotation requests that appear in the Custom Quotations tab for manual price approval.
                  </p>
                </div>
              )}

              {/* Images Manager */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-orange-600" />
                  <span>Product Images ({editingCard.images.length})</span>
                </h4>

                <div className="flex flex-wrap gap-3">
                  {editingCard.images.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative w-24 h-18 rounded-xl overflow-hidden border border-slate-200 bg-white group"
                    >
                      <img
                        src={url}
                        alt={`Slide ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCard({
                            ...editingCard,
                            images: editingCard.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/80 text-white hover:bg-rose-600"
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Paste Cloudinary or image URL (https://...)"
                    className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newImageUrl.trim()) return;
                      setEditingCard({
                        ...editingCard,
                        images: [...editingCard.images, newImageUrl.trim()],
                      });
                      setNewImageUrl('');
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 shrink-0"
                  >
                    Add URL
                  </button>
                  <label className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-orange-500 text-slate-700 font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadLocalProductImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Manage Sizes, Paper Qualities, GSM, Finishes */}
              {renderOptionEditor('Available Sizes & Shapes', 'availableSizes')}
              {renderOptionEditor('Paper Qualities', 'paperQualities')}
              {renderOptionEditor('Paper Thickness (GSM)', 'gsmOptions')}
              {renderOptionEditor('Surface Finishes', 'finishes')}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCard(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>{isCreatingNew ? 'Create Visiting Card' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM SHAPE QUOTATION INSPECTOR & PRICE APPROVAL MODAL */}
      {inspectQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
                  Custom Shape Quotation · {inspectQuote.id}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {inspectQuote.selectedShape} ({inspectQuote.estimatedQuantity.toLocaleString('en-IN')} cards)
                </h3>
                <p className="text-slate-500">
                  {inspectQuote.customerName}
                  {inspectQuote.companyName ? ` · ${inspectQuote.companyName}` : ''} · {inspectQuote.customerEmail} · {inspectQuote.customerPhone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectQuote(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5">
              <p>
                <strong className="text-slate-800">Material &amp; Finish:</strong> {inspectQuote.paperAndFinish}
              </p>
              {inspectQuote.notes && (
                <p className="text-slate-600">
                  <strong className="text-slate-800">Customer Brief:</strong> {inspectQuote.notes}
                </p>
              )}
            </div>

            {/* Uploaded Reference & Print-Ready Artwork */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Reference Design
                </span>
                {inspectQuote.referenceFileName ? (
                  <>
                    <p className="font-bold text-slate-800 truncate">{inspectQuote.referenceFileName}</p>
                    {inspectQuote.referenceFileUrl && inspectQuote.referenceFileType?.startsWith('image/') && (
                      <img
                        src={inspectQuote.referenceFileUrl}
                        alt={inspectQuote.referenceFileName}
                        className="w-full h-28 object-contain rounded-lg bg-slate-50 border"
                      />
                    )}
                    {inspectQuote.referenceFileUrl && (
                      <a
                        href={inspectQuote.referenceFileUrl}
                        download={inspectQuote.referenceFileName}
                        className="inline-flex items-center gap-1 text-orange-600 font-bold hover:underline"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download Reference</span>
                      </a>
                    )}
                  </>
                ) : (
                  <p className="text-slate-400">Not uploaded</p>
                )}
              </div>

              <div className="p-3 rounded-xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Print-Ready Artwork
                </span>
                {inspectQuote.artworkFileName ? (
                  <>
                    <p className="font-bold text-slate-800 truncate">{inspectQuote.artworkFileName}</p>
                    {inspectQuote.artworkFileUrl && inspectQuote.artworkFileType?.startsWith('image/') && (
                      <img
                        src={inspectQuote.artworkFileUrl}
                        alt={inspectQuote.artworkFileName}
                        className="w-full h-28 object-contain rounded-lg bg-slate-50 border"
                      />
                    )}
                    {inspectQuote.artworkFileUrl && (
                      <a
                        href={inspectQuote.artworkFileUrl}
                        download={inspectQuote.artworkFileName}
                        className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download Artwork</span>
                      </a>
                    )}
                  </>
                ) : (
                  <p className="text-slate-400">Not uploaded</p>
                )}
              </div>
            </div>

            {/* Admin-Approved Custom Pricing Form */}
            <form onSubmit={handleSaveQuoteDecision} className="space-y-3 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Admin-Approved Custom Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 1450"
                    value={quoteDraftPrice}
                    onChange={(e) => setQuoteDraftPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Quotation Status</label>
                  <select
                    value={quoteDraftStatus}
                    onChange={(e) =>
                      setQuoteDraftStatus(e.target.value as CustomShapeQuoteRequest['status'])
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-bold"
                  >
                    <option value="pending">Pending Review</option>
                    <option value="quoted">Quote Sent</option>
                    <option value="approved">Approved</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Admin Die-Cut &amp; Pricing Note
                </label>
                <textarea
                  rows={2}
                  value={quoteDraftNote}
                  onChange={(e) => setQuoteDraftNote(e.target.value)}
                  placeholder="Include custom die-punch charge, production lead time, or proofing details..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInspectQuote(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Approved Quote</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOMER DESIGN INSPECTION MODAL */}
      {previewDesign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 text-xs">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
                  Pre-Press Artwork Dossier · {previewDesign.id}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {previewDesign.productName} ({previewDesign.quantity.toLocaleString('en-IN')} cards)
                </h3>
                <p className="text-slate-500">
                  {previewDesign.customerName} ({previewDesign.customerEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDesign(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Print Specifications
              </span>
              <p className="font-semibold text-slate-800">{previewDesign.configurationSummary}</p>
            </div>

            {previewDesign.requestCustomDesign ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  Custom Design Brief
                </span>
                <p className="text-slate-700 leading-relaxed">
                  {previewDesign.designBrief || 'No instructions provided.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-orange-600 shrink-0" />
                    <span className="font-bold text-slate-900 truncate">
                      {previewDesign.fileName}
                    </span>
                  </div>
                  <span className="text-slate-400 shrink-0">{previewDesign.fileSize}</span>
                </div>

                {previewDesign.fileDataUrl &&
                  previewDesign.fileType?.startsWith('image/') && (
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 max-h-56 flex items-center justify-center">
                      <img
                        src={previewDesign.fileDataUrl}
                        alt={previewDesign.fileName || 'Uploaded artwork'}
                        className="max-h-56 object-contain"
                      />
                    </div>
                  )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              {previewDesign.fileDataUrl && (
                <a
                  href={previewDesign.fileDataUrl}
                  download={previewDesign.fileName || `${previewDesign.id}-artwork`}
                  className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Artwork</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setPreviewDesign(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVisitingCardsManager;
