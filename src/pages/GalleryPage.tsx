import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { GALLERY_CATEGORIES } from '../lib/defaults';
import { usePageMeta } from '../lib/usePageMeta';
import { SafeImage } from '../components/SafeImage';
import { Lightbox } from '../components/Lightbox';

export function GalleryPage() {
  const { gallery, loading, usingDatabase } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  usePageMeta(
    'Gallery',
    'Explore Victor Fashion Empire style photography across Senator, Agbada, Kaftan, Traditional, Corporate, and Special Occasions.'
  );

  const categories = useMemo(() => ['All', ...GALLERY_CATEGORIES], []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return gallery;
    return gallery.filter(
      (item) => item.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [gallery, selectedCategory]);

  return (
    <div className="bg-[#f9f6f2] text-[#0e0e0e]">
      {/* Header */}
      <section className="bg-[#f9f6f2] py-16 sm:py-24 border-b border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
              Visual Lookbook
            </span>
            <h1 className="font-[family-name:var(--font-poppins)] text-4xl sm:text-[62px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.154em] leading-[1.15] text-[#0e0e0e]">
              GALLERY
            </h1>
            <div className="w-16 h-px bg-[#892500]" />
            <p className="text-[15px] text-[#0e0e0e]/80 leading-[1.7]">
              Explore tailored silhouettes across Senator, Agbada, Kaftan, Traditional, Corporate,
              and Special Occasion menswear.
            </p>
            {!usingDatabase && (
              <p className="text-[13px] text-[#868686]">
                Displaying studio editorial showcase images. New outfit photographs uploaded via
                the admin dashboard appear here automatically.
              </p>
            )}
          </div>

          <Link
            to="/order"
            className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors whitespace-nowrap shrink-0"
          >
            Request Custom Design
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Pill Filter Tags (10px radius exception per design spec) */}
      <section className="bg-[#ffffff] border-b border-[#868686] py-5">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Gallery categories">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-1.5 font-[family-name:var(--font-raleway)] text-[12px] font-semibold rounded-[10px] border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#eee5d9] border-[#892500] text-[#892500]'
                      : 'bg-[#ffffff] border-[#868686] text-[#0e0e0e] hover:border-[#0e0e0e]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <span className="text-[12px] uppercase tracking-[0.15em] text-[#868686] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'look' : 'looks'}
          </span>
        </div>
      </section>

      {/* Masonry Grid */}
      <section className="bg-[#f9f6f2] py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 bg-[#eee5d9] animate-pulse rounded-none border border-[#d7d7d7]"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 border border-[#868686] rounded-none bg-[#ffffff] space-y-4">
              <p className="font-[family-name:var(--font-poppins)] text-2xl font-semibold uppercase text-[#0e0e0e]">
                No photographs in this category yet
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="px-6 py-3 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500]"
              >
                View All Photographs
              </button>
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-[15px] space-y-[15px]">
              {filtered.map((item, idx) => (
                <article
                  key={item.id}
                  className="break-inside-avoid group bg-[#ffffff] border border-[#d7d7d7] rounded-none overflow-hidden hover:border-[#868686] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="relative w-full block overflow-hidden bg-[#eee5d9] text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#892500]"
                  >
                    <SafeImage
                      src={item.image_url}
                      alt={item.title}
                      category={item.category}
                      className="w-full h-auto object-cover"
                    />
                    <span
                      className="absolute top-3 right-3 w-9 h-9 bg-[#0e0e0e] text-[#ffffff] rounded-none flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      aria-hidden="true"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </button>
                  <div className="p-5 space-y-2 border-t border-[#d7d7d7]">
                    <span className="inline-block bg-[#eee5d9] px-2 py-0.5 font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#892500]">
                      {item.category}
                    </span>
                    <h2 className="font-[family-name:var(--font-poppins)] text-[16px] font-semibold uppercase tracking-[0.05em] text-[#0e0e0e]">
                      {item.title}
                    </h2>
                    {item.description && (
                      <p className="text-[13px] text-[#868686] leading-[1.6]">
                        {item.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Lightbox
        items={filtered}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}
