import React from 'react';

interface EditorialVisualProps {
  title: string;
  category: string;
  className?: string;
}

export function EditorialVisual({ title, category, className = '' }: EditorialVisualProps) {
  return (
    <div
      className={`relative overflow-hidden bg-[#eee5d9] text-[#0e0e0e] flex flex-col justify-between p-6 border-b border-[#d7d7d7] ${className}`}
      aria-label={title}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <path d="M0 60 H400 M0 120 H400 M0 180 H400 M0 240 H400" stroke="#868686" strokeWidth="0.75" />
        <path d="M80 0 V300 M160 0 V300 M240 0 V300 M320 0 V300" stroke="#868686" strokeWidth="0.75" />
        <polygon points="200,45 280,150 200,255 120,150" stroke="#892500" strokeWidth="1" />
        <circle cx="200" cy="150" r="16" stroke="#892500" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex items-center justify-between font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.192em] text-[#892500]">
        <span>{category}</span>
        <span className="text-[#868686]">VFE ATELIER</span>
      </div>

      <div className="relative z-10 pt-8">
        <div className="w-8 h-px bg-[#892500] mb-3" />
        <p className="font-[family-name:var(--font-poppins)] text-[20px] font-semibold tracking-[0.06em] uppercase text-[#0e0e0e] leading-snug">
          {title}
        </p>
        <p className="text-[13px] text-[#868686] mt-1">Bespoke Tailoring Commission</p>
      </div>
    </div>
  );
}
