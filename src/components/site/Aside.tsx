import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { contactLinks } from "@/lib/contact";
import { homePath, sectionHref, sectionIds } from "@/lib/routes";

type Base = { locale: Locale; dict: Dictionary; alternate: string };

// The fixed column on the left: who, what and where, in spec-sheet rows.
function Frame({ locale, dict, alternate, children, footer }: Base & { children: React.ReactNode; footer?: React.ReactNode }) {
  const other: Locale = locale === "es" ? "en" : "es";
  return (
    <div className="panel flex h-full flex-col p-[var(--pad)]">
      <div className="flex items-center justify-between">
        <Link href={homePath(locale)} className="flex items-center gap-2.5 text-[13px] font-semibold" aria-label={dict.nav.home}>
          <span aria-hidden className="grid size-7 place-items-center rounded-[7px] bg-fg font-mono text-[10.5px] font-semibold text-canvas">
            CG
          </span>
        </Link>
        <a
          href={alternate}
          hrefLang={other}
          lang={other}
          className="eyebrow rounded-key px-2 py-1 transition-colors hover:text-fg"
          aria-label={dict.nav.switchTo}
        >
          <span className={locale === "en" ? "text-fg" : ""}>EN</span> · <span className={locale === "es" ? "text-fg" : ""}>ES</span>
        </a>
      </div>
      {children}
      {footer && <div className="mt-auto hidden pt-10 lg:block">{footer}</div>}
    </div>
  );
}

function Specs({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="mt-8 border-b border-line">
      {rows.map((row) => (
        <div key={row.label} className="spec">
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// The index at the foot of the column: the same numbers as the keyboard.
function Index({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <nav aria-label={dict.nav.label}>
      <ol className="grid grid-cols-2 gap-x-6">
        {sectionIds.map((id, i) => (
          <li key={id}>
            <a href={sectionHref(locale, id)} className="group flex items-baseline gap-3 border-t border-line py-2 text-[13px]">
              <span className="font-mono text-[11px] text-fg-muted">{i + 1}</span>
              <span className="transition-colors group-hover:text-signal">{dict.nav[id]}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function HomeAside({ locale, dict, alternate, name }: Base & { name: string }) {
  const [first, ...rest] = name.split(" ");
  return (
    <Frame locale={locale} dict={dict} alternate={alternate} footer={<Index locale={locale} dict={dict} />}>
      <p className="font-display mt-12 text-[clamp(40px,4vw,60px)] leading-[0.95] lg:mt-16">
        {first}
        <br />
        <span className="text-fg-muted">{rest.join(" ")}</span>
      </p>
      <Specs
        rows={[
          { label: dict.profile.rows.profile, value: dict.profile.headline },
          { label: dict.profile.rows.base, value: dict.profile.base },
          { label: dict.profile.rows.focus, value: dict.profile.focus },
          {
            label: dict.profile.rows.contact,
            value: (
              <span className="flex flex-wrap gap-x-4 gap-y-1">
                {contactLinks.map((link) => (
                  <a key={link.key} href={link.href} target={link.key === "email" ? undefined : "_blank"} rel="noreferrer" className="underline decoration-line underline-offset-4 transition-colors hover:text-signal hover:decoration-signal">
                    {dict.contact[link.key]}
                  </a>
                ))}
              </span>
            ),
          },
        ]}
      />
    </Frame>
  );
}

type CaseAsideProps = Base & {
  title: string;
  kicker?: string;
  rows: { label: string; value: React.ReactNode }[];
  footer: React.ReactNode;
};

export function CaseAside({ locale, dict, alternate, title, kicker, rows, footer }: CaseAsideProps) {
  return (
    <Frame locale={locale} dict={dict} alternate={alternate} footer={footer}>
      <Link href={sectionHref(locale, "work")} className="eyebrow mt-10 inline-flex w-fit items-center gap-2 transition-colors hover:text-fg">
        <span aria-hidden>←</span> {dict.case.back}
      </Link>
      {kicker && <p className="eyebrow mt-8">{kicker}</p>}
      <h1 className="font-display mt-3 text-[clamp(44px,4.6vw,72px)] leading-[0.92]">{title}</h1>
      <Specs rows={rows} />
    </Frame>
  );
}
