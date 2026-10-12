// Données structurées (JSON-LD) du site. Chaque page envoie un seul graphe : l'éditeur, le site,
// la page, puis ce qui lui est propre (logiciel, article, questions fréquentes…).
// Les éléments se désignent entre eux par leur « @id », pour que Google et les assistants
// comprennent qu'il s'agit partout de la même entreprise et du même logiciel.
import { SITE } from './data/site';
import { LEGAL } from './data/legal';
import { BRICKS, ALL_BRICKS_PRICES, LOWEST_PRICE } from './data/pricing';
import about from './content/a-propos.json';

export const abs = (path: string) => new URL(path, SITE.url).href;
export const ORG_ID = abs('/#organisation');
export const SITE_ID = abs('/#site');
export const APP_ID = abs('/#logiciel');
export const BLOG_ID = abs('/blog/#blog');
export const OG_IMAGE = { url: abs('/og.png'), width: 1200, height: 630 };

// Retire les champs vides : un champ non rempli dans l'éditeur n'est pas envoyé.
const clean = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length))) as T;

const anchor = (name: string) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Les membres de l'équipe, tels qu'ils sont saisis dans « Qui sommes-nous ».
export const TEAM = about.team.members.map((m) => ({ ...m, id: anchor(m.name) }));
export const personLd = (m: (typeof TEAM)[number]) =>
  clean({
    '@type': 'Person',
    '@id': abs(`/a-propos/#${m.id}`),
    name: m.name,
    jobTitle: m.role,
    image: m.photo ? abs(m.photo) : '',
    url: abs(`/a-propos/#${m.id}`),
    worksFor: { '@id': ORG_ID },
  });
// L'auteur d'un article : un membre de l'équipe s'il est renseigné, sinon Stagnum.
export const authorOf = (name?: string) => TEAM.find((m) => m.name === name?.trim());

export const organizationLd = (withTeam = false) =>
  clean({
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    legalName: LEGAL.raisonSociale,
    url: abs('/'),
    logo: { '@type': 'ImageObject', url: abs('/apple-touch-icon.png'), width: 180, height: 180 },
    description: SITE.description,
    email: LEGAL.email,
    telephone: LEGAL.telephone,
    sameAs: SITE.sameAs,
    employee: withTeam ? TEAM.map(personLd) : [],
  });

export const websiteLd = () => ({
  '@type': 'WebSite',
  '@id': SITE_ID,
  name: SITE.name,
  url: abs('/'),
  inLanguage: 'fr-FR',
  publisher: { '@id': ORG_ID },
});

// La fiche du logiciel : la même sur toutes les pages qui le présentent.
export const softwareLd = () => ({
  '@type': 'SoftwareApplication',
  '@id': APP_ID,
  name: SITE.name,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  description: SITE.description,
  url: abs('/'),
  inLanguage: 'fr-FR',
  publisher: { '@id': ORG_ID },
  audience: { '@type': 'BusinessAudience', audienceType: 'Piscinistes' },
  featureList: BRICKS.map((b) => b.name),
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'EUR',
    lowPrice: LOWEST_PRICE,
    highPrice: Math.max(...ALL_BRICKS_PRICES),
    offerCount: BRICKS.length + 1,
    url: abs('/tarifs/'),
  },
});
