/**
 * Details the privacy policy and terms depend on. Fill these in before launch: while any is
 * null, the Privacy and Terms pages show a "draft" notice and placeholders instead of the value.
 * Have both documents reviewed by a lawyer before publishing.
 */
export const LEGAL = {
  /** The person or company that publishes CalDoc and is responsible for personal data (the "data controller"). */
  publisher: null as string | null,
  /** A public address for privacy and support questions, e.g. support@ on CalDoc's own domain. */
  contactEmail: null as string | null,
  /** The country whose law governs the terms: usually where the publisher is based. */
  governingLaw: null as string | null,
  /**
   * Companies that store or process data for CalDoc, and what for. Update when the accounts and
   * feedback backend is chosen (e.g. Supabase) and if the website moves (e.g. to Cloudflare).
   */
  processors: [
    { name: 'Vercel', purpose: 'hosting the CalDoc website' },
    { name: null as string | null, purpose: 'storing accounts and feedback' },
  ],
  /** How long feedback is kept; a decision for the publisher. */
  feedbackRetention: '24 months',
  lastUpdated: '10 December 2026',
};

/** True once every detail above has been filled in. */
export const legalDetailsComplete = () =>
  Boolean(LEGAL.publisher && LEGAL.contactEmail && LEGAL.governingLaw && LEGAL.processors.every(p => p.name));

/** A value, or a visible placeholder while it is still to be decided. */
export const orPlaceholder = (value: string | null, what: string) => value ?? `[${what} to be confirmed]`;
