import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import {
  OFFICIAL_LOGO_PATH,
  buildWhatsAppLink,
  formatPhoneHref,
  isSafeUrl,
} from '../lib/defaults';

export function Footer() {
  const { settings } = useSiteData();
  const [logoError, setLogoError] = useState(false);

  const logoSrc = isSafeUrl(settings.logo_url) ? settings.logo_url : OFFICIAL_LOGO_PATH;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#f9f6f2] text-[#0e0e0e] border-t border-[#868686]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#d7d7d7]">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-5">
            <Link to="/" className="inline-block">
              {!logoError ? (
                <img
                  src={logoSrc}
                  alt="Victor Fashion Empire"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-12 w-auto object-contain"
                />
              ) : (
                <span className="font-[family-name:var(--font-raleway)] text-xl font-bold text-[#892500]">
                  victor fashion empire
                </span>
              )}
            </Link>
            <p className="text-[14px] text-[#0e0e0e]/80 leading-[1.7] max-w-md">
              Victor Fashion Empire is a Nigerian fashion and tailoring brand specializing in
              traditional Nigerian native wears and modern men&apos;s clothing — combining
              craftsmanship with contemporary elegance.
            </p>
            <p className="font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] text-[#892500]">
              Elegance in Every Stitch
            </p>
          </div>

          {/* Navigation Cluster */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] text-[#0e0e0e]">
              Navigation
            </h3>
            <ul className="space-y-[15px] text-[14px] text-[#868686]">
              <li>
                <Link to="/" className="hover:text-[#0e0e0e] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#0e0e0e] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#0e0e0e] transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#0e0e0e] transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/order" className="hover:text-[#0e0e0e] transition-colors">
                  Place an Order
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#0e0e0e] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Atelier Contact Cluster */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] text-[#0e0e0e]">
              Atelier &amp; Enquiries
            </h3>
            <ul className="space-y-[15px] text-[14px] text-[#868686]">
              <li>
                <a
                  href={formatPhoneHref(settings.business_phone)}
                  className="inline-flex items-start gap-2.5 hover:text-[#0e0e0e] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#892500] mt-1 shrink-0" />
                  <span className="tabular-nums">{settings.business_phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppLink(
                    'Hello Victor Fashion Empire, I would like to make an enquiry.',
                    settings.business_whatsapp
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2.5 hover:text-[#0e0e0e] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#892500] mt-1 shrink-0" />
                  <span className="tabular-nums">WhatsApp: {settings.business_whatsapp}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.business_email}`}
                  className="inline-flex items-start gap-2.5 hover:text-[#0e0e0e] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#892500] mt-1 shrink-0" />
                  <span>{settings.business_email}</span>
                </a>
              </li>
              <li className="inline-flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#892500] mt-1 shrink-0" />
                <span>{settings.business_address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#868686]">
          <p>&copy; {currentYear} Victor Fashion Empire. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/order" className="hover:text-[#0e0e0e] transition-colors">
              Bespoke Orders
            </Link>
            <Link to="/contact" className="hover:text-[#0e0e0e] transition-colors">
              Contact Atelier
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
