import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  X,
  Check,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  Banknote,
  Package,
  Mail,
  SlidersHorizontal,
  Star,
  Lock,
} from 'lucide-react';
import { EnvelopeConfig, EnvelopeQuantityTier, Order } from '../types';

interface AdminEnvelopeManagerProps {
  config: EnvelopeConfig;
  onUpdateConfig: (updated: EnvelopeConfig) => void;
  orders: Order[];
  onUpdateOrderStatus?: (orderId: string, status: Order['status']) => void;
  onPreviewLive?: () => void;
}

function cloneConfig(src: EnvelopeConfig): EnvelopeConfig {
  return {
    ...src,
    images: [...src.images],
    highlights: [...src.highlights],
    descriptionParagraphs: [...src.descriptionParagraphs],
    industryTemplates: [...src.industryTemplates],
    paperOptions: src.paperOptions.map((p) => ({
      ...p,
      customQuantityTiers: p.customQuantityTiers?.map((t) => ({ ...t })),
    })),
    sizeOptions: src.sizeOptions.map((s) => ({ ...s })),
    quantityTiers: src.quantityTiers.map((t) => ({ ...t })),
  };
}

export const AdminEnvelopeManager: React.FC<AdminEnvelopeManagerProps> = ({
  config,
  onUpdateConfig,
  orders,
  onUpdateOrderStatus,
  onPreviewLive,
}) => {
  const [subTab, setSubTab] = useState<'product' | 'pricing' | 'orders'>('product');
  const [draft, setDraft] = useState<EnvelopeConfig>(() => cloneConfig(config));
  const [newImageUrl, setNewImageUrl] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const envelopeOrders = orders.filter((ord) =>
    ord.items.some((item) => Boolean(item.envelopeConfig) || item.product.id === config.id)
  );

  const commitDraft = (next: EnvelopeConfig, message: string) => {
    setDraft(next);
    onUpdateConfig(cloneConfig(next));
    setSavedBanner(message);
    setTimeout(() => setSavedBanner(null), 3000);
  };

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setNewImageUrl('');
    commitDraft(
      { ...draft, images: [...draft.images, trimmed] },
      'Envelope image added and synced to live storefront.'
    );
  };

  const handleRemoveImage = (index: number) => {
    if (draft.images.length <= 1) return;
    commitDraft(
      { ...draft, images: draft.images.filter((_, i) => i !== index) },
      'Image removed.'
    );
  };

  const handleUpdateTier = (id: string, patch: Partial<EnvelopeQuantityTier>) => {
    const nextTiers = draft.quantityTiers.map((t) => {
      if (patch.isRecommended) {
        return t.id === id
          ? { ...t, ...patch, isRecommended: true }
          : { ...t, isRecommended: false };
      }
      if (t.id !== id) return t;
      const updated = { ...t, ...patch };
      if (
        (patch.totalPrice !== undefined || patch.quantity !== undefined) &&
        patch.pricePerUnit === undefined &&
        updated.quantity > 0
      ) {
        updated.pricePerUnit = Number((updated.totalPrice / updated.quantity).toFixed(2));
      }
      return updated;
    });
    setDraft({ ...draft, quantityTiers: nextTiers });
  };

  const handleAddTier = () => {
    const last = draft.quantityTiers[draft.quantityTiers.length - 1];
    const nextQty = last ? last.quantity + 500 : 10;
    const unit = last ? last.pricePerUnit : 11.8;
    const newTier: EnvelopeQuantityTier = {
      id: `env-${Date.now()}`,
      quantity: nextQty,
      totalPrice: Number((nextQty * unit).toFixed(2)),
      pricePerUnit: unit,
    };
    setDraft({ ...draft, quantityTiers: [...draft.quantityTiers, newTier] });
  };

  const handleDeleteTier = (id: string) => {
    if (draft.quantityTiers.length <= 1) return;
    setDraft({
      ...draft,
      quantityTiers: draft.quantityTiers.filter((t) => t.id !== id),
    });
  };

  return (
    <div className="space-y-5 text-left">
      {/* Top Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-4">
          <img
            src={draft.images[0]}
            alt={draft.name}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-contain bg-slate-50 border border-slate-200 p-1.5 shrink-0"
          />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600 block">
              Stationery / Envelopes Manager
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              {draft.name} — {draft.quantityTiers.length} Fixed Quantity Pricing Tiers
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Starting at ₹{(draft.quantityTiers[0]?.totalPrice ?? 179).toFixed(2)} for{' '}
              {draft.quantityTiers[0]?.quantity ?? 10} envelopes ·{' '}
              {draft.paperOptions.filter((p) => p.enabled).length} paper stocks · COD{' '}
              {draft.codEnabled ? 'Enabled' : 'Disabled'}
            </p>
          </div>
        </div>

        {onPreviewLive && (
          <button
            type="button"
            onClick={onPreviewLive}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Live Page</span>
          </button>
        )}
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        {[
          { id: 'product', label: 'Details, Paper, Sizes & COD', icon: ImageIcon },
          { id: 'pricing', label: `Fixed Pricing Table (${draft.quantityTiers.length})`, icon: SlidersHorizontal },
          { id: 'orders', label: `Envelope Orders (${envelopeOrders.length})`, icon: Package },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as typeof subTab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: DETAILS, PAPER, SIZES & COD */}
      {subTab === 'product' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Product Name</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Tagline</label>
              <input
                type="text"
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
                className="rounded text-orange-600"
              />
              <span className="font-bold text-slate-800">Active on Storefront</span>
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.codEnabled}
                onChange={(e) => setDraft({ ...draft, codEnabled: e.target.checked })}
                className="rounded text-orange-600"
              />
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                <span>Cash on Delivery</span>
              </span>
            </label>

            <label className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.securityTintAvailable}
                onChange={(e) => setDraft({ ...draft, securityTintAvailable: e.target.checked })}
                className="rounded text-orange-600"
              />
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-orange-600" />
                <span>Security Tint Option</span>
              </span>
            </label>
          </div>

          {/* Paper Options */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px]">
              Paper Stock Options
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {draft.paperOptions.map((paper) => (
                <div
                  key={paper.id}
                  className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2"
                >
                  <input
                    type="text"
                    value={paper.name}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        paperOptions: draft.paperOptions.map((p) =>
                          p.id === paper.id ? { ...p, name: e.target.value } : p
                        ),
                      })
                    }
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                  />
                  <label className="flex items-center gap-1.5 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={paper.enabled}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          paperOptions: draft.paperOptions.map((p) =>
                            p.id === paper.id ? { ...p, enabled: e.target.checked } : p
                          ),
                        })
                      }
                      className="rounded text-orange-600"
                    />
                    <span className="font-semibold">Active</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Product Images */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px]">
              Product Gallery Images
            </h3>
            <div className="flex flex-wrap gap-3">
              {draft.images.map((url, idx) => (
                <div
                  key={idx}
                  className="relative w-24 h-24 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 flex items-center justify-center"
                >
                  <img
                    src={url}
                    alt={`Envelope ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                  {draft.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-600 text-white shadow-xs cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2 max-w-xl">
              <input
                type="url"
                placeholder="Paste additional image URL..."
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-orange-600 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Image</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => commitDraft(draft, 'Envelope product settings saved and published.')}
            className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Envelope Settings</span>
          </button>
        </div>
      )}

      {/* SUB-TAB 2: FIXED QUANTITY PRICING TABLE */}
      {subTab === 'pricing' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px]">
                Exact Fixed Quantity Pricing Table
              </h3>
              <p className="text-slate-500 mt-0.5">
                Edit quantities, exact total prices, per-unit display rates, or toggle the Recommended badge.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTier}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-orange-600 text-white font-bold transition-colors cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Quantity Tier</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 max-h-[480px] overflow-y-auto">
            <table className="w-full text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Quantity</th>
                  <th className="py-2.5 px-3">Total Price (₹)</th>
                  <th className="py-2.5 px-3">Price Per Unit (₹)</th>
                  <th className="py-2.5 px-3">Recommended</th>
                  <th className="py-2.5 px-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {draft.quantityTiers.map((tier) => (
                  <tr key={tier.id}>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={1}
                        value={tier.quantity}
                        onChange={(e) =>
                          handleUpdateTier(tier.id, {
                            quantity: Math.max(1, parseInt(e.target.value, 10) || 1),
                          })
                        }
                        className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono font-bold"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={tier.totalPrice}
                        onChange={(e) =>
                          handleUpdateTier(tier.id, {
                            totalPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono font-bold"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={tier.pricePerUnit}
                        onChange={(e) =>
                          handleUpdateTier(tier.id, {
                            pricePerUnit: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <button
                        type="button"
                        onClick={() => handleUpdateTier(tier.id, { isRecommended: true })}
                        className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer ${
                          tier.isRecommended
                            ? 'bg-orange-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        <span>{tier.isRecommended ? 'Recommended' : 'Set'}</span>
                      </button>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        disabled={draft.quantityTiers.length <= 1}
                        onClick={() => handleDeleteTier(tier.id)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => commitDraft(draft, 'Envelope fixed quantity pricing table published.')}
            className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Pricing Table</span>
          </button>
        </div>
      )}

      {/* SUB-TAB 3: ENVELOPE ORDERS */}
      {subTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order ID &amp; Date</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Envelope Configuration</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {envelopeOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      <Mail className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                      No Envelope orders placed yet.
                    </td>
                  </tr>
                ) : (
                  envelopeOrders.map((ord) => {
                    const envItems = ord.items.filter(
                      (i) => Boolean(i.envelopeConfig) || i.product.id === config.id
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
                          <span className="text-[10px] text-slate-400">
                            {ord.shippingAddress.city}, {ord.shippingAddress.pinCode} · {ord.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3 px-4 space-y-1">
                          {envItems.map((it, idx) => (
                            <div key={idx} className="text-[11px]">
                              <span className="font-bold text-slate-800">
                                {it.quantity} pcs · {it.envelopeConfig?.sizeLabel || it.selectedSize} ·{' '}
                                {it.envelopeConfig?.paperStock}
                              </span>
                              <span className="text-slate-500 block text-[10px]">
                                {it.envelopeConfig?.securityTint ? 'Security Tint · ' : ''}
                                {it.envelopeConfig?.prePrintedReturnAddress ? 'Pre-printed Address · ' : ''}
                                {it.envelopeConfig?.designFileName
                                  ? `File: ${it.envelopeConfig.designFileName}`
                                  : it.envelopeConfig?.templateCategory || 'Standard Print'}
                              </span>
                            </div>
                          ))}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          ₹{ord.total.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              onUpdateOrderStatus?.(ord.id, e.target.value as Order['status'])
                            }
                            className="px-2 py-1 text-xs rounded-lg font-bold border border-slate-200 bg-white"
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

export default AdminEnvelopeManager;
