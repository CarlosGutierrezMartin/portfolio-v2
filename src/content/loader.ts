import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { locales, type Locale } from "@/i18n/config";
import { collections, type CollectionData, type CollectionName } from "./schema";

/*
 * Content lives in content/<collection>/<slug>.<locale>.mdx.
 * Frontmatter is validated against the collection schema, so a typo breaks the build
 * instead of shipping a broken page.
 */

export type Entry<C extends CollectionName> = {
  slug: string;
  locale: Locale;
  data: CollectionData<C>;
  body: string;
};

type LoadOptions = { root?: string; includeDrafts?: boolean };

const defaultRoot = path.join(process.cwd(), "content");
const fileName = /^(?<slug>[a-z0-9-]+)\.(?<locale>[a-z]{2})\.mdx$/;

export async function getCollection<C extends CollectionName>(
  collection: C,
  locale: Locale,
  { root = defaultRoot, includeDrafts = process.env.NODE_ENV !== "production" }: LoadOptions = {},
): Promise<Entry<C>[]> {
  const entries = await readAll(collection, root);
  return entries
    .filter((entry) => entry.locale === locale && (includeDrafts || !entry.data.draft))
    .sort((a, b) => a.data.order - b.data.order || a.slug.localeCompare(b.slug));
}

export async function getEntry<C extends CollectionName>(
  collection: C,
  locale: Locale,
  slug: string,
  options?: LoadOptions,
): Promise<Entry<C> | undefined> {
  const entries = await getCollection(collection, locale, options);
  return entries.find((entry) => entry.slug === slug);
}

/** Slugs that exist in one language but not in the other. */
export async function findMissingTranslations(collection: CollectionName, root = defaultRoot) {
  const entries = await readAll(collection, root);
  const slugs = new Set(entries.map((entry) => entry.slug));
  return [...slugs].flatMap((slug) =>
    locales
      .filter((locale) => !entries.some((entry) => entry.slug === slug && entry.locale === locale))
      .map((locale) => ({ slug, locale })),
  );
}

async function readAll<C extends CollectionName>(collection: C, root: string): Promise<Entry<C>[]> {
  const dir = path.join(root, collection);
  const files = (await readdir(dir).catch(() => [])).filter((file) => file.endsWith(".mdx"));

  return Promise.all(
    files.map(async (file) => {
      const match = fileName.exec(file);
      if (!match?.groups) {
        throw new Error(`${collection}/${file}: name it <slug>.<locale>.mdx (lowercase, hyphens)`);
      }
      const { slug, locale } = match.groups;
      if (!locales.includes(locale as Locale)) {
        throw new Error(`${collection}/${file}: unknown locale "${locale}"`);
      }

      const raw = await readFile(path.join(dir, file), "utf8");
      let parsedFile: matter.GrayMatterFile<string>;
      try {
        parsedFile = matter(raw);
      } catch (error) {
        throw new Error(`${collection}/${file} has invalid YAML: ${(error as Error).message}`);
      }
      const { data, content } = parsedFile;
      const parsed = collections[collection].safeParse(data);
      if (!parsed.success) {
        const issues = parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`);
        throw new Error(`${collection}/${file} has invalid frontmatter:\n  ${issues.join("\n  ")}`);
      }

      return { slug, locale: locale as Locale, data: parsed.data as CollectionData<C>, body: content };
    }),
  );
}
