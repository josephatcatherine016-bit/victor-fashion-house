import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { HERO_IMAGE_PATH, INTRO_IMAGE_PATH, buildWhatsAppLink } from '../lib/defaults';
import { usePageMeta } from '../lib/usePageMeta';
import { SafeImage } from '../components/SafeImage';
import { Lightbox } from '../components/Lightbox';
import { AttireShowcaseSlider } from '../components/AttireShowcaseSlider';

const HERO_SLIDES = [
  {
    src: HERO_IMAGE_PATH,
    alt: 'Nigerian male model wearing a tailored deep royal blue Senator outfit',
  },
  {
    src: '/src/assets/images/collection_agbada_luxury_1797029359219.jpg',
    alt: 'Distinguished African male model wearing an embroidered ceremonial Agbada',
  },
  {
    src: '/src/assets/images/collection_kaftan_ivory_1797029360773.jpg',
    alt: 'Nigerian male model wearing a warm ivory tailored Kaftan',
  },
  {
    src: '/src/assets/images/collection_isi_agu_heritage_1797029359806.jpg',
    alt: 'Dignified Igbo traditional velvet Isi Agu menswear attire',
  },
];

const BENEFITS = [
  {
    code: '01',
    title: 'Quality Craftsmanship',
    description:
      'Every garment is constructed with durable seams, structured collars, and clean interior finishing built to last.',
  },
  {
    code: '02',
    title: 'Stylish and Unique Designs',
    description:
      'Balanced proportions and distinctive embroidery details that reflect contemporary Nigerian menswear elegance.',
  },
  {
    code: '03',
    title: 'Custom-Made Outfits',
    description:
      'Tailored individually to your exact measurements, posture, and occasion rather than generic off-the-rack sizing.',
  },
  {
    code: '04',
    title: 'Attention to Detail',
    description:
      'From fabric selection and placket alignment to button placement and final pressing, every stitch matters.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Choose Your Preferred Style',
    description:
      'Browse our Senator, Agbada, Kaftan, Isi Agu, Traditional, or Corporate collections—or bring your own inspiration.',
  },
  {
    step: '02',
    title: 'Contact Us or Submit Your Request',
    description:
      'Submit your order request online or connect with us directly on WhatsApp to confirm fabric and styling details.',
  },
  {
    step: '03',
    title: 'Provide Your Measurements',
    description:
      'Visit our atelier at No. 15 Chizzy Plaza or share your exact measurements with our tailoring team.',
  },
  {
    step: '04',
    title: 'Get Your Outfit Made',
    description:
      'Your custom-tailored outfit is cut, stitched, finished, and prepared for fitting, pickup, or delivery.',
  },
];

