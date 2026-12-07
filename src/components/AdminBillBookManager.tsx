import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  X,
  Check,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
  MapPin,
  Clock,
  Banknote,
  Package,
  FileText,
  SlidersHorizontal,
  Ruler,
  Magnet,
} from 'lucide-react';
import { BillBookConfig, BillBookSizeOption, Order } from '../types';
import { formatBillBookCutoffTime } from '../billBookData';

interface AdminBillBookManagerProps {
  config: BillBookConfig;
  onUpdateConfig: (updated: BillBookConfig) => void;
  orders: Order[];
  onUpdateOrderStatus?: (orderId: string, status: Order['status']) => void;
  onPreviewLive?: () => void;
}

function cloneConfig(src: BillBookConfig): BillBookConfig {
  return {
    ...src,
    images: [...src.images],
    highlights: [...src.highlights],
    specifications: { ...src.specifications },
    sizes: src.sizes.map((s) => ({ ...s })),
    delivery: {
      ...src.delivery,
      eligiblePinCodes: [...src.delivery.eligiblePinCodes],
    },
  };
}

export const AdminBillBookManager: React.FC<AdminBillBookManagerProps> = ({
  config,
  onUpdateConfig,
  orders,
  onUpdateOrderStatus,
  onPreviewLive,
}) => {
  const [subTab, setSubTab] = useState<'product' | 'sizes' | 'delivery' | 'orders'>('product');
  const [draft, setDraft] = useState<BillBookConfig>(() => cloneConfig(config));
  const [newImageUrl, setNewImageUrl] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const billBookOrders = orders.filter((ord) =>
    ord.items.some((item) => Boolean(item.billBookConfig) || item.product.id === config.id)
  );

  const commitDraft = (next: BillBookConfig, message: string) => {
    setDraft(next);
    onUpdateConfig(cloneConfig(next));
    setSavedBanner(message);
    setTimeout(() => setSavedBanner(null), 3000);
  };

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    const next = { ...draft, images: [...draft.images, trimmed] };
    setNewImageUrl('');
    commitDraft(next, 'Product image added and synced to live catalog.');
  };

  const handleRemoveImage = (index: number) => {
    if (draft.images.length <= 1) return;
    const next = { ...draft, images: draft.images.filter((_, i) => i !== index) };
    commitDraft(next, 'Image removed.');
  };

  const handleUpdateSize = (
    id: string,
    patch: Partial<BillBookSizeOption>
  ) => {
    const nextSizes = draft.sizes.map((s) => {
      if (patch.isDefault) {
        return s.id === id ? { ...s, ...patch, isDefault: true } : { ...s, isDefault: false };
      }
      return s.id === id ? { ...s, ...patch } : s;
    });
    setDraft({ ...draft, sizes: nextSizes });
  };

  const handleAddSize = () => {
    const newSize: BillBookSizeOption = {
      id: `size-${Date.now()}`,
      label: 'New Size',
      addonPrice: 0,
      isDefault: false,
      enabled: true,
    };
    setDraft({ ...draft, sizes: [...draft.sizes, newSize] });
  };

  const handleDeleteSize = (id: string) => {
    if (draft.sizes.length <= 1) return;
    const nextSizes = draft.sizes.filter((s) => s.id !== id);
    if (!nextSizes.some((s) => s.isDefault) && nextSizes[0]) {
      nextSizes[0] = { ...nextSizes[0], isDefault: true };
    }
    setDraft({ ...draft, sizes: nextSizes });
  };

  const handleAddPins = (e: React.FormEvent) => {
    e.preventDefault();
    setPinFeedback(null);
    const tokens = pinInput
      .split(/[\s,;]+/)
      .map((t) => t.replace(/\D/g, '').trim())
      .filter((t) => t.length === 6);

    if (tokens.length === 0) {
      setPinFeedback('Enter one or more valid 6-digit Mumbai PIN codes (comma or space separated).');
      return;
    }

    const merged = Array.from(new Set([...draft.delivery.eligiblePinCodes, ...tokens]));
    const addedCount = merged.length - draft.delivery.eligiblePinCodes.length;
    setPinInput('');
    commitDraft(
      {
        ...draft,
        delivery: { ...draft.delivery, eligiblePinCodes: merged },
      },
      `Added ${addedCount} eligible Next Day Delivery PIN code${addedCount === 1 ? '' : 's'}.`
    );
  };

  const handleRemovePin = (pin: string) => {
    commitDraft(
      {
        ...draft,
        delivery: {
          ...draft.delivery,
          eligiblePinCodes: draft.delivery.eligiblePinCodes.filter((p) => p !== pin),
        },
      },
      `Removed PIN ${pin} from Next Day Delivery list.`
    );
  };

  return (
    <div className="space-y-5 text-left">
      {/* Top Banner */}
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
              Stationery / Bill Book Manager
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              {draft.name} — Base ₹{draft.basePrice.toFixed(2)} (MRP Incl. Taxes)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {draft.sizes.filter((s) => s.enabled).length} sizes active ·{' '}
              {draft.delivery.eligiblePinCodes.length} Next Day Mumbai PINs · Cutoff{' '}
              {formatBillBookCutoffTime(draft.delivery.cutoffHour, draft.delivery.cutoffMinute)} ·{' '}
              COD {draft.delivery.codEnabled ? 'Enabled' : 'Disabled'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          { id: 'product', label: 'Details & Images', icon: ImageIcon },
          { id: 'sizes', label: 'Base Price, Sizes & Magnetic', icon: Ruler },
          { id: 'delivery', label: 'Next Day PINs & COD', icon: MapPin },
          { id: 'orders', label: `Bill Book Orders (${billBookOrders.length})`, icon: Package },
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

      {/* SUB-TAB 1: DETAILS & IMAGES */}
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
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl bg-slate-50 border border-slate-200 w-full">
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
                  className="rounded text-orange-600"
                />
                <span className="font-bold text-slate-700">
                  Product Active &amp; Visible on Storefront
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Product Description</label>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Important Notice (No Carbon / Pink-Yellow Copies / Serial Numbers)
            </label>
            <input
              type="text"
              value={draft.disclaimerNotice}
              onChange={(e) => setDraft({ ...draft, disclaimerNotice: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-amber-50/40"
            />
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
                    alt={`Bill Book ${idx + 1}`}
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

          <div className="pt-2">
            <button
              type="button"
              onClick={() => commitDraft(draft, 'Bill Book product details saved and published.')}
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save Product Details</span>
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: BASE PRICE, SIZES & MAGNETIC OPTION */}
      {subTab === 'sizes' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <label className="font-bold text-slate-700 block">
                Base Pad MRP (₹, Inclusive of All Taxes)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={draft.basePrice}
                onChange={(e) =>
                  setDraft({ ...draft, basePrice: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono font-bold text-sm"
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <label className="font-bold text-slate-700 flex items-center gap-1.5">
                <Magnet className="w-3.5 h-3.5 text-orange-600" />
                <span>Magnetic Backing Add-on (₹ per pad)</span>
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={draft.magneticAddonPrice}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    magneticAddonPrice: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono font-bold text-sm"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-orange-600" />
                <span>Size Options &amp; Add-on Pricing</span>
              </h3>
              <button
                type="button"
                onClick={handleAddSize}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold hover:bg-orange-600 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Size</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left divide-y divide-slate-100">
                <thead className="bg-slate-50 text-[10px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3">Size Label</th>
                    <th className="py-2.5 px-3">Add-on Price (₹)</th>
                    <th className="py-2.5 px-3">Final Pad MRP</th>
                    <th className="py-2.5 px-3">Default</th>
                    <th className="py-2.5 px-3">Active</th>
                    <th className="py-2.5 px-3 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {draft.sizes.map((size) => (
                    <tr key={size.id}>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={size.label}
                          onChange={(e) => handleUpdateSize(size.id, { label: e.target.value })}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold w-36"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          min={0}
                          value={size.addonPrice}
                          onChange={(e) =>
                            handleUpdateSize(size.id, {
                              addonPrice: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono font-bold w-24"
                        />
                      </td>
                      <td className="py-2.5 px-3 font-mono font-extrabold text-slate-900">
                        ₹{(draft.basePrice + size.addonPrice).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="radio"
                          name="billbook-default-size"
                          checked={Boolean(size.isDefault)}
                          onChange={() => handleUpdateSize(size.id, { isDefault: true })}
                          className="text-orange-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={size.enabled}
                          onChange={(e) => handleUpdateSize(size.id, { enabled: e.target.checked })}
                          className="rounded text-orange-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          disabled={draft.sizes.length <= 1}
                          onClick={() => handleDeleteSize(size.id)}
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
          </div>

          <button
            type="button"
            onClick={() => commitDraft(draft, 'Bill Book pricing and sizes updated live.')}
            className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Pricing &amp; Sizes</span>
          </button>
        </div>
      )}

      {/* SUB-TAB 3: NEXT DAY DELIVERY PINS & COD */}
      {subTab === 'delivery' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-6 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.delivery.nextDayEnabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    delivery: { ...draft.delivery, nextDayEnabled: e.target.checked },
                  })
                }
                className="rounded text-orange-600"
              />
              <div>
                <span className="font-bold text-slate-900 block">Next Day Delivery (Mumbai)</span>
                <span className="text-[11px] text-slate-500">
                  Enable next day option for eligible PINs
                </span>
              </div>
            </label>

            <label className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 cursor-pointer">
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
              <div>
                <span className="font-bold text-slate-900 flex items-center gap-1">
                  <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Cash on Delivery (COD)</span>
                </span>
                <span className="text-[11px] text-slate-500">Allow COD at checkout</span>
              </div>
            </label>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-900 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-600" />
                <span>Next Day Cutoff Time (24h)</span>
              </span>
              <div className="flex items-center gap-2">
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
                  className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono font-bold"
                />
                <span>:</span>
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
                  className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono font-bold"
                />
                <span className="text-[11px] text-slate-500">
                  ({formatBillBookCutoffTime(draft.delivery.cutoffHour, draft.delivery.cutoffMinute)})
                </span>
              </div>
            </div>
          </div>

          {/* Eligible Mumbai PIN Codes */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px]">
              Eligible Mumbai PIN Codes for Next Day Delivery ({draft.delivery.eligiblePinCodes.length})
            </h3>
            <form onSubmit={handleAddPins} className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <input
                type="text"
                placeholder="Enter 6-digit PINs (e.g. 400001, 400021, 400050)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-orange-600 text-white font-bold transition-colors cursor-pointer"
              >
                Add PIN Code(s)
              </button>
            </form>
            {pinFeedback && <p className="text-rose-600 font-semibold">{pinFeedback}</p>}

            {draft.delivery.eligiblePinCodes.length === 0 ? (
              <p className="text-slate-500 italic">
                No Mumbai PIN codes added yet. Add eligible 6-digit PIN codes above to activate Next Day Delivery checks for those areas.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {draft.delivery.eligiblePinCodes.map((pin) => (
                  <span
                    key={pin}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-800 font-mono font-bold"
                  >
                    <span>{pin}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePin(pin)}
                      className="text-orange-600 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => commitDraft(draft, 'Next Day Delivery and COD settings saved.')}
            className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Delivery Settings</span>
          </button>
        </div>
      )}

      {/* SUB-TAB 4: BILL BOOK ORDERS */}
      {subTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order ID &amp; Date</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Bill Book Configuration</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {billBookOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      <FileText className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                      No Bill Book orders placed yet.
                    </td>
                  </tr>
                ) : (
                  billBookOrders.map((ord) => {
                    const bbItems = ord.items.filter(
                      (i) => Boolean(i.billBookConfig) || i.product.id === config.id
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
                          {bbItems.map((it, idx) => (
                            <div key={idx} className="text-[11px]">
                              <span className="font-bold text-slate-800">
                                {it.quantity} pad(s) · {it.billBookConfig?.sizeLabel || it.selectedSize}
                                {it.billBookConfig?.magneticOption ? ' · Magnetic' : ''}
                              </span>
                              <span className="text-slate-500 block text-[10px]">
                                {it.billBookConfig?.deliverySpeed}
                                {it.billBookConfig?.designFileName
                                  ? ` · Design: ${it.billBookConfig.designFileName}`
                                  : it.billBookConfig?.businessName
                                    ? ` · Custom: ${it.billBookConfig.businessName}`
                                    : ''}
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

export default AdminBillBookManager;
