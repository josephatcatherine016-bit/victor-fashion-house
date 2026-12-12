import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GalleryItem } from '../types/database';
import { SafeImage } from './SafeImage';

interface LightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function Lightbox({ items, activeIndex, onClose, onSelectIndex }: LightboxProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const item = items[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0e0e0e]/95 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center bg-[#0e0e0e] border border-[#868686] text-white rounded-none hover:border-white transition-colors"
        aria-label="Close lightbox"
      >
        <X className="w-5 h-5" />
      </button>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectIndex((activeIndex - 1 + items.length) % items.length);
            }}
            className="absolute left-3 sm:left-6 w-12 h-12 flex items-center justify-center text-white/75 hover:text-white transition-colors"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectIndex((activeIndex + 1) % items.length);
            }}
            className="absolute right-3 sm:right-6 w-12 h-12 flex items-center justify-center text-white/75 hover:text-white transition-colors"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <div
        className="max-w-5xl w-full bg-[#f9f6f2] border border-[#868686] rounded-none overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lg:col-span-8 bg-[#0e0e0e] flex items-center justify-center max-h-[75vh]">
          <SafeImage
            src={item.image_url}
            alt={item.title}
            category={item.category}
            className="w-full h-full max-h-[75vh] object-contain"
          />
        </div>
        <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between text-[#0e0e0e]">
          <div className="space-y-4">
            <span className="inline-block bg-[#eee5d9] px-2.5 py-1 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0e0e0e]">
              {item.category}
            </span>
            <h3 className="font-[family-name:var(--font-poppins)] text-[20px] font-semibold tracking-[0.06em] uppercase text-[#0e0e0e] leading-snug">
              {item.title}
            </h3>
            {item.description && (
              <p className="text-[14px] text-[#0e0e0e]/80 leading-[1.7]">{item.description}</p>
            )}
          </div>

          <div className="pt-8 space-y-3">
            <Link
              to={`/order?category=${encodeURIComponent(item.category)}`}
              onClick={onClose}
              className="flex items-center justify-center w-full py-3.5 px-5 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
            >
              Request This Style
            </Link>
            <p className="text-[12px] text-[#868686] text-center tabular-nums">
              {activeIndex + 1} / {items.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
