import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  X,
  Check,
  Upload,
  Image as ImageIcon,
  Layers,
  ExternalLink,
  CheckCircle2,
  Star,
  MapPin,
  Clock,
  Banknote,
  Package,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';
import {
  LetterheadConfig,
  LetterheadPaperOption,
  LetterheadQuantityTier,
  Order,
} from '../types';
import { formatCutoffTime } from '../letterheadData';

interface AdminLetterheadManagerProps {
  config: LetterheadConfig;
  onUpdateConfig: (updated: LetterheadConfig) => void;
  orders: Order[];
  onUpdateOrderStatus?: (orderId: string, status: Order['status']) => void;
  onPreviewLive?: () => void;
}

export const AdminLetterheadManager: React.FC<AdminLetterheadManagerProps> = ({
  config,
  onUpdateConfig,
  orders,
  onUpdateOrderStatus,
  onPreviewLive,
}) => {
  const [subTab, setSubTab] = useState<'product' | 'pricing' | 'delivery' | 'orders'>('product');
  const [draft, setDraft] = useState<LetterheadConfig>(() => cloneConfig(config));
  const [newImageUrl, setNewImageUrl] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [pricingTargetPaperId, setPricingTargetPaperId] = useState<'base' | string>('base');

  const letterheadOrders = orders.filter((ord) =>
    ord.items.some((item) => Boolean(item.letterheadConfig) || item.product.id === config.id)
  );

  function cloneConfig(src: LetterheadConfig): LetterheadConfig {
    return {
      ...src,
      images: [...src.images],
      specifications: { ...src.specifications },
      paperOptions: src.paperOptions.map((p) => ({
        ...p,
        customQuantityTiers: p.customQuantityTiers
          ? p.customQuantityTiers.map((t) => ({ ...t }))
          : undefined,
      })),
      quantityTiers: src.quantityTiers.map((t) => ({ ...t })),
      delivery: {
        ...src.delivery,
        eligiblePinCodes: [...src.delivery.eligiblePinCodes],
      },
    };
  }

  const flashSaved = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 3200);
  };

  const commitDraft = (nextDraft: LetterheadConfig, message: string) => {
    const cleanedBaseTiers = [...nextDraft.quantityTiers]
      .filter((t) => Number(t.quantity) > 0 && Number(t.totalPrice) > 0)
      .sort((a, b) => a.quantity - b.quantity)
      .map((t) => ({
        ...t,
        quantity: Math.round(Number(t.quantity)),
        totalPrice: Number(Number(t.totalPrice).toFixed(2)),
        pricePerUnit:
          Number(t.pricePerUnit) > 0
            ? Number(Number(t.pricePerUnit).toFixed(2))
            : Number((Number(t.totalPrice) / Number(t.quantity)).toFixed(2)),
      }));

    const cleanedPapers = nextDraft.paperOptions.map((p) => ({
      ...p,
      customQuantityTiers: p.customQuantityTiers
        ? [...p.customQuantityTiers]
            .filter((t) => Number(t.quantity) > 0 && Number(t.totalPrice) > 0)
            .sort((a, b) => a.quantity - b.quantity)
            .map((t) => ({
              ...t,
              quantity: Math.round(Number(t.quantity)),
              totalPrice: Number(Number(t.totalPrice).toFixed(2)),
              pricePerUnit:
                Number(t.pricePerUnit) > 0
                  ? Number(Number(t.pricePerUnit).toFixed(2))
                  : Number((Number(t.totalPrice) / Number(t.quantity)).toFixed(2)),
            }))
        : undefined,
    }));

    const finalized: LetterheadConfig = {
      ...nextDraft,
      quantityTiers: cleanedBaseTiers.length > 0 ? cleanedBaseTiers : nextDraft.quantityTiers,
      paperOptions: cleanedPapers,
    };
    setDraft(finalized);
    onUpdateConfig(finalized);
    flashSaved(message);
  };

  // Product Image Upload
  const handleUploadLocalImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, images: [...prev.images, reader.result as string] }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Paper Options CRUD
  const updatePaper = (idx: number, patch: Partial<LetterheadPaperOption>) => {
    setDraft((prev) => ({
      ...prev,
      paperOptions: prev.paperOptions.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
  };

  const addPaperOption = () => {
    const newPaper: LetterheadPaperOption = {
      id: `paper-${Date.now()}`,
      name: 'New Paper Option',
      description: '',
      enabled: true,
    };
    setDraft((prev) => ({ ...prev, paperOptions: [...prev.paperOptions, newPaper] }));
  };

  const removePaperOption = (idx: number) => {
    if (draft.paperOptions.length <= 1) return;
    const target = draft.paperOptions[idx];
    setDraft((prev) => ({
      ...prev,
      paperOptions: prev.paperOptions.filter((_, i) => i !== idx),
    }));
    if (target && pricingTargetPaperId === target.id) {
      setPricingTargetPaperId('base');
    }
  };

  // Active Pricing Table (Base vs Paper-Specific Override)
  const activePaperObj =
    pricingTargetPaperId === 'base'
      ? null
      : draft.paperOptions.find((p) => p.id === pricingTargetPaperId) || null;

  const isUsingCustomPaperPricing = Boolean(
    activePaperObj && activePaperObj.customQuantityTiers && activePaperObj.customQuantityTiers.length > 0
  );

  const displayedTiers: LetterheadQuantityTier[] =
    activePaperObj && activePaperObj.customQuantityTiers && activePaperObj.customQuantityTiers.length > 0
      ? activePaperObj.customQuantityTiers
      : draft.quantityTiers;

  const setActiveTiers = (updater: (tiers: LetterheadQuantityTier[]) => LetterheadQuantityTier[]) => {
    if (!activePaperObj) {
      setDraft((prev) => ({ ...prev, quantityTiers: updater(prev.quantityTiers) }));
    } else {
      setDraft((prev) => ({
        ...prev,
        paperOptions: prev.paperOptions.map((p) => {
          if (p.id !== activePaperObj.id) return p;
          const source =
            p.customQuantityTiers && p.customQuantityTiers.length > 0
              ? p.customQuantityTiers
              : prev.quantityTiers.map((t) => ({ ...t, id: `${p.id}-${t.quantity}` }));
          return { ...p, customQuantityTiers: updater(source) };
        }),
      }));
    }
  };

  const updateTier = (idx: number, patch: Partial<LetterheadQuantityTier>) => {
    setActiveTiers((tiers) =>
      tiers.map((tier, i) => {
        if (i !== idx) return tier;
        const merged = { ...tier, ...patch };
        if (
          (patch.quantity !== undefined || patch.totalPrice !== undefined) &&
          patch.pricePerUnit === undefined &&
          merged.quantity > 0 &&
          merged.totalPrice > 0
        ) {
          merged.pricePerUnit = Number((merged.totalPrice / merged.quantity).toFixed(2));
        }
        return merged;
      })
    );
  };

  const toggleRecommendedTier = (idx: number) => {
    setActiveTiers((tiers) => {
      const current = Boolean(tiers[idx]?.isRecommended);
      return tiers.map((t, i) => ({
        ...t,
        isRecommended: i === idx ? !current : false,
      }));
    });
  };

  const addQuantityTier = () => {
    setActiveTiers((tiers) => {
      const last = tiers[tiers.length - 1];
      const nextQty = last ? last.quantity + 1000 : 100;
      const nextTotal = last ? Number((last.totalPrice + 5500).toFixed(2)) : 700;
      const nextUnit = Number((nextTotal / nextQty).toFixed(2));
      return [
        ...tiers,
        {
          id: `lh-tier-${Date.now()}`,
          quantity: nextQty,
          totalPrice: nextTotal,
          pricePerUnit: nextUnit,
        },
      ];
    });
  };

  const removeQuantityTier = (idx: number) => {
    if (displayedTiers.length <= 1) return;
    setActiveTiers((tiers) => tiers.filter((_, i) => i !== idx));
  };

  // PIN Code Management (Bulk or single 6-digit PINs)
  const handleAddPinCodes = (e: React.FormEvent) => {
    e.preventDefault();
    setPinFeedback(null);
    const tokens = pinInput
      .split(/[\s,;]+/)
      .map((t) => t.replace(/\D/g, ''))
      .filter(Boolean);

    if (tokens.length === 0) {
      setPinFeedback('Enter one or more 6-digit PIN codes separated by commas or spaces.');
      return;
    }

    const validPins = tokens.filter((t) => t.length === 6);
    const invalidCount = tokens.length - validPins.length;

    if (validPins.length === 0) {
      setPinFeedback('PIN codes must be exactly 6 digits (e.g. 400001).');
      return;
    }

    const merged = Array.from(new Set([...draft.delivery.eligiblePinCodes, ...validPins])).sort();
    const nextDraft: LetterheadConfig = {
      ...draft,
      delivery: { ...draft.delivery, eligiblePinCodes: merged },
    };
    commitDraft(
      nextDraft,
      `Added ${validPins.length} eligible PIN code${validPins.length > 1 ? 's' : ''}.${invalidCount > 0 ? ` (${invalidCount} invalid entry skipped)` : ''}`
    );
    setPinInput('');
  };

  const handleRemovePinCode = (pin: string) => {
    const nextDraft: LetterheadConfig = {
      ...draft,
      delivery: {
        ...draft.delivery,
        eligiblePinCodes: draft.delivery.eligiblePinCodes.filter((p) => p !== pin),
      },
    };
    commitDraft(nextDraft, `Removed PIN code ${pin} from Same Day Delivery list.`);
  };

  return (
    <div className="space-y-5 text-left">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-2xs gap-1">
          <button
            type="button"
            onClick={() => setSubTab('product')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'product' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Product, Images &amp; Papers</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('pricing')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'pricing' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Quantity Pricing ({draft.quantityTiers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('delivery')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'delivery' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Delivery PINs &amp; COD ({draft.delivery.eligiblePinCodes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('orders')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'orders' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Letter Head Orders ({letterheadOrders.length})</span>
          </button>
        </div>

        {onPreviewLive && (
          <button
            type="button"
            onClick={onPreviewLive}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Live Letter Head Page</span>
          </button>
        )}
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* SUB-TAB 1: PRODUCT DETAILS, IMAGES & PAPER OPTIONS */}
      {subTab === 'product' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Product Name</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Product Tagline</label>
              <input
                type="text"
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div className="md:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">Product Description</label>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Size Specification</label>
              <input
                type="text"
                value={draft.specifications.size}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    specifications: { ...draft.specifications, size: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Printing Type</label>
              <input
                type="text"
                value={draft.specifications.printing}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    specifications: { ...draft.specifications, printing: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          {/* Product Images Manager */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-orange-600" />
              <span>Product Images ({draft.images.length})</span>
            </h4>
            <div className="flex flex-wrap gap-3">
              {draft.images.map((url, idx) => (
                <div
                  key={idx}
                  className="relative w-28 h-24 rounded-xl overflow-hidden border border-slate-200 bg-white p-1"
                >
                  <img
                    src={url}
                    alt={`Letter Head ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                  {draft.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          images: draft.images.filter((_, i) => i !== idx),
                        })
                      }
                      className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/80 text-white hover:bg-rose-600"
                      title="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Paste image URL (https://...)"
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newImageUrl.trim()) return;
                  setDraft({ ...draft, images: [...draft.images, newImageUrl.trim()] });
                  setNewImageUrl('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 shrink-0"
              >
                Add URL
              </button>
              <label className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-orange-500 text-slate-700 font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Image</span>
                <input type="file" accept="image/*" onChange={handleUploadLocalImage} className="hidden" />
              </label>
            </div>
          </div>

          {/* Paper Options Manager */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-orange-600" />
                <span>Paper Options ({draft.paperOptions.length})</span>
              </h4>
              <button
                type="button"
                onClick={addPaperOption}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-orange-500 text-[11px] font-bold text-slate-700 hover:text-orange-600"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Paper Option</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {draft.paperOptions.map((paper, idx) => (
                <div
                  key={paper.id}
                  className="grid grid-cols-12 gap-2 items-center bg-white p-3 rounded-xl border border-slate-200/80"
                >
                  <input
                    type="text"
                    value={paper.name}
                    onChange={(e) => updatePaper(idx, { name: e.target.value })}
                    placeholder="Paper type name"
                    className="col-span-12 sm:col-span-5 px-2.5 py-1.5 border border-slate-200 rounded-lg font-bold"
                  />
                  <input
                    type="text"
                    value={paper.description || ''}
                    onChange={(e) => updatePaper(idx, { description: e.target.value })}
                    placeholder="Short description"
                    className="col-span-12 sm:col-span-4 px-2.5 py-1.5 border border-slate-200 rounded-lg"
                  />
                  <label className="col-span-8 sm:col-span-2 inline-flex items-center gap-1.5 cursor-pointer font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={paper.enabled}
                      onChange={(e) => updatePaper(idx, { enabled: e.target.checked })}
                      className="rounded text-orange-600"
                    />
                    <span>Enabled</span>
                  </label>
                  <button
                    type="button"
                    disabled={draft.paperOptions.length <= 1}
                    onClick={() => removePaperOption(idx)}
                    className="col-span-4 sm:col-span-1 flex justify-end sm:justify-center p-1 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                    title="Remove paper option"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                commitDraft(draft, 'Saved Letter Head product details, images, and paper options.')
              }
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Product &amp; Paper Settings</span>
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: FIXED QUANTITY & PRICING TABLE EDITOR (PER PAPER OR SHARED BASE) */}
      {subTab === 'pricing' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4 text-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Exact Fixed Quantity &amp; Pricing Table
              </h3>
              <p className="text-[11px] text-slate-500">
                Every quantity has its own exact fixed total price (MRP inclusive of all taxes). You can edit the default table or assign separate fixed prices per paper type.
              </p>
            </div>
            <button
              type="button"
              onClick={addQuantityTier}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Quantity Option</span>
            </button>
          </div>

          {/* Paper Pricing Scope Selector */}
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-600 mr-1">Editing Prices For:</span>
            <button
              type="button"
              onClick={() => setPricingTargetPaperId('base')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                pricingTargetPaperId === 'base'
                  ? 'bg-orange-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              Default Table (All Papers)
            </button>
            {draft.paperOptions.map((paper) => (
              <button
                key={paper.id}
                type="button"
                onClick={() => setPricingTargetPaperId(paper.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                  pricingTargetPaperId === paper.id
                    ? 'bg-orange-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {paper.name}
                {paper.customQuantityTiers && paper.customQuantityTiers.length > 0 ? ' (Custom)' : ''}
              </button>
            ))}
          </div>

          {activePaperObj && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              <span className="text-[11px] font-semibold">
                {isUsingCustomPaperPricing
                  ? `Custom fixed price table is active for "${activePaperObj.name}".`
                  : `"${activePaperObj.name}" currently inherits the Default Table. Edit any row below to create a custom table for this paper.`}
              </span>
              {isUsingCustomPaperPricing && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft((prev) => ({
                      ...prev,
                      paperOptions: prev.paperOptions.map((p) =>
                        p.id === activePaperObj.id ? { ...p, customQuantityTiers: undefined } : p
                      ),
                    }));
                  }}
                  className="px-3 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                >
                  Reset to Default Table
                </button>
              )}
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-[10px] font-extrabold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Quantity</th>
                  <th className="py-2.5 px-3">Total Price (₹ MRP)</th>
                  <th className="py-2.5 px-3">Price / Unit (₹)</th>
                  <th className="py-2.5 px-3 text-center">Recommended Badge</th>
                  <th className="py-2.5 px-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedTiers.map((tier, idx) => (
                  <tr key={tier.id} className={tier.isRecommended ? 'bg-orange-50/50' : ''}>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={1}
                        value={tier.quantity}
                        onChange={(e) =>
                          updateTier(idx, { quantity: Math.max(1, Number(e.target.value) || 0) })
                        }
                        className="w-24 px-2.5 py-1.5 border border-slate-200 rounded-lg font-mono font-bold"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        step="0.01"
                        min={1}
                        value={tier.totalPrice}
                        onChange={(e) =>
                          updateTier(idx, { totalPrice: Math.max(1, Number(e.target.value) || 0) })
                        }
                        className="w-32 px-2.5 py-1.5 border border-slate-200 rounded-lg font-mono font-bold"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        step="0.01"
                        min={0.01}
                        value={tier.pricePerUnit}
                        onChange={(e) =>
                          updateTier(idx, {
                            pricePerUnit: Math.max(0.01, Number(e.target.value) || 0),
                          })
                        }
                        className="w-24 px-2.5 py-1.5 border border-slate-200 rounded-lg font-mono"
                      />
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => toggleRecommendedTier(idx)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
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
                        disabled={displayedTiers.length <= 1}
                        onClick={() => removeQuantityTier(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                        title="Remove quantity option"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                commitDraft(draft, 'Saved exact Letter Head quantity & pricing table.')
              }
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Quantity Pricing</span>
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: DELIVERY PIN CODES, CUTOFF TIME, SAME-DAY & COD CONTROLS */}
      {subTab === 'delivery' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Same Day Eligibility Toggle */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-600" />
                  <span>Same Day Delivery &amp; Cutoff Time</span>
                </h4>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.delivery.sameDayEnabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        delivery: { ...draft.delivery, sameDayEnabled: e.target.checked },
                      })
                    }
                    className="rounded text-orange-600"
                  />
                  <span>Enabled</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Cutoff Hour (0–23)</label>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={draft.delivery.cutoffHour}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        delivery: {
                          ...draft.delivery,
                          cutoffHour: Math.max(0, Math.min(23, Number(e.target.value) || 0)),
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Cutoff Minute (0–59)</label>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={draft.delivery.cutoffMinute}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        delivery: {
                          ...draft.delivery,
                          cutoffMinute: Math.max(0, Math.min(59, Number(e.target.value) || 0)),
                        },
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Active cutoff:{' '}
                <strong className="text-slate-800">
                  {formatCutoffTime(draft.delivery.cutoffHour, draft.delivery.cutoffMinute)}
                </strong>
                . Orders after this time on eligible PINs schedule for the next working day.
              </p>
            </div>

            {/* Cash on Delivery & Standard Delivery Estimate */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Banknote className="w-4 h-4 text-emerald-600" />
                  <span>Cash on Delivery (Standard Only)</span>
                </h4>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.delivery.codEnabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        delivery: { ...draft.delivery, codEnabled: e.target.checked },
                      })
                    }
                    className="rounded text-orange-600"
                  />
                  <span>{draft.delivery.codEnabled ? 'COD Enabled' : 'COD Disabled'}</span>
                </label>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Standard Delivery Estimate Label
                </label>
                <input
                  type="text"
                  value={draft.delivery.standardDeliveryEstimate}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      delivery: { ...draft.delivery, standardDeliveryEstimate: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Cash on Delivery is automatically restricted to Standard Delivery orders at checkout.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                commitDraft(draft, 'Saved Same Day Delivery cutoff & Cash on Delivery settings.')
              }
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Delivery Policy Settings</span>
            </button>
          </div>

          {/* Eligible Same-Day PIN Codes Manager */}
          <div className="p-5 rounded-2xl bg-orange-50/40 border border-orange-200/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  <span>
                    Same Day Delivery Eligible PIN Codes ({draft.delivery.eligiblePinCodes.length})
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Only PIN codes added here will show Same Day Delivery eligibility on the Letter Head product page. Add single or comma-separated 6-digit PIN codes.
                </p>
              </div>

              {draft.delivery.eligiblePinCodes.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    commitDraft(
                      { ...draft, delivery: { ...draft.delivery, eligiblePinCodes: [] } },
                      'Cleared all Same Day Delivery PIN codes.'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 font-bold text-[11px] hover:bg-rose-50 cursor-pointer"
                >
                  Clear All PINs
                </button>
              )}
            </div>

            <form onSubmit={handleAddPinCodes} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter 6-digit PIN code(s), e.g. 400001, 400021, 400051"
                className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl font-mono"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shrink-0 cursor-pointer"
              >
                Add PIN Code(s)
              </button>
            </form>

            {pinFeedback && (
              <p className="text-[11px] font-bold text-rose-600">{pinFeedback}</p>
            )}

            {draft.delivery.eligiblePinCodes.length === 0 ? (
              <div className="p-4 rounded-xl bg-white border border-dashed border-slate-300 text-center text-slate-500 text-[11px]">
                No Same Day Delivery PIN codes configured yet. All PIN codes currently default to Standard Delivery until eligible PINs are added here.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {draft.delivery.eligiblePinCodes.map((pin) => (
                  <span
                    key={pin}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-orange-200 text-slate-900 font-mono font-bold text-xs shadow-2xs"
                  >
                    <span>{pin}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePinCode(pin)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      title={`Remove ${pin}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: LETTER HEAD CUSTOMER ORDERS */}
      {subTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Order ID &amp; Date</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Paper, Quantity &amp; Delivery</th>
                  <th className="py-3.5 px-4">Payment &amp; Total</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {letterheadOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No Letter Head orders placed yet. Orders placed via Checkout will appear here automatically.
                    </td>
                  </tr>
                ) : (
                  letterheadOrders.map((ord) => {
                    const lhItems = ord.items.filter(
                      (i) => Boolean(i.letterheadConfig) || i.product.id === config.id
                    );
                    return (
                      <tr key={ord.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <span className="font-mono font-bold text-slate-900 block">{ord.id}</span>
                          <span className="text-[10px] text-slate-400">{ord.date}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-slate-900 block">
                            {ord.shippingAddress.company || ord.shippingAddress.name}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {ord.shippingAddress.city} ({ord.shippingAddress.pinCode})
                          </span>
                        </td>
                        <td className="py-3 px-4 space-y-1">
                          {lhItems.map((item, idx) => (
                            <div key={idx}>
                              <span className="font-bold text-slate-900 block">
                                {item.quantity.toLocaleString('en-IN')} × {item.product.name}
                              </span>
                              {item.letterheadConfig && (
                                <span className="text-[10px] text-slate-500 block">
                                  {item.letterheadConfig.paperType} · {item.letterheadConfig.deliverySpeed}
                                  {item.letterheadConfig.pinCode
                                    ? ` (PIN ${item.letterheadConfig.pinCode})`
                                    : ''}
                                  {item.letterheadConfig.designFileName
                                    ? ` · File: ${item.letterheadConfig.designFileName}`
                                    : ''}
                                </span>
                              )}
                            </div>
                          ))}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono font-extrabold text-slate-900 block">
                            ₹{ord.total.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700">
                            {ord.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              onUpdateOrderStatus?.(ord.id, e.target.value as Order['status'])
                            }
                            className="px-2.5 py-1.5 text-xs rounded-lg font-bold border border-slate-200 bg-white"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Artwork Approved">Artwork Approved</option>
                            <option value="In Production">In Production</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLetterheadManager;
