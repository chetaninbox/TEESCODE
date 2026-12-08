import { useEffect, useState } from 'react';
import { Eye, Plus, Save, Trash2 } from 'lucide-react';
import { TentCardConfig, TentCardQuantityTier } from '../types';

interface AdminTentCardManagerProps {
  config: TentCardConfig;
  onUpdateConfig: (config: TentCardConfig) => void;
  onPreviewLive?: () => void;
}

const fieldClass =
  'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100';

const parseList = (value: string) =>
  [...new Set(value.split('\n').map((item) => item.trim()).filter(Boolean))];

export default function AdminTentCardManager({
  config,
  onUpdateConfig,
  onPreviewLive,
}: AdminTentCardManagerProps) {
  const [draft, setDraft] = useState(config);
  const [finishText, setFinishText] = useState(config.finishes.join('\n'));
  const [imageText, setImageText] = useState(config.images.join('\n'));
  const [feedback, setFeedback] = useState('');
  const [feedbackIsError, setFeedbackIsError] = useState(false);

  useEffect(() => {
    setDraft(config);
    setFinishText(config.finishes.join('\n'));
    setImageText(config.images.join('\n'));
  }, [config]);

  const updateTier = (index: number, key: keyof TentCardQuantityTier, value: string) => {
    const numberValue = Number(value);
    setDraft((current) => ({
      ...current,
      quantityTiers: current.quantityTiers.map((tier, tierIndex) =>
        tierIndex === index
          ? { ...tier, [key]: Number.isFinite(numberValue) ? numberValue : 0 }
          : tier
      ),
    }));
  };

  const handleSave = () => {
    const finishes = parseList(finishText);
    const images = parseList(imageText);
    const tiers = [...draft.quantityTiers].sort((a, b) => a.quantity - b.quantity);
    const hasInvalidTier = tiers.some(
      (tier) =>
        !Number.isInteger(tier.quantity) ||
        tier.quantity < 1 ||
        !Number.isFinite(tier.totalPrice) ||
        tier.totalPrice <= 0 ||
        !Number.isFinite(tier.pricePerUnit) ||
        tier.pricePerUnit <= 0
    );
    const hasDuplicateQuantity = new Set(tiers.map((tier) => tier.quantity)).size !== tiers.length;

    if (!draft.name.trim() || !draft.tagline.trim() || !draft.description.trim()) {
      setFeedback('Product name, tagline and description are required.');
      setFeedbackIsError(true);
      return;
    }
    if (!images.length || images.some((image) => !/^https?:\/\//i.test(image))) {
      setFeedback('Add at least one valid http or https product image URL.');
      setFeedbackIsError(true);
      return;
    }
    if (!finishes.length) {
      setFeedback('Add at least one available finish.');
      setFeedbackIsError(true);
      return;
    }
    if (!tiers.length || hasInvalidTier || hasDuplicateQuantity) {
      setFeedback('Each pricing tier needs a unique positive quantity, total and per-unit price.');
      setFeedbackIsError(true);
      return;
    }

    onUpdateConfig({
      ...draft,
      name: draft.name.trim(),
      tagline: draft.tagline.trim(),
      description: draft.description.trim(),
      images,
      finishes,
      quantityTiers: tiers,
    });
    setFeedback('Tent Cards settings updated.');
    setFeedbackIsError(false);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-950">Custom Printed Tent Cards</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Edit tent card copy, images, finishes and exact quantity tier pricing.
          </p>
        </div>
        <div className="flex gap-2">
          {onPreviewLive && (
            <button
              type="button"
              onClick={onPreviewLive}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Eye className="h-4 w-4" />
              Preview product
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-700"
          >
            <Save className="h-4 w-4" />
            Save changes
          </button>
        </div>
      </header>

      {feedback && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm font-semibold ${
            feedbackIsError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {feedback}
        </p>
      )}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-bold text-slate-900">Product content and specifications</h3>
        <label className="block text-xs font-semibold text-slate-600">
          Product name
          <input
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            className={fieldClass}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          Tagline
          <input
            value={draft.tagline}
            onChange={(event) => setDraft({ ...draft, tagline: event.target.value })}
            className={fieldClass}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          Description
          <textarea
            rows={3}
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
            className={fieldClass}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          {([
            ['printedSidesSize', 'Printed sides size'],
            ['printing', 'Printing'],
            ['cardStock', 'Card stock'],
          ] as const).map(([key, label]) => (
            <label key={key} className="block text-xs font-semibold text-slate-600">
              {label}
              <input
                value={draft[key]}
                onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                className={fieldClass}
              />
            </label>
          ))}
        </div>
        <label className="block text-xs font-semibold text-slate-600">
          Available finishes (one per line)
          <textarea
            rows={2}
            value={finishText}
            onChange={(event) => setFinishText(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          Product image URLs (one per line)
          <textarea
            rows={3}
            value={imageText}
            onChange={(event) => setImageText(event.target.value)}
            className={fieldClass}
          />
        </label>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Exact quantity pricing</h3>
            <p className="mt-1 text-xs text-slate-500">
              These totals and per-unit rates are used as entered; no prices are recalculated.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setDraft((current) => ({
                ...current,
                quantityTiers: [
                  ...current.quantityTiers,
                  { quantity: 0, totalPrice: 0, pricePerUnit: 0 },
                ],
              }))
            }
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            Add tier
          </button>
        </div>
        <div className="space-y-2">
          <div className="hidden grid-cols-[1fr_1fr_1fr_2rem] gap-2 px-2 text-[10px] font-bold uppercase text-slate-500 sm:grid">
            <span>Quantity</span>
            <span>Total price (₹)</span>
            <span>Per-unit rate (₹)</span>
            <span />
          </div>
          {draft.quantityTiers.map((tier, index) => (
            <div
              key={`${index}-${tier.quantity}`}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-100 p-3 sm:grid-cols-[1fr_1fr_1fr_2rem] sm:items-center sm:border-0 sm:p-0"
            >
              <label className="text-[10px] font-semibold text-slate-500 sm:hidden">
                Quantity
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={tier.quantity}
                  onChange={(event) => updateTier(index, 'quantity', event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="hidden sm:block">
                <input
                  type="number"
                  min="1"
                  step="1"
                  aria-label={`Tier ${index + 1} quantity`}
                  value={tier.quantity}
                  onChange={(event) => updateTier(index, 'quantity', event.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              {([
                ['totalPrice', 'Total price (₹)'],
                ['pricePerUnit', 'Per-unit rate (₹)'],
              ] as const).map(([key, label]) => (
                <label key={key} className="text-[10px] font-semibold text-slate-500 sm:block">
                  <span className="sm:hidden">{label}</span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    aria-label={`Tier ${index + 1} ${label}`}
                    value={tier[key]}
                    onChange={(event) => updateTier(index, key, event.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
              ))}
              <button
                type="button"
                aria-label={`Remove tier ${index + 1}`}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    quantityTiers: current.quantityTiers.filter((_, tierIndex) => tierIndex !== index),
                  }))
                }
                className="justify-self-end rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
