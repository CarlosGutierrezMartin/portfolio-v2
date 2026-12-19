import { access, mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findMissingTranslations, getCollection } from "./loader";
import { collections, type CollectionName } from "./schema";

const names = Object.keys(collections) as CollectionName[];

describe("repository content", () => {
  it.each(names)("%s parses in every locale", async (collection) => {
    for (const locale of ["es", "en"] as const) {
      await expect(getCollection(collection, locale, { includeDrafts: true })).resolves.toBeDefined();
    }
  });

  it.each(names)("%s has every entry in both languages", async (collection) => {
    expect(await findMissingTranslations(collection)).toEqual([]);
  });

  it("points every local video, poster and cover at a file in public/", async () => {
    for (const locale of ["es", "en"] as const) {
      const projects = await getCollection("projects", locale, { includeDrafts: true });
      const files = projects.flatMap(({ data }) => [data.video?.src, data.video?.poster, data.cover?.src]).filter((f): f is string => !!f?.startsWith("/"));
      for (const file of files) {
        await expect(access(path.join(process.cwd(), "public", file)), file).resolves.toBeUndefined();
      }
    }
  });
});

describe("getCollection", () => {
  async function fixture(files: Record<string, string>) {
    const root = await mkdtemp(path.join(tmpdir(), "content-"));
    await mkdir(path.join(root, "experience"));
    for (const [name, body] of Object.entries(files)) {
      await writeFile(path.join(root, "experience", name), body);
    }
    return root;
  }

  const entry = (order: number, extra = "") => `---
title: Role ${order}
summary: Something
order: ${order}
company: Acme
role: Engineer
location: Madrid
start: 2024
${extra}
---
Body`;

  it("sorts by order and hides drafts unless asked", async () => {
    const root = await fixture({
      "b.es.mdx": entry(2),
      "a.es.mdx": entry(1),
      "c.es.mdx": entry(0, "draft: true"),
    });

    const published = await getCollection("experience", "es", { root, includeDrafts: false });
    expect(published.map((e) => e.slug)).toEqual(["a", "b"]);
    expect(published[0].data.start).toBe("2024");

    const all = await getCollection("experience", "es", { root, includeDrafts: true });
    expect(all.map((e) => e.slug)).toEqual(["c", "a", "b"]);
  });

  it("names the file and field when frontmatter is invalid", async () => {
    const root = await fixture({ "broken.es.mdx": "---\ntitle: Missing fields\n---\n" });
    await expect(getCollection("experience", "es", { root })).rejects.toThrow(/broken\.es\.mdx.*\n.*summary/);
  });

  it("names the file when the YAML itself is broken", async () => {
    const root = await fixture({ "colon.es.mdx": "---\ntitle: Data: the sequel\n---\n" });
    await expect(getCollection("experience", "es", { root })).rejects.toThrow(/colon\.es\.mdx has invalid YAML/);
  });

  it("rejects badly named files", async () => {
    const root = await fixture({ "Bad Name.mdx": entry(1) });
    await expect(getCollection("experience", "es", { root })).rejects.toThrow(/<slug>\.<locale>\.mdx/);
  });

  it("reports missing translations", async () => {
    const root = await fixture({ "only-es.es.mdx": entry(1) });
    expect(await findMissingTranslations("experience", root)).toEqual([{ slug: "only-es", locale: "en" }]);
  });
});
