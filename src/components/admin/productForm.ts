import { categories, type Badge, type Localized, type Product, type StockStatus } from '@/lib/catalog';

/**
 * The editor's own shape of a product.
 *
 * Numbers are held as strings while editing, because a number input that is
 * being cleared briefly holds "" and coercing that to 0 fights the person
 * typing. They are parsed once, on save.
 */
export type PlanDraft = {
  /** Stable key for React across reorders and deletions. */
  key: string;
  label: Localized;
  durationMonths: string;
  priceTND: string;
  oldPriceTND: string;
  /** Supplier cost, private: never published, only ever shown here. */
  purchaseCost: string;
};

export type ProductDraft = {
  slug: string;
  name: Localized;
  category: string;
  order: string;
  hidden: boolean;
  stock: StockStatus;
  featured: boolean;
  badge: Badge;
  region: string | null;
  icon: string;
  accentColor: string;
  image: string;
  activationMethod: Product['activationMethod'];
  /** Empty means no guarantee: nothing is shown on the site. */
  warrantyValue: string;
  warrantyUnit: 'day' | 'month';
  deliveryTime: Localized;
  description: Localized;
  plans: PlanDraft[];
};

let keySeed = 0;
const nextKey = () => `plan-${(keySeed += 1)}`;

const emptyLocalized = (): Localized => ({ fr: '', ar: '', en: '' });

export function emptyPlan(): PlanDraft {
  return { key: nextKey(), label: emptyLocalized(), durationMonths: '1', priceTND: '0', oldPriceTND: '', purchaseCost: '' };
}

/** A blank product, pre-filled with the values that are right most of the time. */
export function emptyDraft(nextOrder: number): ProductDraft {
  return {
    slug: '',
    name: emptyLocalized(),
    category: categories[0]?.id ?? 'ai',
    order: String(nextOrder),
    hidden: false,
    stock: 'in',
    featured: false,
    badge: null,
    icon: 'tag',
    accentColor: '#FA541C',
    image: '',
    activationMethod: 'own-account',
    region: null,
    warrantyValue: '',
    warrantyUnit: 'month',
    deliveryTime: { fr: '1 à 6 heures', ar: 'من ساعة إلى 6 ساعات', en: '1 to 6 hours' },
    description: emptyLocalized(),
    plans: [emptyPlan()],
  };
}

export function toDraft(product: Product): ProductDraft {
  return {
    slug: product.slug,
    name: { ...emptyLocalized(), ...product.name },
    category: product.category,
    order: String(product.order ?? 0),
    hidden: Boolean(product.hidden),
    stock: product.stock ?? 'in',
    featured: Boolean(product.featured),
    badge: product.badge ?? null,
    region: product.region ?? null,
    icon: product.icon,
    accentColor: product.accentColor,
    image: product.image ?? '',
    activationMethod: product.activationMethod,
    warrantyValue: product.warranty ? String(product.warranty.value) : '',
    warrantyUnit: product.warranty?.unit ?? 'month',
    deliveryTime: { ...emptyLocalized(), ...product.deliveryTime },
    description: { ...emptyLocalized(), ...product.description },
    plans: product.plans.map((plan) => ({
      key: nextKey(),
      label: { ...emptyLocalized(), ...plan.label },
      durationMonths: String(plan.durationMonths),
      priceTND: String(plan.priceTND),
      oldPriceTND: plan.oldPriceTND ? String(plan.oldPriceTND) : '',
      purchaseCost: plan.purchaseCost ? String(plan.purchaseCost) : '',
    })),
  };
}

const num = (v: string, fallback = 0) => {
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : fallback;
};

/** The draft as the site's own `Product`, used both for saving and for the preview. */
export function toProduct(draft: ProductDraft): Product {
  const plans = draft.plans.map((plan) => {
    const priceTND = Math.max(0, num(plan.priceTND));
    const oldPriceTND = plan.oldPriceTND.trim() ? num(plan.oldPriceTND) : undefined;
    return {
      label: { ...plan.label },
      durationMonths: Math.max(0, Math.round(num(plan.durationMonths))),
      priceTND,
      // Kept only when it is genuinely a higher former price, which is the same
      // rule the catalogue build applies.
      ...(oldPriceTND !== undefined && oldPriceTND > priceTND ? { oldPriceTND } : {}),
      ...(plan.purchaseCost.trim() && num(plan.purchaseCost) > 0
        ? { purchaseCost: num(plan.purchaseCost) }
        : {}),
    };
  });

  return {
    // `id` is not stored in the source files; the slug is the identity.
    id: draft.slug,
    slug: draft.slug,
    name: {
      fr: draft.name.fr.trim(),
      ar: draft.name.ar.trim() || draft.name.fr.trim(),
      en: draft.name.en.trim() || draft.name.fr.trim(),
    },
    category: draft.category,
    order: Math.round(num(draft.order)),
    hidden: draft.hidden,
    stock: draft.stock,
    featured: draft.featured,
    badge: draft.badge,
    region: draft.region,
    icon: draft.icon,
    accentColor: draft.accentColor,
    image: draft.image.trim(),
    activationMethod: draft.activationMethod,
    // Same rule as the catalogue build: only a whole number of at least 1
    // becomes a guarantee. A blank field leaves the product without one.
    ...(Number.isInteger(num(draft.warrantyValue, 0)) && num(draft.warrantyValue, 0) >= 1
      ? { warranty: { value: num(draft.warrantyValue, 0), unit: draft.warrantyUnit } }
      : {}),
    deliveryTime: { ...draft.deliveryTime },
    description: { ...draft.description },
    plans,
    priceTodo: plans.every((p) => p.priceTND <= 0),
  };
}

