import React, { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Send, CheckCircle2, ExternalLink } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { usePageMeta } from '../lib/usePageMeta';
import { buildWhatsAppLink, formatPhoneHref } from '../lib/defaults';

export function ContactPage() {
  const { settings, configStatus } = useSiteData();

  usePageMeta(
    'Contact Us',
    'Contact Victor Fashion Empire at No. 15 Chizzy Plaza, Tempsite, Along UNIZIK Junction, or reach us on WhatsApp and phone at +234 916 138 7064.'
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const mapQuery = encodeURIComponent(settings.business_address);
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const mapDirectUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please enter your message or outfit enquiry.');
      return;
    }

    if (!configStatus.serverAdminReady) {
      const whatsappMsg = `Hello Victor Fashion Empire, my name is ${name.trim()} (${phone.trim()}). Enquiry: ${message.trim()}`;
      window.open(
        buildWhatsAppLink(whatsappMsg, settings.business_whatsapp),
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('customer_name', name.trim());
      formData.append('phone', phone.trim());
      if (email.trim()) formData.append('email', email.trim());
      formData.append('outfit_category', 'General Enquiry');
      formData.append('description', message.trim());
      formData.append('agreed_privacy', 'true');

      const res = await fetch('/api/orders', {
        method: 'POST',
        body: formData,
      });

      const payload = await res.json();
      if (!res.ok) {
        setError(payload.error || 'Unable to submit enquiry right now.');
        return;
      }

      setSubmittedRef(payload.order?.order_reference || 'Received');
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Network error while sending enquiry. Please try again or reach us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f9f6f2] text-[#0e0e0e]">
      {/* Header */}
      <section className="bg-[#f9f6f2] py-16 sm:py-24 border-b border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
            Visit or Reach Our Atelier
          </span>
          <h1 className="font-[family-name:var(--font-poppins)] text-4xl sm:text-[62px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.154em] leading-[1.15] text-[#0e0e0e]">
            CONTACT
          </h1>
          <div className="w-16 h-px bg-[#892500]" />
          <p className="text-[15px] text-[#0e0e0e]/80 max-w-2xl leading-[1.7]">
            Reach Victor Fashion Empire for bespoke tailoring enquiries, fabric guidance, and
            fittings.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="bg-[#f9f6f2] py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Official Business Contact Details */}
          <div className="lg:col-span-5">
            <div className="bg-[#ffffff] border border-[#868686] rounded-none p-6 sm:p-[42px] space-y-6">
              <div>
                <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.15em] text-[#892500]">
                  Official Contact Details
                </span>
                <h2 className="font-[family-name:var(--font-poppins)] text-[20px] font-bold uppercase tracking-[0.06em] text-[#0e0e0e] mt-3">
                  Victor Fashion Empire
                </h2>
              </div>

              <div className="space-y-5 text-[14px]">
                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#892500] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.15em] text-[#868686] font-semibold">
                      Phone
                    </p>
                    <a
                      href={formatPhoneHref(settings.business_phone)}
                      className="font-semibold text-[#0e0e0e] hover:text-[#892500] tabular-nums"
                    >
                      {settings.business_phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MessageCircle className="w-5 h-5 text-[#892500] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.15em] text-[#868686] font-semibold">
                      WhatsApp
                    </p>
                    <a
                      href={buildWhatsAppLink(
                        'Hello Victor Fashion Empire, I would like to make an enquiry.',
                        settings.business_whatsapp
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0e0e0e] hover:text-[#892500] tabular-nums"
                    >
                      {settings.business_whatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#892500] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.15em] text-[#868686] font-semibold">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.business_email}`}
                      className="font-semibold text-[#0e0e0e] hover:text-[#892500] break-all"
                    >
                      {settings.business_email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#892500] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.15em] text-[#868686] font-semibold">
                      Shop Address
                    </p>
                    <p className="font-medium text-[#0e0e0e] leading-relaxed">
                      {settings.business_address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-[#d7d7d7] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={formatPhoneHref(settings.business_phone)}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call Us
                </a>
                <a
                  href={buildWhatsAppLink(
                    'Hello Victor Fashion Empire, I would like to chat with you.',
                    settings.business_whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#892500]" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#ffffff] border border-[#868686] rounded-none p-6 sm:p-[42px] space-y-6">
              <div className="space-y-1">
                <h2 className="font-[family-name:var(--font-poppins)] text-[20px] font-bold uppercase tracking-[0.06em] text-[#0e0e0e]">
                  Send an Enquiry
                </h2>
                <p className="text-[14px] text-[#868686]">
                  Have a question about an outfit, fabric, or measurement appointment? Send us a
                  message below.
                </p>
              </div>

              {submittedRef ? (
                <div className="p-6 bg-[#eee5d9] border border-[#868686] rounded-none space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#892500] shrink-0" />
                    <div className="space-y-1">
                      <h3 className="font-[family-name:var(--font-poppins)] text-xl font-semibold uppercase text-[#0e0e0e]">
                        Enquiry Submitted
                      </h3>
                      <p className="text-[14px] text-[#0e0e0e]/80">
                        Your reference number is{' '}
                        <span className="font-semibold tabular-nums text-[#892500]">
                          {submittedRef}
                        </span>
                        .
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={buildWhatsAppLink(
                        `Hello Victor Fashion Empire, I just submitted an enquiry (Ref: ${submittedRef}).`,
                        settings.business_whatsapp
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Continue on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="px-6 py-3 border border-[#868686] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e]"
                    >
                      Send Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-5">
                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 bg-[#eee5d9] border border-[#892500] text-[#892500] text-[14px] rounded-none"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234 ..."
                        className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-1.5"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about the outfit or enquiry you have in mind..."
                      className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                    />
                  </div>

                  {!configStatus.serverAdminReady && (
                    <p className="text-[12px] text-[#868686]">
                      Note: Submitting will open WhatsApp with your enquiry details until online
                      database credentials are configured.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] disabled:opacity-60 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    {submitting
                      ? 'Sending...'
                      : configStatus.serverAdminReady
                      ? 'Send Enquiry'
                      : 'Send Enquiry via WhatsApp'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Google Maps Section */}
      <section className="bg-[#ffffff] py-16 border-t border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-[family-name:var(--font-poppins)] text-[20px] font-bold uppercase tracking-[0.06em] text-[#0e0e0e]">
                Find Our Physical Shop
              </h2>
              <p className="text-[14px] text-[#868686] mt-1">{settings.business_address}</p>
            </div>
            <a
              href={mapDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e] transition-colors whitespace-nowrap"
            >
              Open in Google Maps
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="w-full h-[360px] rounded-none overflow-hidden border border-[#868686] bg-[#eee5d9]">
            <iframe
              title="Victor Fashion Empire Location Map"
              src={mapEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
