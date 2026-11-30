/**
 * JSON-LD builders (report §9 → SEO). Dentist + Person (hasCredential) + BreadcrumbList,
 * MedicalWebPage with reviewedBy/lastReviewed on clinical pages.
 * NEVER add aggregateRating or review markup (Google self-serving review rules; DCI).
 */
import type { CollectionEntry } from 'astro:content';
import { site } from '../config/site';
import { isoDate } from './format';

const base = site.url.replace(/\/$/, '');
const abs = (path: string) => `${base}${path}`;
export const clinicId = `${base}/#clinic`;
export const personId = (id: string) => `${base}/dentists/${id}/#person`;

const dayIri = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
  (d) => `https://schema.org/${d}`,
);

function openingHours() {
  // Group days that share an identical interval.
  const map = new Map<string, { opens: string; closes: string; days: string[] }>();
  for (const [d, intervals] of Object.entries(site.hours)) {
    for (const [opens, closes] of intervals) {
      const key = `${opens}-${closes}`;
      const entry = map.get(key) ?? { opens, closes, days: [] };
      entry.days.push(dayIri[Number(d)]);
      map.set(key, entry);
    }
  }
  return [...map.values()].map((e) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: e.days,
    opens: e.opens,
    closes: e.closes,
  }));
}

export function clinicSchema(dentistIds: string[] = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    '@id': clinicId,
    name: site.name,
    legalName: site.legalName,
    url: abs('/'),
    telephone: site.phone.tel,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.line1,
      addressLocality: `${site.address.locality}, ${site.address.city}`,
      addressRegion: site.address.state,
      postalCode: site.address.pin,
      addressCountry: site.address.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat.toFixed(5), longitude: site.geo.lng.toFixed(5) },
    hasMap: site.directionsUrl,
    openingHoursSpecification: openingHours(),
    priceRange: `Consultation ₹${site.fees.consultation}`,
    currenciesAccepted: 'INR',
    paymentAccepted: site.paymentModes.join(', '),
    isAcceptingNewPatients: true,
    medicalSpecialty: 'https://schema.org/Dentistry',
    knowsLanguage: site.languagesSpoken,
    ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
    ...(dentistIds.length ? { employee: dentistIds.map((id) => ({ '@id': personId(id) })) } : {}),
  };
}

export function personSchema(d: CollectionEntry<'dentists'>) {
  const { data } = d;
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId(d.id),
    name: data.name,
    jobTitle: data.role,
    url: abs(`/dentists/${d.id}/`),
    worksFor: { '@id': clinicId },
    knowsLanguage: data.languages,
    hasCredential: [
      ...data.qualifications.map((q) => ({
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'degree',
        name: q.branch ? `${q.degree} (${q.branch})` : q.degree,
        recognizedBy: { '@type': 'CollegeOrUniversity', name: q.university },
        ...(q.year ? { dateCreated: String(q.year) } : {}),
      })),
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'license',
        name: 'Registration with the State Dental Council',
        identifier: data.registrationNumber,
        recognizedBy: { '@type': 'Organization', name: data.council },
      },
    ],
    ...(data.memberships.length ? { memberOf: data.memberships.map((m) => ({ '@type': 'Organization', name: m })) } : {}),
  };
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.href),
    })),
  };
}

export function medicalPageSchema(opts: {
  name: string;
  path: string;
  description: string;
  reviewerId: string;
  lastReviewed: Date;
  lang?: 'en' | 'hi';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: opts.name,
    url: abs(opts.path),
    description: opts.description,
    inLanguage: opts.lang === 'hi' ? 'hi-IN' : 'en-IN',
    reviewedBy: { '@id': personId(opts.reviewerId) },
    lastReviewed: isoDate(opts.lastReviewed),
    publisher: { '@id': clinicId },
  };
}
