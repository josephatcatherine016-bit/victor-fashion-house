import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  Upload,
  X,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { COLLECTION_CATEGORIES, buildWhatsAppLink } from '../lib/defaults';
import { usePageMeta } from '../lib/usePageMeta';

interface SubmittedOrder {
  order_reference: string;
  customer_name: string;
  outfit_category: string;
}

export function OrderPage() {
  const { settings, configStatus } = useSiteData();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || COLLECTION_CATEGORIES[0];

  usePageMeta(
    'Place an Order',
    'Submit your bespoke outfit request to Victor Fashion Empire — custom Nigerian native wears and men’s clothing tailored to your measurements.'
  );

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [outfitCategory, setOutfitCategory] = useState(initialCategory);
  const [description, setDescription] = useState('');
  const [fabric, setFabric] = useState('');
  const [measurements, setMeasurements] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrder | null>(null);
  const [showPrivacyInfo, setShowPrivacyInfo] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0] || null;
    if (!file) {
      setReferenceFile(null);
      setPreviewUrl(null);
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Reference image size must not exceed 5MB.');
      return;
    }

    setReferenceFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearFile = () => {
    setReferenceFile(null);
    setPreviewUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!outfitCategory) {
      setError('Please select your preferred outfit category.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please describe your desired outfit.');
      return;
    }
    if (!agreedPrivacy) {
      setError('Please agree to the privacy policy before submitting your request.');
      return;
    }

    if (!configStatus.serverAdminReady) {
      setError(
        'Online order saving requires Supabase configuration. You can still send your order details directly via WhatsApp below.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('customer_name', customerName.trim());
      formData.append('phone', phone.trim());
      if (email.trim()) formData.append('email', email.trim());
      formData.append('outfit_category', outfitCategory);
      formData.append('description', description.trim());
      if (fabric.trim()) formData.append('fabric', fabric.trim());
      if (measurements.trim()) formData.append('measurements', measurements.trim());
      if (completionDate) formData.append('completion_date', completionDate);
      formData.append('agreed_privacy', 'true');
      if (referenceFile) {
        formData.append('referenceImage', referenceFile);
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        body: formData,
      });

      const payload = await res.json();
      if (!res.ok) {
        setError(payload.error || 'Could not submit your order. Please try again.');
        return;
      }

      setSubmittedOrder(payload.order as SubmittedOrder);
    } catch {
      setError('Network error while submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const directWhatsAppText = `Hello Victor Fashion Empire, my name is ${
    customerName.trim() || 'a customer'
  }. I would like to request a custom ${outfitCategory} outfit.${
    description.trim() ? ` Details: ${description.trim()}` : ''
  }${fabric.trim() ? ` | Fabric: ${fabric.trim()}` : ''}${
    completionDate ? ` | Preferred Date: ${completionDate}` : ''
  }`;

  return (
    <div className="bg-[#f9f6f2] text-[#0e0e0e]">
      {/* Header */}
      <section className="bg-[#f9f6f2] py-16 sm:py-20 border-b border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
            Bespoke Commission
          </span>
          <h1 className="font-[family-name:var(--font-poppins)] text-4xl sm:text-[54px] font-bold uppercase tracking-[0.09em] sm:tracking-[0.13em] leading-[1.15] text-[#0e0e0e]">
            Place an Order
          </h1>
          <div className="w-16 h-px bg-[#892500]" />
          <p className="text-[15px] text-[#0e0e0e]/80 max-w-2xl leading-[1.7]">
            No account required. Share your preferred style, fabric notes, and measurements—we
            confirm pricing and tailoring schedule directly with you.
          </p>
        </div>
      </section>

      <section className="bg-[#f9f6f2] py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {submittedOrder ? (
            <div className="bg-[#ffffff] border border-[#868686] rounded-none p-8 sm:p-[42px] space-y-6">
              <div className="w-12 h-12 rounded-none bg-[#0e0e0e] text-[#ffffff] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#ea9195]" />
              </div>

              <div className="space-y-2">
                <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.15em] text-[#892500]">
                  Order Request Received
                </span>
                <h2 className="font-[family-name:var(--font-poppins)] text-2xl sm:text-3xl font-bold uppercase tracking-[0.06em] text-[#0e0e0e]">
                  Thank You, {submittedOrder.customer_name}
                </h2>
                <p className="text-[15px] text-[#0e0e0e]/75 leading-[1.7]">
                  Your bespoke outfit request has been recorded. Please keep your unique order
                  reference below for all communication.
                </p>
              </div>

              <div className="bg-[#eee5d9] border border-[#868686] rounded-none p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.15em] text-[#868686] font-semibold">
                    Order Reference
                  </p>
                  <p className="font-mono text-lg font-semibold text-[#892500] tabular-nums mt-0.5">
                    {submittedOrder.order_reference}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.15em] text-[#868686] font-semibold">
                    Outfit Category
                  </p>
                  <p className="text-[15px] font-semibold text-[#0e0e0e] mt-0.5">
                    {submittedOrder.outfit_category}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-[15px] pt-2">
                <a
                  href={buildWhatsAppLink(
                    `Hello Victor Fashion Empire, my name is ${submittedOrder.customer_name}. I just submitted an order request.\nOrder Reference: ${submittedOrder.order_reference}\nOutfit Category: ${submittedOrder.outfit_category}`,
                    settings.business_whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Continue on WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setSubmittedOrder(null);
                    setDescription('');
                    setFabric('');
                    setMeasurements('');
                    setCompletionDate('');
                    clearFile();
                  }}
                  className="px-6 py-4 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e] transition-colors"
                >
                  Submit Another Order
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#ffffff] border border-[#868686] rounded-none p-6 sm:p-[42px] space-y-8">
              {!configStatus.serverAdminReady && (
                <div className="p-4 bg-[#eee5d9] border border-[#868686] rounded-none flex items-start gap-3 text-[14px] text-[#0e0e0e]">
                  <AlertCircle className="w-5 h-5 text-[#892500] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-[#0e0e0e]">
                      Supabase Backend Pending Configuration
                    </p>
                    <p className="text-[13px] text-[#0e0e0e]/75 leading-[1.6]">
                      Database persistence will activate once Supabase environment variables are
                      configured. In the meantime, you can fill out your specifications below and
                      send them directly to us on WhatsApp.
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-4 bg-[#eee5d9] border border-[#892500] text-[#892500] text-[14px] rounded-none flex items-start gap-2.5"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="order-name"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Chinedu Okafor"
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-phone"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                    >
                      Phone Number (WhatsApp preferred) *
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 ..."
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="order-email"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-category"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                    >
                      Preferred Outfit Category *
                    </label>
                    <select
                      id="order-category"
                      required
                      value={outfitCategory}
                      onChange={(e) => setOutfitCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    >
                      {COLLECTION_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-description"
                    className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                  >
                    Description of Desired Outfit *
                  </label>
                  <textarea
                    id="order-description"
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the style, collar preference, embroidery, colour palette, and occasion..."
                    className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="order-fabric"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                    >
                      Preferred Fabric (Optional)
                    </label>
                    <input
                      id="order-fabric"
                      type="text"
                      value={fabric}
                      onChange={(e) => setFabric(e.target.value)}
                      placeholder="e.g. Cashmere, Wool, Cotton, Velvet, Lace"
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-date"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                    >
                      Preferred Date of Completion
                    </label>
                    <input
                      id="order-date"
                      type="date"
                      value={completionDate}
                      onChange={(e) => setCompletionDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-measurements"
                    className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2"
                  >
                    Measurements (Optional)
                  </label>
                  <textarea
                    id="order-measurements"
                    rows={3}
                    value={measurements}
                    onChange={(e) => setMeasurements(e.target.value)}
                    placeholder="Optional: Chest, Shoulder, Sleeve, Top Length, Waist, Trouser Length (or leave blank to be measured at our atelier)"
                    className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                  />
                </div>

                <div>
                  <label className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-2">
                    Upload Reference Design (Optional — JPG, PNG, WEBP up to 5MB)
                  </label>
                  {previewUrl ? (
                    <div className="relative inline-block border border-[#868686] rounded-none overflow-hidden bg-[#eee5d9]">
                      <img
                        src={previewUrl}
                        alt="Reference design preview"
                        className="h-40 w-auto object-cover"
                      />
                      <button
                        type="button"
                        onClick={clearFile}
                        className="absolute top-2 right-2 w-8 h-8 bg-[#0e0e0e] text-[#ffffff] rounded-none flex items-center justify-center hover:bg-[#892500]"
                        aria-label="Remove uploaded reference image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="order-reference-file"
                      className="flex flex-col items-center justify-center border border-dashed border-[#868686] rounded-none p-6 cursor-pointer bg-[#f9f6f2] hover:border-[#892500] transition-colors"
                    >
                      <Upload className="w-6 h-6 text-[#892500] mb-2" />
                      <span className="text-[13px] font-semibold text-[#0e0e0e]">
                        Click to choose a style reference image
                      </span>
                      <span className="text-[12px] text-[#868686] mt-0.5">
                        Max file size 5MB
                      </span>
                      <input
                        id="order-reference-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>

                {/* Privacy Policy Agreement */}
                <div className="space-y-2 pt-1">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedPrivacy}
                      onChange={(e) => setAgreedPrivacy(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#892500]"
                      required
                    />
                    <span className="text-[13px] text-[#0e0e0e]/80 leading-relaxed">
                      I agree to the{' '}
                      <button
                        type="button"
                        onClick={() => setShowPrivacyInfo((prev) => !prev)}
                        className="underline font-semibold text-[#892500]"
                      >
                        privacy policy
                      </button>{' '}
                      and consent to Victor Fashion Empire using my contact details and outfit
                      preferences solely to respond to my tailoring request.
                    </span>
                  </label>
                  {showPrivacyInfo && (
                    <p className="text-[13px] text-[#0e0e0e]/75 bg-[#eee5d9] p-4 rounded-none border border-[#868686]">
                      Your order details, measurements, and uploaded reference images are used
                      strictly by Victor Fashion Empire to discuss pricing, confirm fabric
                      availability, and tailor your outfit. We do not sell or share your personal
                      information with third parties.
                    </p>
                  )}
                </div>

                <div className="pt-3 flex flex-wrap items-center gap-[15px]">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center px-8 py-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? 'Submitting Order...' : 'Submit Outfit Request'}
                  </button>

                  <a
                    href={buildWhatsAppLink(directWhatsAppText, settings.business_whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#892500]" />
                    Send on WhatsApp
                  </a>

                  <Link
                    to="/collections"
                    className="font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] text-[#868686] hover:text-[#0e0e0e]"
                  >
                    Browse Collections
                  </Link>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
