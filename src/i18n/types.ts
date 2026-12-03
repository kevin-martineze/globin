/**
 * The shape of every translation.
 *
 * One interface, two files that implement it (`es.ts`, `en.ts`). TypeScript is
 * the whole translation workflow here: adding a key to the Spanish file breaks
 * the build until the English file has it too, which is the only reliable way
 * to keep a two-language site from quietly drifting into one and a half.
 *
 * Only translatable copy lives here. Facts that are the same in every language
 * — phone number, email, social URLs, image files — stay in `src/data/`.
 */

export interface Service {
  id: string;
  name: string;
  summary: string;
  /**
   * The technical register, in mono and always second. Written as
   * `term · term · term`: Services.astro splits on the separator and sets the
   * terms as a list, so the middot is structure, not punctuation.
   */
  detail: string;
  /** Two services lead the sheet; the brief asks for uneven prominence (§9). */
  featured?: boolean;
  /** Shows the App Store and Google Play badges under the row (brief §3). */
  stores?: boolean;
}

export interface Phase {
  index: string;
  title: string;
  body: string;
  /** The underlying stages from the brief's eight-step method. */
  stages: string[];
}

export interface Engagement {
  id: string;
  kicker: string;
  name: string;
  summary: string;
  items: string[];
  /**
   * Corner ribbon on the highlighted card. A description of the engagement,
   * never a ranking: the brief does not recommend one model over the other, so
   * the ribbon cannot say "recommended".
   */
  ribbon?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  /** Section of docs/brief-globin.md the answer comes from. Never rendered. */
  source: string;
}

export interface Content {
  /** BCP 47 tag for `<html lang>` and `og:locale`. */
  htmlLang: string;
  ogLocale: string;

  meta: {
    tagline: string;
    description: string;
  };

  nav: { label: string; href: string }[];

  actions: {
    primary: string;
    whatsapp: string;
    email: string;
    services: string;
    /** Brief §9 CTA, used where the reader is weighing an engagement. */
    quote: string;
    skipToContent: string;
    /** Visible label on the mobile trigger, and its accessible name. */
    menu: string;
    closeMenu: string;
    homeLabel: string;
  };

  hero: {
    kicker: { left: string; right: string };
    /**
     * The headline, pre-broken into lines. From 768px up each line is cut into
     * the hero panel as its own notch, and the notches only join cleanly when
     * every line is shorter than the one above it — so the breaks are part of
     * the copy, chosen per language, and must keep that order. Read together
     * they are the tagline the brief chose for the first version ("Tagline
     * elegida"), verbatim. The brief's §9 hero sentence was tried first and
     * replaced at the owner's request; it is still the standfirst's subject.
     */
    lines: string[];
    standfirst: string;
  };

  approach: {
    label: string;
    problem: string;
    answerLabel: string;
    solution: string;
    detail: string;
    promise: string;
    symptoms: string[];
  };

  services: {
    label: string;
    title: string;
    intro: string;
    items: Service[];
    /**
     * Alt text for the official store badges (StoreBadges.astro): each badge's
     * own wording in this language, exactly as its artwork reads.
     */
    stores: {
      appStore: string;
      googlePlay: string;
    };
  };

  differentiators: {
    label: string;
    title: string;
    intro: string;
    items: { title: string; body: string }[];
  };

  process: {
    label: string;
    title: string;
    intro: string;
    note: string;
    phases: Phase[];
  };

  engagements: {
    label: string;
    title: string;
    intro: string;
    note: string;
    items: Engagement[];
  };

  faq: {
    label: string;
    title: string;
    items: FaqItem[];
  };

  closing: {
    label: string;
    question: string;
    answer: string;
    channels: { whatsapp: string; email: string };
    coverage: string;
  };

  form: {
    kicker: string;
    name: string;
    namePlaceholder: string;
    company: string;
    companyOptional: string;
    need: string;
    needUnsure: string;
    needOther: string;
    message: string;
    messagePlaceholder: string;
    sendWhatsapp: string;
    sendEmail: string;
    privacy: string;
    noscript: string;
    /** Assembled into the message the client receives. */
    greeting: string;
    iAm: (name: string) => string;
    iAmFrom: (name: string, company: string) => string;
    interestedIn: string;
    emailSubject: string;
    prefilled: string;
  };

  footer: {
    navLabel: string;
    contactLabel: string;
    rights: string;
  };

  /** Brand attributes for the ticker, brief §10. */
  attributes: string[];

  language: {
    label: string;
    /** Shown on the switch for the *other* language. */
    switchTo: string;
  };
}