/** Lowercase, accent-free, hyphenated: the form the URLs and file names use. */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type Errors = Record<string, string>;

/**
 * Validation. Only blocks what would break the site or the build:
 * everything else is surfaced as advice in the form rather than an error.
 */
export function validate(draft: ProductDraft, takenSlugs: string[]): Errors {
  const errors: Errors = {};

  if (!draft.name.fr.trim()) errors['name.fr'] = 'Le nom français est obligatoire.';
  if (!draft.slug.trim()) errors.slug = "L'identifiant est obligatoire.";
  else if (!SLUG_PATTERN.test(draft.slug)) {
    errors.slug = 'Minuscules, chiffres et tirets seulement (exemple : chatgpt-plus).';
  } else if (takenSlugs.includes(draft.slug)) {
    errors.slug = 'Un autre produit utilise déjà cet identifiant.';
  }

  if (!categories.some((c) => c.id === draft.category)) errors.category = 'Choisissez une catégorie.';
  if (!draft.description.fr.trim()) errors['description.fr'] = 'La description française est obligatoire.';
  if (!draft.deliveryTime.fr.trim()) errors['deliveryTime.fr'] = 'Le délai de livraison français est obligatoire.';
  if (!/^#[0-9a-fA-F]{6}$/.test(draft.accentColor)) errors.accentColor = 'Couleur hexadécimale, par exemple #FA541C.';
  if (draft.order.trim() === '' || !Number.isFinite(Number(draft.order))) errors.order = 'Entrez un nombre.';

  if (draft.warrantyValue.trim()) {
    const w = num(draft.warrantyValue, -1);
    if (!Number.isInteger(w) || w < 1) {
      errors.warrantyValue = 'Entrez un nombre entier de 1 ou plus, ou laissez vide.';
    }
  }

  if (draft.plans.length === 0) errors.plans = 'Ajoutez au moins une formule.';

  draft.plans.forEach((plan, i) => {
    if (!plan.label.fr.trim()) errors[`plans.${i}.label`] = 'Intitulé français obligatoire.';
    const price = num(plan.priceTND, -1);
    if (price < 0) errors[`plans.${i}.priceTND`] = 'Prix invalide.';
    if (plan.oldPriceTND.trim()) {
      const old = num(plan.oldPriceTND, -1);
      if (old < 0) errors[`plans.${i}.oldPriceTND`] = 'Ancien prix invalide.';
      else if (old <= price) errors[`plans.${i}.oldPriceTND`] = "L'ancien prix doit être supérieur au prix actuel.";
    }
    if (plan.purchaseCost.trim() && num(plan.purchaseCost, -1) < 0) {
      errors[`plans.${i}.purchaseCost`] = 'Coût invalide.';
    }
    const duration = num(plan.durationMonths, -1);
    if (duration < 0) errors[`plans.${i}.durationMonths`] = 'Durée invalide.';
  });

  return errors;
}

/** Non-blocking advice: things worth fixing that do not stop a save. */
export function hints(draft: ProductDraft): string[] {
  const out: string[] = [];
  if (!draft.description.ar.trim() || !draft.description.en.trim()) {
    out.push("La description arabe ou anglaise est vide : les pages /ar et /en afficheront le texte français.");
  }
  if (draft.plans.every((p) => num(p.priceTND) <= 0)) {
    out.push('Aucune formule n’a de prix : le produit sera retiré de la boutique jusqu’à ce qu’un prix soit saisi.');
  }
  if (draft.plans.some((p) => !p.label.ar.trim() || !p.label.en.trim())) {
    out.push("Certaines formules n'ont pas d'intitulé arabe ou anglais.");
  }
  if (draft.hidden) out.push('Ce produit est masqué : il ne paraîtra pas sur le site.');
  return out;
}
