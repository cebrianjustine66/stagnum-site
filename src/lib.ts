export const faqLd = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

// Textes saisis dans l'interface d'édition (/keystatic).
// {essai}, {nb_briques}, {toutes}, {remise_annuelle} et {annee} sont remplacés automatiquement.
import { BRICKS, BRICK_COUNT_WORD, TRIAL_DAYS, ANNUAL_PAYMENT_DISCOUNT } from './data/pricing';
export const pct = (d: number) => `${Math.round(d * 100)} %`;
const VARS: Record<string, string | number> = {
  essai: TRIAL_DAYS,
  nb_briques: BRICKS.length,
  toutes: BRICK_COUNT_WORD,
  remise_annuelle: pct(ANNUAL_PAYMENT_DISCOUNT),
  annee: new Date().getFullYear(),
};
export const plain = (s = '') => s.replace(/\{(\w+)\}/g, (m, k) => (k in VARS ? String(VARS[k]) : m));

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
// *surligné*, **gras** et [lien](/adresse/) ; à utiliser avec set:html.
export const rich = (s = '', hl = 'hl') =>
  plain(s)
    .replace(/[&<>"']/g, (c) => ESC[c])
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, `<span class="${hl}">$1</span>`);
// Une ligne vide sépare deux paragraphes.
export const paragraphs = (t = '') => t.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

// Blocs empilables en bas de page (voir components/Blocks.astro et keystatic.config.ts).
type Background = 'clair' | 'sable' | 'fonce';
export type Block =
  | { discriminant: 'texte'; value: { title: string; text: string; background: Background } }
  | { discriminant: 'liste'; value: { title: string; intro: string; items: string[]; background: Background } }
  | { discriminant: 'tableau'; value: { title: string; intro: string; head: { first: string; second: string; third: string }; rows: { label: string; a: string; b: string }[]; highlight: boolean; background: Background } }
  | { discriminant: 'cartes'; value: { title: string; cards: { icon: string; title: string; text: string; href: string }[] } }
  | { discriminant: 'etapes'; value: { title: string; steps: { title: string; text: string }[] } }
  | { discriminant: 'equipe'; value: { title: string; text: string; button: string; href: string } }
  | { discriminant: 'cta'; value: { title: string } }
  | { discriminant: 'faq'; value: { title: string; items: { q: string; a: string }[] } };
