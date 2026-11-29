import { z } from 'zod';

export const SANDBOX_COOKIE = 'mavvix_sandbox';
export const SESSION_SECONDS = 8 * 60 * 60;
export const MAX_WORKSPACE_BYTES = 32_768;
export const MAX_ITEMS = 12;

const shortText = z.string().trim().min(1).max(100);
const bodyText = z.string().trim().min(1).max(240);
const bilingual = (text: typeof shortText) => z.strictObject({ ar: text, en: text });
const status = z.enum(['new', 'review', 'closed']);

export const workspaceSchema = z.strictObject({
  brand: bilingual(shortText),
  mark: z.string().trim().min(1).max(8),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i),
  headline: bilingual(shortText),
  intro: bilingual(bodyText),
  sections: z.array(z.enum(['intro', 'catalog'])).length(2).refine(values => new Set(values).size === 2),
  showIntro: z.boolean(),
  showCatalog: z.boolean(),
  catalog: z.array(z.strictObject({
    id: z.uuid(),
    title: bilingual(shortText),
    description: bilingual(bodyText),
  })).max(MAX_ITEMS).refine(items => new Set(items.map(item => item.id)).size === items.length),
  requestStatuses: z.tuple([status, status, status]),
});

export const sandboxActionSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('open') }),
  z.strictObject({ action: z.literal('save'), revision: z.number().int().nonnegative(), workspace: workspaceSchema }),
  z.strictObject({ action: z.literal('reset'), revision: z.number().int().nonnegative() }),
]);

export type SandboxWorkspace = z.infer<typeof workspaceSchema>;
export type SandboxAction = z.infer<typeof sandboxActionSchema>;
export type SandboxSnapshot = { revision: number; workspace: SandboxWorkspace };
