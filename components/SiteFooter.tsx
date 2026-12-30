'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  BROKER_ADDRESS,
  BROKER_PHONE_DISPLAY,
  BROKER_PHONE_TEL,
  BROKERAGE_NAME,
  TEAM_NAME,
} from '@/lib/site';

type SiteFooterProps = {
  onQuickLink?: (id: string) => void;
};

const quickLinks = [
  { label: 'First-Time Buyers', id: 'first-time' },
  { label: 'Buyer Resources', id: 'buyer-resources' },
  { label: 'Seller Resources', id: 'seller-resources' },
  { label: 'Explore Areas', id: 'areas' },
];

export default function SiteFooter({ onQuickLink }: SiteFooterProps) {
  return (
    <footer className="bg-[#0F1C2E] text-white/70 py-12 text-sm">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-12 gap-y-10">
        <div className="md:col-span-5">
          <div className="flex items-center gap-1.5 sm:gap-3 mb-4">
            <Image
              src="/Logo_B7.svg"
              alt="Team Robert Morris"
              width={44}
              height={44}
              className="h-8 w-8 sm:h-10 md:h-11 flex-shrink-0"
            />
            <Image
              src="/Logo_wordmark_white.svg"
              alt="Team Robert Morris — Middle Tennessee Real Estate"
              width={300}
              height={80}
              className="h-5 sm:h-8 md:h-10 w-auto max-w-[140px] sm:max-w-[300px] md:max-w-[340px]"
            />
          </div>
          <p className="max-w-xs">
            Clear guidance. Trusted expertise. Helping Middle Tennessee families
            move with confidence since the 1980s.
          </p>
          <div className="mt-5 max-w-xs text-white/80 leading-relaxed">
            <p>Brokered by {BROKERAGE_NAME}</p>
            <p>{BROKER_ADDRESS.full}</p>
            <p>
              Broker phone{' '}
              <a
                href={`tel:${BROKER_PHONE_TEL}`}
                className="text-white hover:underline"
              >
                {BROKER_PHONE_DISPLAY}
              </a>
            </p>
          </div>
        </div>

        <div className="md:col-span-3 text-sm">
          <div className="font-medium text-white mb-3">Quick Links</div>
          <div className="space-y-[7px]">
            {quickLinks.map((link) =>
              onQuickLink ? (
                <button
                  key={link.id}
                  onClick={() => onQuickLink(link.id)}
                  className="block hover:text-white"
                >
                  {link.label}
                </button>
              ) : (
                <Link
                  key={link.id}
                  href={`/#${link.id}`}
                  className="block hover:text-white"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
        </div>

        <div className="md:col-span-4 text-sm">
          <div className="font-medium text-white mb-3">Our Commitment</div>
          <p className="leading-relaxed">
            We follow the National Association of Realtors® Code of Ethics and
            operate with full transparency. Your trust is our most important
            asset.
          </p>
          <div className="mt-6 text-xs">
            &copy; {new Date().getFullYear()} {TEAM_NAME} • {BROKERAGE_NAME}
          </div>
        </div>
      </div>
    </footer>
  );
}
