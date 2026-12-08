import { useEffect, useState } from 'react';
import { Eye, Save } from 'lucide-react';
import { MarketingBannerConfig } from '../types';

interface AdminMarketingBannerManagerProps {
  config: MarketingBannerConfig;
  onUpdateConfig: (config: MarketingBannerConfig) => void;
  onPreviewLive?: () => void;
}

type ConfigurableListField =
  | 'bannerTypes'
  | 'sizeOptions'
  | 'printingOptions'
  | 'quantityOptions'
  | 'featureHighlights';

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

const toListText = (values: string[]) => values.join('\n');
const parseList = (value: string) =>
  [...new Set(value.split('\n').map((item) => item.trim()).filter(Boolean))];

export default function AdminMarketingBannerManager({
  config,
  onUpdateConfig,
  onPreviewLive,
}: AdminMarketingBannerManagerProps) {
  const [draft, setDraft] = useState(config);
  const [listDraft, setListDraft] = useState<Record<ConfigurableListField, string>>({
    bannerTypes: toListText(config.bannerTypes),
    sizeOptions: toListText(config.sizeOptions),
    printingOptions: toListText(config.printingOptions),
    quantityOptions: toListText(config.quantityOptions),
    featureHighlights: toListText(config.featureHighlights),
  });
  const [feedback, setFeedback] = useState('');
  const [feedbackIsError, setFeedbackIsError] = useState(false);

  useEffect(() => {
    setDraft(config);
    setListDraft({
      bannerTypes: toListText(config.bannerTypes),
      sizeOptions: toListText(config.sizeOptions),
      printingOptions: toListText(config.printingOptions),
      quantityOptions: toListText(config.quantityOptions),
      featureHighlights: toListText(config.featureHighlights),
    });
  }, [config]);

  const updateList = (key: ConfigurableListField, value: string) => {
    setListDraft((current) => ({ ...current, [key]: value }));
  };

  const handleSave = () => {
    if (!draft.name.trim() || !draft.tagline.trim() || !draft.description.trim()) {
      setFeedback('Product name, tagline and description are required.');
      setFeedbackIsError(true);
      return;
    }

    const updatedConfig: MarketingBannerConfig = {
      ...draft,
      name: draft.name.trim(),
      tagline: draft.tagline.trim(),
      description: draft.description.trim(),
      bannerTypes: parseList(listDraft.bannerTypes),
      sizeOptions: parseList(listDraft.sizeOptions),
      printingOptions: parseList(listDraft.printingOptions),
      quantityOptions: parseList(listDraft.quantityOptions),
      featureHighlights: parseList(listDraft.featureHighlights),
    };

    const emptyList = (
      [
        ['bannerTypes', 'banner types'],
        ['sizeOptions', 'size options'],
        ['printingOptions', 'printing options'],
        ['quantityOptions', 'quantity options'],
        ['featureHighlights', 'feature highlights'],
      ] as const
    ).find(([key]) => updatedConfig[key].length === 0);

    if (emptyList) {
      setFeedback(`Add at least one ${emptyList[1]}.`);
      setFeedbackIsError(true);
      return;
    }

    onUpdateConfig(updatedConfig);
    setFeedback('Banner product settings updated.');
    setFeedbackIsError(false);
  };

  const listFields: { key: ConfigurableListField; label: string; description: string }[] = [
    {
      key: 'bannerTypes',
      label: 'Banner types',
      description: 'One option per line. Includes Flex, Vinyl, Promotional, Indoor, Outdoor and Custom Advertising banners.',
    },
    {
      key: 'sizeOptions',
      label: 'Size options',
      description: 'One option per line. Include Custom Width, Custom Height and Custom Dimensions.',
    },
    {
      key: 'printingOptions',
      label: 'Printing options',
      description: 'One option per line. For example, single-side, double-side, full-colour and custom printing.',
    },
    {
      key: 'quantityOptions',
      label: 'Quantity options',
      description: 'One option per line. Include fixed quantities, 100+ and a custom quantity option.',
    },
    {
      key: 'featureHighlights',
      label: 'Feature highlights',
      description: 'Only list features supported by the banner service.',
    },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-950">Custom Marketing Banners</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Manage banner copy, selectable specifications and supported product features. Banner pricing remains quote-based.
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

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h3 className="font-bold text-slate-900">Product content</h3>
          <p className="mt-1 text-xs text-slate-500">The product image is fixed to the supplied banner artwork.</p>
        </div>
        <label className="block text-xs font-semibold text-slate-600">
          Product name
          <input
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            className={`${fieldClass} mt-1`}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          Tagline
          <input
            value={draft.tagline}
            onChange={(event) => setDraft({ ...draft, tagline: event.target.value })}
            className={`${fieldClass} mt-1`}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-600">
          Description
          <textarea
            rows={4}
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
            className={`${fieldClass} mt-1 resize-y`}
          />
        </label>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {listFields.map((field) => (
          <label key={field.key} className="block rounded-2xl border border-slate-200 bg-white p-5">
            <span className="block text-sm font-bold text-slate-900">{field.label}</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">{field.description}</span>
            <textarea
              rows={Math.min(8, Math.max(4, listDraft[field.key].split('\n').length))}
              value={listDraft[field.key]}
              onChange={(event) => updateList(field.key, event.target.value)}
              className={`${fieldClass} mt-3 resize-y`}
            />
          </label>
        ))}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800"
        >
          <Save className="h-4 w-4" />
          Save banner settings
        </button>
      </div>
    </div>
  );
}
