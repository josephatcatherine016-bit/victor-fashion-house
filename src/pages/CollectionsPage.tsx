import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { COLLECTION_CATEGORIES } from '../lib/defaults';
import { usePageMeta } from '../lib/usePageMeta';
import { SafeImage } from '../components/SafeImage';
import { CollectionItem } from '../types/database';

export function CollectionsPage() {
  const { collections, loading } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCollection, setActiveCollection] = useState<CollectionItem | null>(null);

  usePageMeta(
    'Collections',
    'Browse Senator Wears, Agbada, Kaftan, Isi Agu, Native Two-Piece, Corporate Wear, Wedding Outfits, and Custom-Made Designs.'
  );

  const activeItems = useMemo(
    () => collections.filter((item) => item.is_active),
    [collections]
  );

  const categories = useMemo(() => {
    const existing = new Set<string>(COLLECTION_CATEGORIES);
    activeItems.forEach((item) => existing.add(item.category));
    return ['All', ...Array.from(existing)];
  }, [activeItems]);

  const filtered = useMemo(() => {
    return activeItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeItems, selectedCategory, searchQuery]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: cat });
    }
  };

  return (
    <div className="bg-[#f9f6f2] text-[#0e0e0e]">
      {/* Header */}
      <section className="bg-[#f9f6f2] py-16 sm:py-24 border-b border-[#868686]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5">
          <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e]">
            Bespoke Menswear Catalogue
          </span>
          <h1 className="font-[family-name:var(--font-poppins)] text-4xl sm:text-[62px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.154em] leading-[1.15] text-[#0e0e0e]">
            COLLECTIONS
          </h1>
          <div className="w-16 h-px bg-[#892500]" />
          <p className="text-[15px] text-[#0e0e0e]/80 max-w-2xl leading-[1.7]">
            Every collection is tailored to order with your chosen fabric, silhouette details,
            and exact measurements.
          </p>
        </div>
      </section>

      {/* Filters (10px pill filter tags per HNST design system) */}
      <section className="bg-[#ffffff] border-b border-[#868686] py-6">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-[#868686] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search collections..."
                aria-label="Search collections"
                className="w-full pl-10 pr-4 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] text-[#0e0e0e] focus:outline-none focus:border-[#892500]"
              />
            </div>

            <p className="text-[12px] uppercase tracking-[0.15em] text-[#868686] tabular-nums">
              Showing {filtered.length} {filtered.length === 1 ? 'collection' : 'collections'}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-2.5"
            role="tablist"
            aria-label="Filter collections by category"
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3.5 py-1.5 font-[family-name:var(--font-raleway)] text-[12px] font-semibold rounded-[10px] border transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#eee5d9] border-[#892500] text-[#892500]'
                      : 'bg-[#ffffff] border-[#868686] text-[#0e0e0e] hover:border-[#0e0e0e]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Collection Grid */}
      <section className="bg-[#f9f6f2] py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 bg-[#eee5d9] animate-pulse rounded-none border border-[#d7d7d7]"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 border border-[#868686] rounded-none bg-[#ffffff] space-y-4">
              <p className="font-[family-name:var(--font-poppins)] text-2xl font-semibold uppercase tracking-[0.06em] text-[#0e0e0e]">
                No matching collections found
              </p>
              <p className="text-[14px] text-[#868686]">
                Try another category or reset your search filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  handleCategoryChange('All');
                }}
                className="px-6 py-3 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
              >
                Show All Collections
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="bg-[#ffffff] border border-[#d7d7d7] rounded-none flex flex-col transition-colors duration-200 hover:border-[#868686]"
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

                  <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0e0e0e]">
                          {item.category}
                        </span>
                        <span className="text-[13px] font-semibold text-[#868686] tabular-nums">
                          {item.price && item.price.trim() ? item.price : 'Contact for Pricing'}
                        </span>
                      </div>
                      <h2 className="font-[family-name:var(--font-poppins)] text-[20px] font-semibold uppercase tracking-[0.06em] text-[#0e0e0e]">
                        {item.name}
                      </h2>
                      <p className="text-[14px] text-[#0e0e0e]/75 leading-[1.7]">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#d7d7d7] grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveCollection(item)}
                        className="inline-flex items-center justify-center py-3 px-3 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.15em] rounded-none hover:border-[#0e0e0e] transition-colors whitespace-nowrap"
                      >
                        View Designs
                      </button>
                      <Link
                        to={`/order?category=${encodeURIComponent(item.category)}`}
                        className="inline-flex items-center justify-center gap-1.5 py-3 px-3 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.15em] rounded-none hover:bg-[#892500] transition-colors whitespace-nowrap"
                      >
                        Place Order
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Collection Detail Modal */}
      {activeCollection && (
        <div
          className="fixed inset-0 z-50 bg-[#0e0e0e]/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeCollection.name}
          onClick={() => setActiveCollection(null)}
        >
          <div
            className="bg-[#f9f6f2] max-w-2xl w-full rounded-none overflow-hidden border border-[#868686]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/10] w-full bg-[#eee5d9] relative">
              <SafeImage
                src={activeCollection.image_url}
                alt={activeCollection.name}
                category={activeCollection.category}
                fallbackTitle={activeCollection.name}
                className="w-full h-full object-cover object-top"
              />
              <button
                type="button"
                onClick={() => setActiveCollection(null)}
                className="absolute top-3 right-3 w-10 h-10 bg-[#0e0e0e] text-[#ffffff] flex items-center justify-center rounded-none hover:bg-[#892500] transition-colors"
                aria-label="Close collection details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0e0e0e]">
                  {activeCollection.category}
                </span>
                <span className="font-semibold text-[14px] text-[#892500] tabular-nums">
                  {activeCollection.price && activeCollection.price.trim()
                    ? activeCollection.price
                    : 'Contact for Pricing'}
                </span>
              </div>
              <h3 className="font-[family-name:var(--font-poppins)] text-2xl font-bold uppercase tracking-[0.06em] text-[#0e0e0e]">
                {activeCollection.name}
              </h3>
              <p className="text-[15px] text-[#0e0e0e]/80 leading-[1.7]">
                {activeCollection.description}
              </p>
              <div className="pt-4 flex flex-wrap items-center gap-[15px]">
                <Link
                  to={`/order?category=${encodeURIComponent(activeCollection.category)}`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
                >
                  Place an Order for This Style
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#868686] text-[#0e0e0e] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:border-[#0e0e0e] transition-colors"
                >
                  Browse Full Gallery
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
