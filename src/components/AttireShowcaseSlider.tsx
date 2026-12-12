import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { GalleryItem } from '../types/database';
import { SafeImage } from './SafeImage';

interface AttireShowcaseSliderProps {
  items: GalleryItem[];
}

export function AttireShowcaseSlider({ items }: AttireShowcaseSliderProps) {
  const slides = items.slice(0, 8);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPlaying, slides.length]);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  if (slides.length === 0) return null;
  const activeSlide = slides[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      className="bg-[#ffffff] text-[#0e0e0e] py-20 lg:py-28 border-y border-[#868686]"
      aria-label="Attires Sewed by Victor Fashion Empire"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
        {/* Gallery Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
              Atelier Showcase Reel
            </span>
            <h2 className="font-[family-name:var(--font-poppins)] text-3xl sm:text-5xl font-bold uppercase tracking-[0.09em] sm:tracking-[0.13em] leading-[1.15] text-[#0e0e0e] [text-wrap:balance]">
              Tailored Attires
            </h2>
            <p className="text-[15px] text-[#0e0e0e]/75 leading-[1.7]">
              Senator wears, ceremonial Agbada robes, Kaftans, Isi Agu, and bespoke men&apos;s
              clothing tailored by Victor Fashion Empire.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#892500] hover:text-[#892500] transition-colors whitespace-nowrap"
              aria-label={isPlaying ? 'Pause attire slideshow' : 'Play attire slideshow'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>

            <div className="flex items-center">
              <button
                type="button"
                onClick={handlePrev}
                className="w-12 h-11 flex items-center justify-center border border-[#868686] text-[#0e0e0e] rounded-none hover:bg-[#0e0e0e] hover:text-[#ffffff] transition-colors"
                aria-label="Previous attire"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="w-12 h-11 flex items-center justify-center border-y border-r border-[#868686] text-[#0e0e0e] rounded-none hover:bg-[#0e0e0e] hover:text-[#ffffff] transition-colors"
                aria-label="Next attire"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Gallery Stage (Zero Radius, Zero Shadow, 1px Hairline Border) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#868686] bg-[#f9f6f2] rounded-none">
          <div className="lg:col-span-7 relative aspect-[16/11] lg:aspect-auto lg:min-h-[480px] bg-[#eee5d9] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#868686]">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-500 ${
                  idx === activeIndex
                    ? 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none'
                }`}
                aria-hidden={idx !== activeIndex}
              >
                <SafeImage
                  src={slide.image_url}
                  alt={slide.title}
                  category={slide.category}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 p-6 sm:p-[42px] flex flex-col justify-between space-y-8 bg-[#f9f6f2]">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0e0e0e]">
                  {activeSlide.category}
                </span>
                <span className="text-[12px] text-[#868686] tabular-nums font-semibold tracking-[0.12em]">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(slides.length).padStart(2, '0')}
                </span>
              </div>

              <h3 className="font-[family-name:var(--font-poppins)] text-[20px] sm:text-2xl font-semibold uppercase tracking-[0.06em] text-[#0e0e0e] leading-[1.25]">
                {activeSlide.title}
              </h3>

              <div className="w-10 h-px bg-[#892500]" />

              <p className="text-[15px] text-[#0e0e0e]/80 leading-[1.7]">
                {activeSlide.description ||
                  'Tailored with crisp structure, balanced proportions, and refined detailing by Victor Fashion Empire.'}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-[15px]">
                <Link
                  to={`/order?category=${encodeURIComponent(activeSlide.category)}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors whitespace-nowrap"
                >
                  Order This Style
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/gallery"
                  className="inline-flex items-center justify-center font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] text-[#868686] hover:text-[#0e0e0e] transition-colors whitespace-nowrap"
                >
                  View Gallery
                </Link>
              </div>

              {/* Thumbnail Strip */}
              <div className="pt-5 border-t border-[#d7d7d7]">
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {slides.map((slide, idx) => {
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show ${slide.title}`}
                        className={`relative aspect-square overflow-hidden rounded-none border transition-opacity duration-200 ${
                          active
                            ? 'border-[#892500] opacity-100'
                            : 'border-[#d7d7d7] opacity-55 hover:opacity-100'
                        }`}
                      >
                        <SafeImage
                          src={slide.image_url}
                          alt={slide.title}
                          category={slide.category}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
