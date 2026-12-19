import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { homePath } from "@/lib/routes";

export default async function NotFound() {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <main id="main" className="grid min-h-dvh place-items-center p-[var(--gap)]">
      <div className="panel w-full max-w-xl p-10">
        <p className="eyebrow">404</p>
        <h1 className="font-display mt-4 text-5xl">{dict.notFound.title}</h1>
        <Link href={homePath(locale)} className="eyebrow mt-8 inline-flex text-fg hover:text-signal">
          ← {dict.notFound.back}
        </Link>
      </div>
    </main>
  );
}
