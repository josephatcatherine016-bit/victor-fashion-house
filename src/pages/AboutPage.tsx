import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { usePageMeta } from '../lib/usePageMeta';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppLink } from '../lib/defaults';

export function AboutPage() {
  const { settings } = useSiteData();

  usePageMeta(
    'About Us',
    'Learn about Victor Fashion Empire — our Nigerian tailoring craft, modern menswear approach, and commitment to quality.'
  );

  const pillars = [
    {
      number: '01',
      title: 'Who We Are',
      body: settings.about_who_we_are,
    },
    {
      number: '02',
      title: 'What We Do',
      body: settings.about_what_we_do,
    },
    {
      number: '03',
      title: 'Our Approach to Fashion',
      body: settings.about_approach,
    },
    {
      number: '04',
      title: 'Our Commitment to Quality',
      body: settings.about_commitment,
    },
  ];

  return (
    <div className="bg-[#f9f6f2] text-[#0e0e0e]">
      {/* Editorial Header */}
      <section className="bg-[#f9f6f2] py-16 sm:py-24 border-b border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
          <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
            Our Craft &amp; Identity
          </span>
          <h1 className="font-[family-name:var(--font-poppins)] text-4xl sm:text-[56px] font-bold uppercase tracking-[0.09em] sm:tracking-[0.13em] leading-[1.15] text-[#0e0e0e] [text-wrap:balance]">
            About Victor Fashion Empire
          </h1>
          <div className="w-16 h-px bg-[#892500]" />
          <p className="text-[16px] text-[#0e0e0e]/80 leading-[1.7] max-w-3xl">
            {settings.about_intro}
          </p>
        </div>
      </section>

      {/* Editorial Asymmetric Split */}
      <section className="bg-[#ffffff] py-20 lg:py-24 border-b border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[380px] rounded-none overflow-hidden bg-[#eee5d9]">
              <SafeImage
                src="/src/assets/images/collection_corporate_bespoke_1797029360120.jpg"
                alt="Victor Fashion Empire tailoring atelier and bespoke menswear"
                category="Atelier"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {pillars.map((pillar) => (
              <div
                key={pillar.number}
                className="bg-[#f9f6f2] border border-[#d7d7d7] rounded-none p-7 space-y-3"
              >
                <span className="font-[family-name:var(--font-poppins)] text-[20px] font-bold text-[#892500] tabular-nums">
                  {pillar.number}
                </span>
                <h2 className="font-[family-name:var(--font-poppins)] text-[17px] font-semibold uppercase tracking-[0.06em] text-[#0e0e0e]">
                  {pillar.title}
                </h2>
                <p className="text-[14px] text-[#0e0e0e]/75 leading-[1.7]">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit & Bespoke Commission */}
      <section className="bg-[#f9f6f2] py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
              Traditional &amp; Contemporary
            </span>
            <h2 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-4xl font-bold uppercase tracking-[0.091em] text-[#0e0e0e] [text-wrap:balance]">
              Tailored for Every Occasion
            </h2>
            <div className="w-12 h-px bg-[#892500]" />
            <p className="text-[15px] text-[#0e0e0e]/80 leading-[1.7]">
              Whether you are preparing for a traditional ceremony in Isi Agu or Agbada, a formal
              celebration in a Senator ensemble, or executive engagements in structured Corporate
              Wear, Victor Fashion Empire brings precision and cultural confidence to every fitting.
            </p>

            <div className="pt-2 flex items-start gap-3 text-[14px] text-[#0e0e0e]">
              <MapPin className="w-5 h-5 text-[#892500] shrink-0 mt-0.5" />
              <span>{settings.business_address}</span>
            </div>

            <div className="flex flex-wrap items-center gap-[15px] pt-3">
              <Link
                to="/order"
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
              >
                Place an Order
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={buildWhatsAppLink(
                  'Hello Victor Fashion Empire, I would like to discuss a custom outfit.',
                  settings.business_whatsapp
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-4 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#892500]" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-none bg-[#eee5d9]">
              <SafeImage
                src="/src/assets/images/collection_agbada_luxury_1797029359219.jpg"
                alt="Royal blue and gold embroidered Nigerian Agbada"
                category="Agbada"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
