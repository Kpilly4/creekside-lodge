import Link from "next/link";
import { faqReady } from "@/app/(information)/faq/content";
import { stayOptions } from "@/lib/content/stays";
import { cn } from "@/lib/utils";

const siteLinks = [
  ...(faqReady ? ([["/faq", "FAQ"]] as const) : []),
  ["/terms", "Terms"],
  ["/privacy", "Privacy"],
  ["/location", "Location"],
  ["/contact", "Contact"],
] as const;

type LodgeFooterProps = {
  className?: string;
  currentStay?: (typeof stayOptions)[number]["value"];
};

const linkStyle = "inline-flex min-h-11 items-center underline-offset-4 hover:underline aria-[current=page]:underline";

export function LodgeFooter({ className, currentStay }: LodgeFooterProps) {
  return (
    <footer className={cn("bg-footer text-footer-foreground [--focus-color:var(--footer-foreground)]", className)}>
      <div className="page-gutter mx-auto grid max-w-[100rem] gap-x-6 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <Link href="/" className="eyebrow inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            Canmore Creekside Lodge
          </Link>
          <nav aria-label="Lodging options">
            <ul className="flex flex-wrap gap-x-5 text-sm">
              {stayOptions.map(({ value, name }) => (
                <li key={value}>
                  <Link href={`/stays/${value}`} aria-current={value === currentStay ? "page" : undefined} className={linkStyle}>
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <nav aria-label="Site information">
          <ul className="flex flex-wrap justify-end gap-x-5 text-sm text-footer-foreground/80">
            {siteLinks.map(([href, label]) => (
              <li key={href}><Link href={href} className={linkStyle}>{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
