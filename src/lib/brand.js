// ============================================================================
// Brand assets and shared links (one place to change them)
// ----------------------------------------------------------------------------
// LOGOS (public/brand): the full set is in public/brand, named
// {horizontal|stacked|phoenix}-{black|dark|ivory|light}.png. "light" files
// are for light backgrounds (dark blue + black), "dark" files are for dark
// backgrounds (light blue + cream). Usage mirrors crandellrealestate.com:
//   header: phoenix emblem beside the text wordmark
//   footer: horizontal lockup on the dark background
// FAVICON: public/favicon.png and public/brand/apple-touch-icon.png are made
// from phoenix-light.png.
// ============================================================================

export const LOGO = {
  emblem: '/brand/phoenix-light.png',          // header, beside the wordmark
  footer: '/brand/horizontal-dark.png',        // footer, on the dark background
  alt: 'Crandell Real Estate Team with Balboa Realty',
};

export const MAIN_SITE = 'https://crandellrealestate.com';

// The four lead paths on the main site. Each has one job and one form.
export const LEAD_PATHS = [
  { name: 'Buy', href: `${MAIN_SITE}/buy/` },
  { name: 'Sell', href: `${MAIN_SITE}/sell/` },
  { name: 'Move Plan', href: `${MAIN_SITE}/move/` },
  { name: 'Invest', href: `${MAIN_SITE}/invest/` },
];

export const TEAM = {
  phoneDisplay: '(480) 544 1539',
  phoneTel: 'tel:+14805441539',
  email: 'tanner@crandellrealestate.com',
  calendly: 'https://calendly.com/crandellrealestate/30min',
  contact: `${MAIN_SITE}/contact/`,
  about: `${MAIN_SITE}/#about-home`,
  communities: `${MAIN_SITE}/#communities-home`,
  privacy: `${MAIN_SITE}/privacy-policy/`,
  terms: `${MAIN_SITE}/terms-of-service/`,
};

export const SOCIAL = [
  { name: 'Instagram', href: 'https://www.instagram.com/crandellrealestateteam/' },
  { name: 'Facebook', href: 'https://www.facebook.com/CrandellRealEstateTeam' },
  { name: 'YouTube', href: 'https://www.youtube.com/@crandellrealestateteam' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/crandellrealestate/' },
  { name: 'Google Maps', href: 'https://www.google.com/maps/place/Crandell+Real+Estate+Team/@33.2521594,-111.8840008,11z/data=!3m1!4b1!4m6!3m5!1s0x6f9414be500ae087:0x446f605f955819cc!8m2!3d33.251981!4d-111.7191899!16s%2Fg%2F11rrp7v2mn' },
  { name: 'Zillow', href: 'https://www.zillow.com/profile/tannercrandell' },
];
