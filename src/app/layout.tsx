import type { Metadata, Viewport } from 'next';
import { Bebas_Neue, Cormorant_Garamond, Inter, JetBrains_Mono } from 'next/font/google';
import { SITE } from '@/config/site';
import './globals.css';

const display = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
  preload: true,
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
  preload: true,
});

const editorial = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
  preload: false,
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});

const title = 'Classic 350 — Stealth Black | Royal Enfield Concept';
const description = SITE.description;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: title,
    template: '%s | Classic 350 Stealth Black',
  },
  description,
  applicationName: 'Classic 350 — Stealth Black',
  keywords: [
    'Royal Enfield Classic 350',
    'Classic 350 Stealth Black',
    'Stealth Black',
    'Royal Enfield concept',
    '3D motorcycle experience',
    'Classic 350 specifications',
    'Classic 350 test ride',
  ],
  authors: [{ name: 'Concept experience' }],
  creator: 'Concept experience',
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-video-preview': -1 },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE.url,
    siteName: 'Classic 350 — Stealth Black',
    title,
    description,
    images: [
      {
        url: '/images/og.jpg',
        width: 1200,
        height: 630,
        alt: 'Matte black Royal Enfield Classic 350 in Stealth Black, lit by warm rim light in a dark studio.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/images/og.jpg'],
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
  },
  category: 'automotive',
  /* Translation tools rewrite text nodes in the DOM, which breaks hydration. */
  other: { google: 'notranslate' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0a0a',
  colorScheme: 'dark',
};

/*
 * Hydration guard against browser extensions.
 *
 * Extensions (softphones, form fillers, translators) inject their own element
 * or text node at the start of <body> before React hydrates. Next.js expects
 * its own hidden metadata placeholder there, so hydration fails. This small
 * script runs during parsing: until the app reports hydration
 * (window.__nxHydrated), foreign nodes placed directly in <body> are moved to
 * the end of <body>, where extra nodes do not disturb React.
 */
const HYDRATION_GUARD = `
(function () {
  var w = window;
  if (w.__nxGuard) return;
  w.__nxGuard = true;
  var obs = null;
  var moves = 0;
  function own(n) {
    /* React and Next add comment markers and element nodes while hydrating;
       only foreign elements and extension text nodes are moved. */
    if (n.nodeType === 3) return false;
    if (n.nodeType !== 1) return true;
    var t = n.tagName;
    if (t === 'SCRIPT' || t === 'TEMPLATE' || t === 'STYLE' || t === 'LINK' || t === 'NOSCRIPT') return true;
    if (t === 'DIV' && n.hidden) return true;
    return false;
  }
  function stop() {
    if (obs) { obs.disconnect(); obs = null; }
  }
  function sweep() {
    if (w.__nxHydrated) { stop(); return; }
    var body = document.body;
    if (!body) return;
    var kids = Array.prototype.slice.call(body.childNodes);
    for (var i = 0; i < kids.length; i++) {
      var n = kids[i];
      if (n.parentNode !== body || own(n) || !n.nextSibling) continue;
      /* Move each foreign node once; two foreign nodes at the end would
         otherwise keep trading places. */
      if (n.__nxMoved) continue;
      n.__nxMoved = true;
      /* Safety valve: never loop, even if another script keeps re-inserting. */
      if (++moves > 500) { w.__nxGuardCap = true; stop(); return; }
      body.appendChild(n);
    }
  }
  function attach() {
    if (!document.body) return false;
    obs = new MutationObserver(sweep);
    obs.observe(document.body, { childList: true });
    sweep();
    return true;
  }
  if (!attach()) {
    var boot = new MutationObserver(function () {
      if (attach()) {
        boot.disconnect();
        if (w.__nxHydrated) stop();
      }
    });
    boot.observe(document, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', sweep);
  document.addEventListener('readystatechange', sweep);
})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      translate="no"
      className={`${display.variable} ${body.variable} ${editorial.variable} ${mono.variable} notranslate`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: HYDRATION_GUARD }} />
        {children}
      </body>
    </html>
  );
}