export function HomePage() {
  const { settings, collections, gallery } = useSiteData();
  const [heroIndex, setHeroIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  usePageMeta(
    'Elegance in Every Stitch',
    'Victor Fashion Empire is a Nigerian fashion and tailoring brand specializing in traditional Nigerian native wears and modern men’s clothing.'
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const featuredCollections = collections
    .filter((c) => c.is_active && c.is_featured)
    .slice(0, 8);
  const previewGallery = gallery.slice(0, 6);

  const scrollToCollections = () => {
    const el = document.getElementById('featured-collections');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#f9f6f2] text-[#0e0e0e]">
      {/* A. FULL-BLEED HERO CAROUSEL (photography carries the frame cleanly, 4-dot pagination) */}
      <section className="relative w-full h-[76vh] min-h-[480px] max-h-[820px] bg-[#0e0e0e] overflow-hidden border-b border-[#868686]">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700 ${
              idx === heroIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        ))}

        {/* Left / Right Minimal Chevrons (48px tap targets) */}
        <button
          type="button"
          onClick={() =>
            setHeroIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/75 hover:text-white transition-colors"
          aria-label="Previous hero look"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={() => setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center text-white/75 hover:text-white transition-colors"
          aria-label="Next hero look"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Four-Dot Centered Pagination */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setHeroIndex(idx)}
              aria-label={`View look ${idx + 1}`}
              className={`w-2.5 h-2.5 rounded-full transition-opacity ${
                idx === heroIndex ? 'bg-white opacity-100' : 'bg-white opacity-40 hover:opacity-75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* B. EDITORIAL STATEMENT & INTRODUCTION (Asymmetric 2-Column on Raw Silk) */}
      <section className="bg-[#f9f6f2] py-20 lg:py-28">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-4">
                <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
                  Victor Fashion Empire
                </span>

                <h1 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl lg:text-[54px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] leading-[1.15] text-[#0e0e0e] [text-wrap:balance]">
                  {settings.hero_heading}
                </h1>

                <div className="w-16 h-px bg-[#892500]" />
              </div>

              <p className="text-[16px] text-[#0e0e0e]/85 leading-[1.7]">
                {settings.hero_description}
              </p>

              <div className="pt-2 border-t border-[#d7d7d7] space-y-3">
                <h2 className="font-[family-name:var(--font-poppins)] text-[20px] font-semibold uppercase tracking-[0.091em] text-[#0e0e0e]">
                  {settings.home_intro_heading}
                </h2>
                <p className="text-[15px] text-[#0e0e0e]/80 leading-[1.7]">
                  {settings.home_intro_text}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-[15px] pt-2">
                <button
                  type="button"
                  onClick={scrollToCollections}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors whitespace-nowrap"
                >
                  Explore Our Collections
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={buildWhatsAppLink(
                    'Hello Victor Fashion Empire, I would like to enquire about an outfit.',
                    settings.business_whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#892500]" />
                  Chat With Us
                </a>
              </div>
            </div>

            {/* Right Column: Sharp-Cornered Borderless Image Block */}
            <div className="lg:col-span-6">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-none bg-[#eee5d9]">
                <SafeImage
                  src={INTRO_IMAGE_PATH}
                  alt="Bespoke Nigerian Senator outfit tailored by Victor Fashion Empire"
                  category="Senator Wears"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. ATTIRE SHOWCASE SLIDER / REEL */}
      <AttireShowcaseSlider items={gallery} />

      {/* D. FULL-BLEED PHOTOGRAPHIC DIVIDER BAND */}
      <section className="w-full h-[26vh] min-h-[200px] max-h-[320px] overflow-hidden border-b border-[#868686]">
        <img
          src="/src/assets/images/collection_corporate_bespoke_1797029360120.jpg"
          alt="Victor Fashion Empire bespoke tailoring studio"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
      </section>

      {/* E. FEATURED COLLECTIONS */}
      <section id="featured-collections" className="bg-[#f9f6f2] py-20 lg:py-28">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <h2 className="font-[family-name:var(--font-poppins)] text-4xl sm:text-[56px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.154em] leading-[1.15] text-[#0e0e0e]">
              COLLECTIONS
            </h2>
            <p className="text-[15px] text-[#868686] leading-[1.7]">
              Traditional Nigerian native wears and modern tailored menswear crafted to individual
              measurements.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCollections.map((item) => (
              <article
                key={item.id}
                className="group bg-[#ffffff] border border-[#d7d7d7] rounded-none flex flex-col transition-colors duration-200 hover:border-[#868686]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#eee5d9]">
                  <SafeImage
                    src={item.image_url}
                    alt={item.name}
                    category={item.category}
                    fallbackTitle={item.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0e0e0e]">
                      {item.category}
                    </span>
                    <h3 className="font-[family-name:var(--font-poppins)] text-[18px] font-semibold uppercase tracking-[0.06em] text-[#0e0e0e]">
                      {item.name}
                    </h3>
                    <p className="text-[14px] text-[#0e0e0e]/75 leading-[1.7] line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#d7d7d7] flex items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold text-[#868686] tabular-nums">
                      {item.price && item.price.trim() ? item.price : 'Contact for Pricing'}
                    </span>
                    <Link
                      to={`/collections?category=${encodeURIComponent(item.category)}`}
                      className="inline-flex items-center gap-1.5 font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.192em] text-[#892500] hover:text-[#0e0e0e] transition-colors whitespace-nowrap"
                    >
                      Explore
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="text-center pt-2">
            <Link
              to="/collections"
              className="inline-flex items-center justify-center gap-2 px-10 py-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
            >
              View All Collections
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* F. WHY CHOOSE US & HOW IT WORKS (Gallery Prose + List Item with Marker) */}
      <section className="bg-[#eee5d9] py-20 lg:py-28 border-y border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-14">
          {/* Why Choose Us */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <span className="inline-block bg-[#ffffff] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
                The Victor Standard
              </span>
              <h2 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-4xl font-bold uppercase tracking-[0.091em] text-[#0e0e0e]">
                Why Choose Us
              </h2>
              <div className="w-12 h-px bg-[#892500]" />
            </div>

            <ul className="border-l border-[#868686] pl-6 space-y-7">
              {BENEFITS.map((benefit) => (
                <li key={benefit.title} className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <span className="font-[family-name:var(--font-poppins)] text-[13px] font-semibold text-[#892500] tabular-nums">
                      {benefit.code}
                    </span>
                    <h3 className="font-[family-name:var(--font-poppins)] text-[16px] font-semibold uppercase tracking-[0.06em] text-[#0e0e0e]">
                      {benefit.title}
                    </h3>
                  </div>
                  <p className="text-[14px] text-[#0e0e0e]/80 leading-[1.7]">
                    {benefit.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* How It Works */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <span className="inline-block bg-[#ffffff] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
                Bespoke Process
              </span>
              <h2 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-4xl font-bold uppercase tracking-[0.091em] text-[#0e0e0e]">
                How It Works
              </h2>
              <div className="w-12 h-px bg-[#892500]" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="bg-[#ffffff] border border-[#d7d7d7] rounded-none p-6 space-y-3"
                >
                  <span className="inline-block font-[family-name:var(--font-poppins)] text-[20px] font-bold text-[#892500] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="font-[family-name:var(--font-poppins)] text-[15px] font-semibold uppercase tracking-[0.05em] text-[#0e0e0e]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-[#0e0e0e]/75 leading-[1.7]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* G. GALLERY PREVIEW */}
      <section className="bg-[#f9f6f2] py-20 lg:py-28">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <h2 className="font-[family-name:var(--font-poppins)] text-4xl sm:text-[56px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.154em] leading-[1.15] text-[#0e0e0e]">
                LOOKBOOK
              </h2>
              <p className="text-[15px] text-[#868686] leading-[1.7]">
                Curated silhouettes across Senator, Agbada, Kaftan, Isi Agu, and Corporate
                menswear.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#0e0e0e] hover:text-[#ffffff] transition-colors whitespace-nowrap shrink-0"
            >
              View Our Gallery
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[15px]">
            {previewGallery.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-none bg-[#eee5d9] border border-[#d7d7d7] text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#892500]"
              >
                <SafeImage
                  src={photo.image_url}
                  alt={photo.title}
                  category={photo.category}
                  className="w-full h-full object-cover object-top"
                />
                <div className="p-4 bg-[#ffffff] border-t border-[#d7d7d7]">
                  <p className="font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.15em] text-[#892500]">
                    {photo.category}
                  </p>
                  <p className="font-[family-name:var(--font-poppins)] text-[15px] font-semibold text-[#0e0e0e] mt-0.5">
                    {photo.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* H. CALL TO ACTION (Charcoal Ink Inverted Surface) */}
      <section className="bg-[#0e0e0e] text-[#ffffff] py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-7">
          <span className="inline-block bg-[#eee5d9] px-3 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
            Bespoke Appointments
          </span>
          <h2 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold uppercase tracking-[0.09em] leading-[1.15] text-[#ffffff] [text-wrap:balance]">
            Your Next Perfect Outfit Starts Here.
          </h2>
          <p className="text-[16px] text-[#ffffff]/80 max-w-2xl mx-auto leading-[1.7]">
            Have a design in mind? Let&apos;s bring it to life. Contact Victor Fashion Empire
            today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-[15px] pt-2">
            <Link
              to="/order"
              className="inline-flex items-center justify-center gap-2 px-9 py-4 bg-[#ffffff] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] hover:text-[#ffffff] transition-colors"
            >
              Start Your Order
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={buildWhatsAppLink(
                'Hello Victor Fashion Empire, I would like to start an outfit order.',
                settings.business_whatsapp
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-[#868686] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[13px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#ffffff] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <Lightbox
        items={previewGallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}
