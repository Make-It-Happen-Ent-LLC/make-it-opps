import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { marked, type Token } from 'marked';
import { journalFrontmatter, journalRelated } from './journal-schema.ts';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const maxFileBytes = 64 * 1024;
type JournalBlock =
  | { type: 'paragraph' | 'quote'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] };
type JournalSection = { heading: string; blocks: JournalBlock[] };
type JournalData = ReturnType<typeof journalFrontmatter.parse>;
export type JournalEntry = JournalData & {
  slug: string;
  href: string;
  relatedLabel: string;
  sections: JournalSection[];
};

function inlineText(tokens: Token[], slug: string): string {
  return tokens.map((token) => {
    // Text-only output: React escapes every string. Reject embedded HTML and
    // images; ordinary inline emphasis and links keep their visible label.
    if (token.type === 'html' || token.type === 'image') {
      throw new Error(`[Room Notes] ${slug}: unsupported inline Markdown (${token.type}).`);
    }
    if (token.type === 'br') return '\n';
    if ('tokens' in token && Array.isArray(token.tokens)) return inlineText(token.tokens, slug);
    return 'text' in token && typeof token.text === 'string' ? token.text : '';
  }).join('');
}

function splitSections(slug: string, markdown: string): JournalSection[] {
  const sections: JournalSection[] = [];
  for (const token of marked.lexer(markdown)) {
    if (token.type === 'space') continue;
    if (token.type === 'heading' && token.depth === 2) {
      const heading = inlineText(token.tokens, slug).trim();
      if (!heading) throw new Error(`[Room Notes] ${slug}: empty section heading.`);
      sections.push({ heading, blocks: [] });
      continue;
    }
    const section = sections.at(-1);
    if (!section) throw new Error(`[Room Notes] ${slug}: start the body with a level-two heading (##).`);
    if (token.type === 'paragraph') {
      section.blocks.push({ type: 'paragraph', text: inlineText(token.tokens, slug) });
    } else if (token.type === 'blockquote') {
      section.blocks.push({ type: 'quote', text: inlineText(token.tokens, slug) });
    } else if (token.type === 'list' && token.items.every((item: { tokens: Token[] }) => item.tokens.every((part) => ['text', 'paragraph', 'space'].includes(part.type)))) {
      section.blocks.push({ type: 'list', ordered: token.ordered, items: token.items.map((item: { tokens: Token[] }) => inlineText(item.tokens, slug).trim()) });
    } else {
      throw new Error(`[Room Notes] ${slug}: unsupported Markdown block (${token.type}).`);
    }
  }
  if (sections.length === 0 || sections.some(({ blocks }) => blocks.length === 0)) {
    throw new Error(`[Room Notes] ${slug}: each story section must have content.`);
  }
  return sections;
}

export function parseJournalEntry(slug: string, source: string): JournalEntry | undefined {
  if (!slugPattern.test(slug) || Buffer.byteLength(source) > maxFileBytes) {
    throw new Error('[Room Notes] Invalid article filename or size.');
  }
  const { data, content } = matter(source);
  // Do not validate, compile or emit drafts. Only an exact published status is
  // eligible; absent or unrecognized values fail closed.
  if (data.status !== 'published') return undefined;
  const parsed = journalFrontmatter.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`).join('; ');
    throw new Error(`[Room Notes] ${slug}: ${issues}`);
  }
  const item = parsed.data;
  const related = journalRelated[item.related];
  return { ...item, slug, href: related.href, relatedLabel: related.label, sections: splitSections(slug, content) };
}

export function readPublishedJournal(directory = join(process.cwd(), '.v0-cms', 'blog')): JournalEntry[] {
  return readdirSync(directory, { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith('.md') && slugPattern.test(file.name.slice(0, -3)))
    .flatMap((file) => {
      const entry = parseJournalEntry(file.name.slice(0, -3), readFileSync(join(directory, file.name), 'utf8'));
      return entry ? [entry] : [];
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug, 'en'));
}

export const findPublishedJournal = (slug: string) =>
  slugPattern.test(slug) ? readPublishedJournal().find((entry) => entry.slug === slug) : undefined;
