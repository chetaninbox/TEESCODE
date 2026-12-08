import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  FileImage,
  FileText,
  Maximize2,
  MessageCircle,
  PackageCheck,
  X,
} from 'lucide-react';
import { Inquiry, MarketingBannerConfig } from '../types';

interface MarketingBannerPageProps {
  config: MarketingBannerConfig;
  onBack: () => void;
  onSubmitInquiry: (inquiry: Inquiry) => void;
  onOpenPosters: () => void;
  onOpenStandees: () => void;
}

interface ArtworkFile {
  name: string;
  type: string;
  size: string;
  dataUrl: string;
}

const WHATSAPP_NUMBER = '919123456789';
const formatFileSize = (size: number) =>
  size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} KB`
    : `${(size / (1024 * 1024)).toFixed(1)} MB`;

export default function MarketingBannerPage({
  config,
  onBack,
  onSubmitInquiry,
  onOpenPosters,
  onOpenStandees,
}: MarketingBannerPageProps) {
  const [bannerType, setBannerType] = useState(config.bannerTypes[0] || '');
  const [sizeOption, setSizeOption] = useState(config.sizeOptions[0] || '');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [dimensionUnit, setDimensionUnit] = useState('cm');
  const [printingOptions, setPrintingOptions] = useState<string[]>([]);
  const [quantityOption, setQuantityOption] = useState(config.quantityOptions[0] || '');
  const [customQuantity, setCustomQuantity] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [requirements, setRequirements] = useState('');
  const [artwork, setArtwork] = useState<ArtworkFile | null>(null);
  const [uploadingArtwork, setUploadingArtwork] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [zoomOpen, setZoomOpen] = useState(false);

  const isCustomQuantityOption = /custom|other/i.test(quantityOption);
  const normalizedSizeOption = sizeOption.toLowerCase();
  const quantityValue = isCustomQuantityOption
    ? Number(customQuantity)
    : Number.parseInt(quantityOption, 10) || 0;
  const widthRequired =
    normalizedSizeOption.includes('width') || normalizedSizeOption.includes('dimension');
  const heightRequired =
    normalizedSizeOption.includes('height') || normalizedSizeOption.includes('dimension');
  const sizeDescription = [
    sizeOption,
    width ? `Width: ${width} ${dimensionUnit}` : '',
    height ? `Height: ${height} ${dimensionUnit}` : '',
  ].filter(Boolean).join(' · ');
  const quantityDescription = isCustomQuantityOption
    ? `${customQuantity || 'Custom'} Pieces`
    : quantityOption;

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent([
    `Hello, I would like a custom quotation for ${config.name}.`,
    `Banner type: ${bannerType || 'Not selected'}`,
    `Size: ${sizeDescription || 'Not selected'}`,
    `Printing: ${printingOptions.join(', ') || 'No preference specified'}`,
    `Quantity: ${quantityDescription || 'Not selected'}`,
    `Delivery PIN code: ${pinCode || 'Not provided'}`,
    `Additional requirements: ${requirements.trim() || 'None'}`,
  ].join('\n'))}`;

  const handleArtworkChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setUploadError('');
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png'];
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(extension)) {
      setUploadError('Choose a PDF, JPG or PNG design file.');
      event.target.value = '';
      return;
    }

    setUploadingArtwork(true);
    const reader = new FileReader();
    reader.onerror = () => {
      setUploadingArtwork(false);
      setUploadError('The selected file could not be read. Please try uploading it again.');
    };
    reader.onload = () => {
      setUploadingArtwork(false);
      if (typeof reader.result !== 'string') {
        setUploadError('The selected file could not be read. Please try uploading it again.');
        return;
      }
      setArtwork({
        name: file.name,
        type: file.type || (
          extension === '.pdf'
            ? 'application/pdf'
            : extension === '.png'
              ? 'image/png'
              : 'image/jpeg'
        ),
        size: formatFileSize(file.size),
        dataUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
  };

  const togglePrintingOption = (option: string) => {
    setPrintingOptions((selected) =>
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option]
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setFormMessage('');

    if (!Number.isInteger(quantityValue) || quantityValue < 1) {
      setFormError('Enter a whole-number quantity greater than zero.');
      return;
    }
    if (!/^\d{6}$/.test(pinCode)) {
      setFormError('Enter a valid 6-digit delivery PIN code.');
      return;
    }

    const notes = [
      `Banner type: ${bannerType}`,
      `Size: ${sizeDescription}`,
      `Printing options: ${printingOptions.join(', ') || 'Not specified'}`,
      `Requested quantity: ${quantityDescription}`,
      `Delivery PIN code: ${pinCode}`,
      `Additional requirements: ${requirements.trim() || 'None'}`,
    ].join('\n');

    const inquiry: Inquiry = {
      id: `INQ-${Math.floor(100000 + Math.random() * 900000)}`,
      companyName: 'Direct website enquiry',
      contactName: customerName.trim(),
      email: email.trim(),
      phone: mobileNumber.trim(),
      productName: config.name,
      quantity: quantityValue,
      deadline: 'To be confirmed',
      deliveryPinCode: pinCode,
      status: 'pending',
      createdAt: new Date().toLocaleString('en-GB'),
      notes,
      uploadedFileName: artwork?.name,
      uploadedFileType: artwork?.type,
      uploadedFileSize: artwork?.size,
      uploadedFileDataUrl: artwork?.dataUrl,
    };

    onSubmitInquiry(inquiry);
    setFormMessage('Your banner enquiry has been submitted. We will contact you with a custom quotation.');
  };

  const scrollToEnquiry = () => {
    document.getElementById('banner-enquiry-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <section className="min-h-screen bg-slate-50 pb-24 pt-6 text-left sm:pb-10">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </button>

        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-7">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom banner product image"
              className="group relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8"
            >
              <img
                src={config.images[0]}
                alt="Custom Advertising & Marketing Banners"
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-sm">
                <Maximize2 className="h-3.5 w-3.5" />
                View larger
              </span>
            </button>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                'Custom banner formats',
                'Professional printing',
                'Indoor and outdoor use',
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 text-xs font-semibold text-slate-700"
                >
                  <PackageCheck className="h-4 w-4 shrink-0 text-blue-600" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                Signage, Marketing / Banners
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                {config.name}
              </h1>
              <p className="text-base font-semibold text-slate-600">{config.tagline}</p>
              <p className="text-sm leading-6 text-slate-600">{config.description}</p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
              <span className="block text-xs font-semibold text-slate-600">Pricing</span>
              <strong className="mt-1 block text-2xl font-black text-slate-950">
                Price: Contact for Details
              </strong>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Share your requirements and we&apos;ll prepare a custom quotation.
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Available specifications</h2>
              <div className="space-y-2 text-xs leading-5 text-slate-600">
                <p><strong className="text-slate-800">Banner types:</strong> {config.bannerTypes.join(', ')}</p>
                <p><strong className="text-slate-800">Sizes:</strong> {config.sizeOptions.join(', ')}</p>
                <p><strong className="text-slate-800">Printing:</strong> {config.printingOptions.join(', ')}</p>
                <p><strong className="text-slate-800">Quantities:</strong> {config.quantityOptions.join(', ')}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToEnquiry}
              className="w-full rounded-xl bg-blue-700 px-5 py-4 text-sm font-black tracking-wide text-white shadow-sm transition-colors hover:bg-blue-800"
            >
              GET A CUSTOM QUOTE
            </button>
          </div>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-xl font-black text-slate-950">Banner features</h2>
            <p className="mt-1 text-sm text-slate-500">Options for business, promotional and event branding.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {config.featureHighlights.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-semibold text-slate-700"
              >
                <CheckCircle className="h-4 w-4 shrink-0 text-blue-600" />
                {feature}
              </div>
            ))}
          </div>
        </section>

        <section
          id="banner-enquiry-form"
          className="scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
              Contact for details
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-950">Request a banner quotation</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Tell us what you need. Pricing is shared after your specifications are reviewed.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <fieldset className="space-y-4">
              <legend className="mb-3 text-sm font-bold text-slate-900">Banner specifications</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  Required banner type
                  <select
                    required
                    value={bannerType}
                    onChange={(event) => setBannerType(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {config.bannerTypes.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>

                <label className="text-xs font-semibold text-slate-700">
                  Required size
                  <select
                    required
                    value={sizeOption}
                    onChange={(event) => setSizeOption(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {config.sizeOptions.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>

                {(widthRequired || heightRequired) && (
                  <div className="sm:col-span-2">
                    <span className="text-xs font-semibold text-slate-700">Custom dimensions</span>
                    <div className="mt-1 grid grid-cols-[1fr_1fr_auto] gap-2">
                      <input
                        type="number"
                        min="0.1"
                        step="any"
                        required={widthRequired}
                        value={width}
                        onChange={(event) => setWidth(event.target.value)}
                        placeholder="Width"
                        aria-label="Custom width"
                        className="min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                      <input
                        type="number"
                        min="0.1"
                        step="any"
                        required={heightRequired}
                        value={height}
                        onChange={(event) => setHeight(event.target.value)}
                        placeholder="Height"
                        aria-label="Custom height"
                        className="min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                      <select
                        value={dimensionUnit}
                        onChange={(event) => setDimensionUnit(event.target.value)}
                        aria-label="Dimension unit"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="cm">cm</option>
                        <option value="inches">inches</option>
                        <option value="feet">feet</option>
                      </select>
                    </div>
                  </div>
                )}

                <fieldset className="sm:col-span-2">
                  <legend className="mb-2 text-xs font-semibold text-slate-700">Printing options</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {config.printingOptions.map((option) => (
                      <label key={option} className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={printingOptions.includes(option)}
                          onChange={() => togglePrintingOption(option)}
                          className="h-4 w-4 accent-blue-700"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className="text-xs font-semibold text-slate-700">
                  Quantity
                  <select
                    required
                    value={quantityOption}
                    onChange={(event) => {
                      setQuantityOption(event.target.value);
                      setCustomQuantity('');
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {config.quantityOptions.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>

                {isCustomQuantityOption && (
                  <label className="text-xs font-semibold text-slate-700">
                    Enter custom quantity
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={customQuantity}
                      onChange={(event) => setCustomQuantity(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                )}
              </div>
            </fieldset>

            <fieldset className="space-y-4 border-t border-slate-100 pt-5">
              <legend className="mb-2 text-sm font-bold text-slate-900">Your contact details</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  Customer name
                  <input
                    required
                    autoComplete="name"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Mobile number
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    value={mobileNumber}
                    onChange={(event) => setMobileNumber(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Email address
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Delivery PIN code
                  <input
                    required
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={pinCode}
                    onChange={(event) => setPinCode(event.target.value.replace(/\D/g, ''))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                  Additional requirements
                  <textarea
                    rows={4}
                    value={requirements}
                    onChange={(event) => setRequirements(event.target.value)}
                    placeholder="Tell us about placement, use, finishing or other printing requirements."
                    className="mt-1 w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
              </div>
            </fieldset>

            <div className="space-y-2 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
              <label
                htmlFor="banner-artwork"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-bold text-blue-800 hover:bg-blue-50"
              >
                <FileImage className="h-4 w-4" />
                {artwork ? 'Replace design file' : 'Upload design (optional)'}
                <input
                  id="banner-artwork"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={handleArtworkChange}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-slate-500">Print-ready PDF, JPG or PNG files are accepted.</p>
              {uploadError && <p className="text-xs font-semibold text-red-600" role="alert">{uploadError}</p>}
              {artwork && (
                <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs text-slate-700">
                  <FileText className="h-4 w-4 shrink-0 text-blue-700" />
                  <span className="min-w-0 flex-1 truncate font-semibold">
                    {artwork.name} · {artwork.size}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove uploaded design"
                    onClick={() => setArtwork(null)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {formError && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{formError}</p>}
            {formMessage && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">{formMessage}</p>}

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="submit"
                disabled={uploadingArtwork}
                className="rounded-xl bg-blue-700 px-5 py-4 text-sm font-black text-white transition-colors hover:bg-blue-800"
              >
                {uploadingArtwork ? 'Reading Design…' : 'Submit Enquiry'}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-black text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            </div>
          </form>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-slate-950">Related signage products</h2>
            <p className="mt-1 text-sm text-slate-500">Explore other custom-printed marketing products.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={onOpenPosters}
              className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <span className="block text-base font-bold text-slate-900">Custom Marketing Posters</span>
              <span className="mt-1 block text-sm text-slate-500">Select a size and paper finish, then order online.</span>
            </button>
            <button
              type="button"
              onClick={onOpenStandees}
              className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <span className="block text-base font-bold text-slate-900">Signage, Marketing &amp; Standees</span>
              <span className="mt-1 block text-sm text-slate-500">View event and brand display products.</span>
            </button>
          </div>
        </section>
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        className="fixed inset-x-4 bottom-4 z-30 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-sm font-black text-white shadow-lg sm:hidden"
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp Enquiry
      </a>

      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setZoomOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close enlarged image"
            className="absolute right-4 top-4 rounded-full bg-white p-2 text-slate-800 shadow-lg"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={config.images[0]}
            alt="Enlarged custom advertising and marketing banner"
            className="max-h-[90vh] max-w-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
      )}
    </section>
  );
}
