import { useEffect, useState } from 'react';
import { Eye, Plus, Save, Trash2 } from 'lucide-react';
import { MarketingPosterConfig } from '../types';

interface AdminMarketingPosterManagerProps {
  config: MarketingPosterConfig;
  onUpdateConfig: (config: MarketingPosterConfig) => void;
  onPreviewLive?: () => void;
}

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
const parsePinCodes = (value: string) => value.split(/[,\s]+/).map((pin) => pin.trim()).filter(Boolean);

export default function AdminMarketingPosterManager({
  config,
  onUpdateConfig,
  onPreviewLive,
}: AdminMarketingPosterManagerProps) {
  const [draft, setDraft] = useState(config);
  const [cityPinInputs, setCityPinInputs] = useState<Record<string, string>>({});
  const [fastestPinInput, setFastestPinInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackIsError, setFeedbackIsError] = useState(false);

  useEffect(() => {
    setDraft(config);
    setCityPinInputs(
      Object.fromEntries(
        config.delivery.sameDayCities.map((city) => [city.name, city.pinCodes.join(', ')])
      )
    );
    setFastestPinInput(config.delivery.fastestEligiblePinCodes.join(', '));
  }, [config]);

  const updateDelivery = <K extends keyof MarketingPosterConfig['delivery']>(
    key: K,
    value: MarketingPosterConfig['delivery'][K]
  ) => {
    setDraft((current) => ({
      ...current,
      delivery: { ...current.delivery, [key]: value },
    }));
  };

  const handleSave = () => {
    const pinInputs = [
      ...draft.delivery.sameDayCities.map((city) => ({
        label: city.name,
        codes: parsePinCodes(cityPinInputs[city.name] || ''),
      })),
      { label: 'Fastest delivery', codes: parsePinCodes(fastestPinInput) },
    ];
    const invalidPin = pinInputs
      .flatMap((input) => input.codes.map((code) => ({ ...input, code })))
      .find(({ code }) => !/^\d{6}$/.test(code));
    if (invalidPin) {
      setFeedback(`${invalidPin.label}: enter PIN codes as 6 digits separated by commas.`);
      setFeedbackIsError(true);
      return;
    }

    if (!Number.isFinite(draft.basePrice) || draft.basePrice < 0) {
      setFeedback('Base price must be zero or greater.');
      setFeedbackIsError(true);
      return;
    }
    if (
      draft.delivery.cutoffHour < 0 ||
      draft.delivery.cutoffHour > 23 ||
      draft.delivery.cutoffMinute < 0 ||
      draft.delivery.cutoffMinute > 59
    ) {
      setFeedback('Set a valid delivery cutoff time.');
      setFeedbackIsError(true);
      return;
    }
    if (
      draft.delivery.fastestCharge < 0 ||
      draft.delivery.standardCharge < 0 ||
      draft.delivery.fastestDeliveryDays < 0 ||
      draft.delivery.standardDeliveryDays < 0
    ) {
      setFeedback('Delivery charges and delivery-day estimates cannot be negative.');
      setFeedbackIsError(true);
      return;
    }

    const invalidTier = draft.quantityTiers.find(
      (tier) =>
        !Number.isInteger(tier.minQuantity) ||
        tier.minQuantity < 2 ||
        !Number.isFinite(tier.pricePerUnit) ||
        tier.pricePerUnit <= 0
    );
    const hasDuplicateTier = new Set(draft.quantityTiers.map((tier) => tier.minQuantity)).size !==
      draft.quantityTiers.length;
    if (invalidTier || hasDuplicateTier) {
      setFeedback('Each bulk tier needs a unique minimum quantity of 2 or more and a positive per-unit price.');
      setFeedbackIsError(true);
      return;
    }

    const updatedConfig: MarketingPosterConfig = {
      ...draft,
      quantityTiers: [...draft.quantityTiers].sort((a, b) => a.minQuantity - b.minQuantity),
      delivery: {
        ...draft.delivery,
        sameDayCities: draft.delivery.sameDayCities.map((city) => ({
          ...city,
          pinCodes: parsePinCodes(cityPinInputs[city.name] || ''),
        })),
        fastestEligiblePinCodes: parsePinCodes(fastestPinInput),
      },
    };
    onUpdateConfig(updatedConfig);
    setFeedback('Poster product settings updated.');
    setFeedbackIsError(false);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-950">Custom Marketing Posters</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Configure poster pricing, stock availability, bulk tiers and delivery eligibility.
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
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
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

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Product &amp; base pricing</h3>
            <p className="mt-1 text-xs text-slate-500">The base unit price includes applicable taxes.</p>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={draft.enabled}
              onChange={(event) => setDraft({ ...draft, enabled: event.target.checked })}
              className="h-4 w-4 accent-blue-700"
            />
            Product enabled
          </label>
        </div>
        <label className="block max-w-xs text-xs font-semibold text-slate-600">
          Base price (₹)
          <input
            type="number"
            min="0"
            step="1"
            value={draft.basePrice}
            onChange={(event) => setDraft({ ...draft, basePrice: Number(event.target.value) })}
            className={`${fieldClass} mt-1`}
          />
        </label>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="font-bold text-slate-900">Poster size adjustments</h3>
          <p className="mt-1 text-xs text-slate-500">Adjustments are added to the base unit price.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {draft.sizes.map((size) => (
            <label key={size.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="block text-xs font-bold text-slate-800">
                {size.name} · {size.dimensions}
              </span>
              <span className="mt-2 block text-[11px] font-semibold text-slate-500">
                Price adjustment (₹)
              </span>
              <input
                type="number"
                step="1"
                value={size.priceAdjustment}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    sizes: draft.sizes.map((item) =>
                      item.id === size.id
                        ? { ...item, priceAdjustment: Number(event.target.value) }
                        : item
                    ),
                  })
                }
                className={`${fieldClass} mt-1`}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="font-bold text-slate-900">Paper stock &amp; pricing</h3>
          <p className="mt-1 text-xs text-slate-500">
            Toggle selectable finishes and set per-unit price adjustments.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {draft.paperOptions.map((paper) => (
            <div key={paper.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={paper.available}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      paperOptions: draft.paperOptions.map((item) =>
                        item.id === paper.id ? { ...item, available: event.target.checked } : item
                      ),
                    })
                  }
                  className="h-4 w-4 accent-blue-700"
                />
                {paper.name}
                {paper.isNew && (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[9px] font-black uppercase text-white">
                    New
                  </span>
                )}
              </label>
              <label className="mt-3 block text-[11px] font-semibold text-slate-500">
                Price adjustment (₹ per unit)
                <input
                  type="number"
                  step="1"
                  value={paper.priceAdjustment}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      paperOptions: draft.paperOptions.map((item) =>
                        item.id === paper.id
                          ? { ...item, priceAdjustment: Number(event.target.value) }
                          : item
                      ),
                    })
                  }
                  className={`${fieldClass} mt-1`}
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">Optional bulk pricing</h3>
            <p className="mt-1 text-xs text-slate-500">
              No bulk rates are active until you configure them. Each rate replaces the base per-unit price at its quantity threshold, before size and paper adjustments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              let minQuantity = 2;
              while (draft.quantityTiers.some((tier) => tier.minQuantity === minQuantity)) {
                minQuantity++;
              }
              setDraft({
                ...draft,
                quantityTiers: [
                  ...draft.quantityTiers,
                  { minQuantity, pricePerUnit: draft.basePrice },
                ],
              })
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 px-3 py-2 text-xs font-bold text-blue-800 hover:bg-blue-50"
          >
            <Plus className="h-4 w-4" />
            Add tier
          </button>
        </div>
        {draft.quantityTiers.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            No quantity discounts or bulk pricing have been configured.
          </p>
        ) : (
          <div className="space-y-2">
            {draft.quantityTiers.map((tier, index) => (
              <div key={`${index}-${tier.minQuantity}`} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <label className="text-xs font-semibold text-slate-600">
                  Minimum quantity
                  <input
                    type="number"
                    min="2"
                    step="1"
                    value={tier.minQuantity}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        quantityTiers: draft.quantityTiers.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, minQuantity: Number(event.target.value) }
                            : item
                        ),
                      })
                    }
                    className={`${fieldClass} mt-1`}
                  />
                </label>
                <label className="text-xs font-semibold text-slate-600">
                  Price per unit (₹)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={tier.pricePerUnit}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        quantityTiers: draft.quantityTiers.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, pricePerUnit: Number(event.target.value) }
                            : item
                        ),
                      })
                    }
                    className={`${fieldClass} mt-1`}
                  />
                </label>
                <button
                  type="button"
                  aria-label={`Remove tier starting at quantity ${tier.minQuantity}`}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      quantityTiers: draft.quantityTiers.filter((_, itemIndex) => itemIndex !== index),
                    })
                  }
                  className="mb-1 rounded-lg p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="font-bold text-slate-900">Delivery &amp; PIN code settings</h3>
          <p className="mt-1 text-xs text-slate-500">
            Dates are estimated from the customer&apos;s current date using these configurable day offsets.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold text-slate-600">
            Fastest delivery charge (₹)
            <input
              type="number"
              min="0"
              value={draft.delivery.fastestCharge}
              onChange={(event) => updateDelivery('fastestCharge', Number(event.target.value))}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Fastest estimate (days)
            <input
              type="number"
              min="0"
              value={draft.delivery.fastestDeliveryDays}
              onChange={(event) => updateDelivery('fastestDeliveryDays', Number(event.target.value))}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Standard delivery charge (₹)
            <input
              type="number"
              min="0"
              value={draft.delivery.standardCharge}
              onChange={(event) => updateDelivery('standardCharge', Number(event.target.value))}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Standard estimate (days)
            <input
              type="number"
              min="0"
              value={draft.delivery.standardDeliveryDays}
              onChange={(event) => updateDelivery('standardDeliveryDays', Number(event.target.value))}
              className={`${fieldClass} mt-1`}
            />
          </label>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={draft.delivery.sameDayEnabled}
              onChange={(event) => updateDelivery('sameDayEnabled', event.target.checked)}
              className="h-4 w-4 accent-blue-700"
            />
            Enable same-day delivery for configured PIN codes
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={draft.delivery.codEnabled}
              onChange={(event) => updateDelivery('codEnabled', event.target.checked)}
              className="h-4 w-4 accent-blue-700"
            />
            Enable COD for Standard Delivery only
          </label>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">
            Same-day order cutoff
            <span className="mt-1 grid grid-cols-2 gap-2">
              <input
                aria-label="Cutoff hour"
                type="number"
                min="0"
                max="23"
                value={draft.delivery.cutoffHour}
                onChange={(event) => updateDelivery('cutoffHour', Number(event.target.value))}
                className={fieldClass}
              />
              <input
                aria-label="Cutoff minute"
                type="number"
                min="0"
                max="59"
                value={draft.delivery.cutoffMinute}
                onChange={(event) => updateDelivery('cutoffMinute', Number(event.target.value))}
                className={fieldClass}
              />
            </span>
            <span className="mt-1 block text-[10px] text-slate-400">24-hour time</span>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            PIN codes eligible for Fastest Delivery
            <textarea
              value={fastestPinInput}
              onChange={(event) => setFastestPinInput(event.target.value)}
              rows={3}
              placeholder="110001, 400001"
              className={`${fieldClass} mt-1 resize-y`}
            />
          </label>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {draft.delivery.sameDayCities.map((city) => (
            <label key={city.name} className="text-xs font-semibold text-slate-600">
              {city.name} same-day PIN codes
              <textarea
                value={cityPinInputs[city.name] || ''}
                onChange={(event) =>
                  setCityPinInputs({ ...cityPinInputs, [city.name]: event.target.value })
                }
                rows={2}
                placeholder="Add verified 6-digit PIN codes"
                className={`${fieldClass} mt-1 resize-y`}
              />
            </label>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800"
        >
          <Save className="h-4 w-4" />
          Save poster settings
        </button>
      </div>
    </div>
  );
}
