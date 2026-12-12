import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { OFFICIAL_LOGO_PATH, isSafeUrl } from '../lib/defaults';

const NAV_ITEMS = [
  { label: 'HOME', to: '/' },
  { label: 'ABOUT US', to: '/about' },
  { label: 'COLLECTIONS', to: '/collections' },
  { label: 'GALLERY', to: '/gallery' },
  { label: 'CONTACT', to: '/contact' },
];

export function Navbar() {
  const { settings } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const logoSrc = isSafeUrl(settings.logo_url) ? settings.logo_url : OFFICIAL_LOGO_PATH;

  return (
    <header className="bg-[#f9f6f2] border-b border-[#868686]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-6">
        {/* Official Brand Logo Only */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#892500]"
          aria-label="Victor Fashion Empire Home"
        >
          {!logoError ? (
            <img
              src={logoSrc}
              alt="Victor Fashion Empire"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-11 sm:h-12 w-auto object-contain"
            />
          ) : (
            <span className="font-[family-name:var(--font-raleway)] text-2xl font-bold tracking-tight text-[#892500] whitespace-nowrap shrink-0">
              victor fashion empire
            </span>
          )}
        </Link>

        {/* Right Side: Uppercase Raleway 600 Navigation Links + Charcoal Action Button */}
        <div className="flex items-center gap-6 shrink-0">
          <nav
            className="hidden md:flex items-center gap-[15px] lg:gap-6"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-200 ${
                    isActive
                      ? 'text-[#892500] border-[#892500]'
                      : 'text-[#868686] border-transparent hover:text-[#0e0e0e]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/order"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] hover:bg-[#892500] transition-colors duration-200 whitespace-nowrap shrink-0 rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#892500]"
          >
            Place an Order
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#0e0e0e] border border-[#868686] rounded-none transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#f9f6f2] border-t border-[#868686] px-4 py-5 space-y-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-3 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] border-b border-[#d7d7d7] transition-colors ${
                  isActive ? 'text-[#892500]' : 'text-[#0e0e0e]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3">
            <Link
              to="/order"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center w-full py-3 px-4 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] transition-colors"
            >
              Place an Order
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
