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
  SlidersHorizontal,
  Truck,
  MapPin,
  Layers,
} from 'lucide-react';
import { MousePadConfig, Order } from '../types';

interface AdminMousePadManagerProps {
  config: MousePadConfig;
  onUpdateConfig: (updated: MousePadConfig) => void;
  orders: Order[];
  onUpdateOrderStatus?: (orderId: string, status: Order['status']) => void;
  onPreviewLive?: () => void;
}

function cloneConfig(src: MousePadConfig): MousePadConfig {
  return {
    ...src,
    images: [...src.images],
    highlights: [...src.highlights],
    descriptionParagraphs: [...src.descriptionParagraphs],
    templateOptions: [...src.templateOptions],
    themeColors: src.themeColors.map((c) => ({ ...c })),
    thicknessOptions: src.thicknessOptions.map((t) => ({ ...t })),
    delivery: {
      ...src.delivery,
      eligiblePinCodes: [...src.delivery.eligiblePinCodes],
    },
  };
}

export const AdminMousePadManager: React.FC<AdminMousePadManagerProps> = ({
  config,
  onUpdateConfig,
  orders,
  onUpdateOrderStatus,
  onPreviewLive,
}) => {
  const [subTab, setSubTab] = useState<'product' | 'delivery' | 'orders'>('product');
  const [draft, setDraft] = useState<MousePadConfig>(() => cloneConfig(config));
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newPinCode, setNewPinCode] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const mousePadOrders = orders.filter((ord) =>
    ord.items.some((item) => Boolean(item.mousePadConfig) || item.product.id === config.id)
  );

  const commitDraft = (next: MousePadConfig, message: string) => {
    setDraft(next);
    onUpdateConfig(next);
    setSavedBanner(message);
    setTimeout(() => setSavedBanner(null), 2600);
  };

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    const next = { ...cloneConfig(draft), images: [...draft.images, trimmed] };
    setNewImageUrl('');
    commitDraft(next, 'Mouse Pad image added.');
  };

  const handleRemoveImage = (idx: number) => {
    if (draft.images.length <= 1) return;
    const next = {
      ...cloneConfig(draft),
      images: draft.images.filter((_, i) => i !== idx),
    };
    commitDraft(next, 'Image removed.');
  };

  const handleAddPinCode = () => {
    const cleaned = newPinCode.trim().replace(/\D/g, '');
    if (cleaned.length !== 6) return;
    if (draft.delivery.eligiblePinCodes.includes(cleaned)) {
      setNewPinCode('');
      return;
    }
    const next = cloneConfig(draft);
    next.delivery.eligiblePinCodes = [...next.delivery.eligiblePinCodes, cleaned];
    setNewPinCode('');
    commitDraft(next, `Mumbai PIN ${cleaned} added for Same Day Delivery.`);
  };

  const handleRemovePinCode = (pin: string) => {
    const next = cloneConfig(draft);
    next.delivery.eligiblePinCodes = next.delivery.eligiblePinCodes.filter((p) => p !== pin);
    commitDraft(next, `PIN ${pin} removed.`);
  };

  return (
    <div className="space-y-5 text-left">
      {/* Header Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <img
            src={draft.images[0]}
            alt={draft.name}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-contain bg-slate-50 border border-slate-200 p-1.5 shrink-0"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-black text-slate-900">Custom Mouse Pad Manager</h2>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  draft.enabled
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {draft.enabled ? 'Active in Storefront' : 'Hidden'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Base MRP: ₹{draft.basePrice.toFixed(2)} / unit · Size: {draft.sizeLabel} ·{' '}
              {draft.thicknessOptions.filter((t) => t.enabled).length} thickness options ·{' '}
              {draft.delivery.eligiblePinCodes.length} Mumbai Same-Day PINs
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              commitDraft(
                { ...cloneConfig(draft), enabled: !draft.enabled },
                !draft.enabled ? 'Custom Mouse Pad enabled.' : 'Custom Mouse Pad hidden.'
              )
            }
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              draft.enabled
                ? 'border-slate-200 text-slate-700 hover:bg-slate-50'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {draft.enabled ? 'Disable Product' : 'Enable Product'}
          </button>

          {onPreviewLive && (
            <button
              type="button"
              onClick={onPreviewLive}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live Page</span>
            </button>
          )}
        </div>
      </div>

      {savedBanner && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSubTab('product')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            subTab === 'product'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Details, Pricing &amp; Thickness</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('delivery')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            subTab === 'delivery'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Mumbai Same-Day Delivery &amp; COD</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('orders')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            subTab === 'orders'
              ? 'bg-slate-900 text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Mouse Pad Orders ({mousePadOrders.length})</span>
        </button>
      </div>

      {/* SUB-TAB 1: DETAILS, PRICING & THICKNESS */}
      {subTab === 'product' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              Product Details &amp; Base MRP
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Product Name</label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Size Specification</label>
                <input
                  type="text"
                  value={draft.sizeLabel}
                  onChange={(e) => setDraft({ ...draft, sizeLabel: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Base MRP / 1 Unit (₹ Incl. Taxes)
                </label>
                <input
                  type="number"
                  min={1}
                  value={draft.basePrice}
                  onChange={(e) =>
                    setDraft({ ...draft, basePrice: Math.max(1, Number(e.target.value) || 0) })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Max Direct Order Qty (Quote Threshold)
                </label>
                <input
                  type="number"
                  min={10}
                  value={draft.maxDirectOrderQty}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      maxDirectOrderQty: Math.max(10, Number(e.target.value) || 200),
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white font-mono"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="font-bold text-slate-700 block mb-1">Tagline</label>
              <textarea
                rows={2}
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.noSetupFee}
                onChange={(e) => setDraft({ ...draft, noSetupFee: e.target.checked })}
                className="rounded border-slate-300 text-orange-600"
              />
              <span>Show &ldquo;No setup fee&rdquo; badge on product page</span>
            </label>

            {/* Thickness Options Editor */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-orange-600" />
                <span>Thickness Options</span>
              </h4>
              {draft.thicknessOptions.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
                >
                  <input
                    type="text"
                    value={opt.name}
                    onChange={(e) => {
                      const next = cloneConfig(draft);
                      next.thicknessOptions[idx].name = e.target.value;
                      setDraft(next);
                    }}
                    className="sm:col-span-4 px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-bold"
                  />
                  <input
                    type="text"
                    value={opt.thicknessLabel}
                    onChange={(e) => {
                      const next = cloneConfig(draft);
                      next.thicknessOptions[idx].thicknessLabel = e.target.value;
                      setDraft(next);
                    }}
                    className="sm:col-span-3 px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-mono"
                  />
                  <div className="sm:col-span-3 flex items-center gap-1">
                    <span className="text-slate-500">+₹</span>
                    <input
                      type="number"
                      min={0}
                      value={opt.addonPrice}
                      onChange={(e) => {
                        const next = cloneConfig(draft);
                        next.thicknessOptions[idx].addonPrice = Math.max(
                          0,
                          Number(e.target.value) || 0
                        );
                        setDraft(next);
                      }}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg bg-white font-mono font-bold"
                    />
                  </div>
                  <label className="sm:col-span-2 flex items-center justify-end gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={opt.enabled}
                      onChange={(e) => {
                        const next = cloneConfig(draft);
                        next.thicknessOptions[idx].enabled = e.target.checked;
                        setDraft(next);
                      }}
                    />
                    <span className="text-[11px] font-semibold">Active</span>
                  </label>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                commitDraft(cloneConfig(draft), 'Custom Mouse Pad details & pricing saved.')
              }
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>

          {/* Product Images */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-orange-600" />
              <span>Product Images ({draft.images.length})</span>
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {draft.images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden aspect-[4/3]"
                >
                  <img
                    src={img}
                    alt={`Mouse Pad ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain p-2"
                  />
                  {draft.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-2 right-2 p-1 bg-white/95 text-rose-600 rounded-lg shadow-xs cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                placeholder="Paste image URL..."
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white"
              />
              <button
                type="button"
                onClick={handleAddImage}
                className="px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: MUMBAI SAME DAY DELIVERY & COD */}
      {subTab === 'delivery' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Same Day Delivery (Mumbai PINs) &amp; COD Rules
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Orders before 12 noon qualify for Same Day Delivery on eligible Mumbai PIN codes.
                COD is permitted only for Standard delivery speed.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between cursor-pointer">
              <span className="font-bold text-slate-800">Enable Mumbai Same Day Delivery</span>
              <input
                type="checkbox"
                checked={draft.delivery.sameDayEnabled}
                onChange={(e) => {
                  const next = cloneConfig(draft);
                  next.delivery.sameDayEnabled = e.target.checked;
                  commitDraft(next, 'Same Day Delivery setting updated.');
                }}
              />
            </label>

            <label className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between cursor-pointer">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Banknote className="w-4 h-4 text-emerald-600" />
                <span>Enable COD (Standard Speed Only)</span>
              </span>
              <input
                type="checkbox"
                checked={draft.delivery.codEnabled}
                onChange={(e) => {
                  const next = cloneConfig(draft);
                  next.delivery.codEnabled = e.target.checked;
                  commitDraft(next, 'COD setting updated.');
                }}
              />
            </label>
          </div>

          {/* Eligible Mumbai PIN Codes */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span>Eligible Mumbai PIN Codes ({draft.delivery.eligiblePinCodes.length})</span>
            </h4>

            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                maxLength={6}
                placeholder="Add 6-digit Mumbai PIN..."
                value={newPinCode}
                onChange={(e) => setNewPinCode(e.target.value.replace(/\D/g, ''))}
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl font-mono"
              />
              <button
                type="button"
                onClick={handleAddPinCode}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Add PIN
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
              {draft.delivery.eligiblePinCodes.map((pin) => (
                <span
                  key={pin}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono font-bold text-slate-700"
                >
                  <span>{pin}</span>
                  <button
                    type="button"
                    onClick={() => handleRemovePinCode(pin)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: ORDERS */}
      {subTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order ID &amp; Date</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Configuration</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {mousePadOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No Custom Mouse Pad orders placed yet. Orders placed via checkout will appear
                      here immediately.
                    </td>
                  </tr>
                ) : (
                  mousePadOrders.map((ord) => {
                    const mpItems = ord.items.filter(
                      (i) => Boolean(i.mousePadConfig) || i.product.id === config.id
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
                            {ord.shippingAddress.city}, {ord.shippingAddress.pinCode}
                          </span>
                        </td>
                        <td className="py-3 px-4 space-y-1">
                          {mpItems.map((it, idx) => (
                            <div key={idx} className="text-[11px]">
                              <span className="font-bold text-slate-900">
                                Qty {it.quantity} · {it.mousePadConfig?.thicknessName} (
                                {it.mousePadConfig?.thicknessSpec})
                              </span>
                              <span className="block text-slate-500">
                                {it.mousePadConfig?.deliverySpeed}
                                {it.mousePadConfig?.templateName
                                  ? ` · ${it.mousePadConfig.templateName}`
                                  : ''}
                                {it.mousePadConfig?.designFileName
                                  ? ` · File: ${it.mousePadConfig.designFileName}`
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

export default AdminMousePadManager;
