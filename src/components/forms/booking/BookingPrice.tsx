import type { Ref } from "react";
import { ArrowUpRight, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollapsibleTrigger } from "@/components/ui/collapsible";
import { stayNames, type BookingQuote, type StayKey } from "@/lib/creekside/booking-rules";
import { bookingMoney, bookingNightsLabel } from "./booking-format";

export function BookButton({ stay, checkout }: { stay: StayKey; checkout?: string }) {
  const className = "classic-button h-11 gap-1.5 rounded-(--control-radius) px-3 shadow-none sm:h-12 sm:px-4";
  if (!checkout) return <Button className={className} disabled>Book <ArrowUpRight aria-hidden="true" /></Button>;
  // WebKit can skip links with an implicit tab index inside the drawer.
  return <Button asChild className={className}>
    <a href={checkout} tabIndex={0} target="_blank" rel="noopener noreferrer">Book <ArrowUpRight aria-hidden="true" /><span className="sr-only"> {stayNames[stay]} (opens in a new tab)</span></a>
  </Button>;
}

export function PriceDetailsButton({ disabled, buttonRef }: { disabled: boolean; buttonRef: Ref<HTMLButtonElement> }) {
  return <CollapsibleTrigger asChild>
    <Button ref={buttonRef} variant="outline" disabled={disabled} className="h-11 gap-1 rounded-(--control-radius) border-border bg-transparent px-2 text-xs shadow-none data-[state=open]:[&_svg]:rotate-180 min-[380px]:px-3 sm:h-12 sm:text-sm">
      Details <ChevronUp aria-hidden="true" className="hidden size-3 min-[380px]:block" />
    </Button>
  </CollapsibleTrigger>;
}

export function BookingTotal({ quote }: { quote: BookingQuote }) {
  return <>
    <span className="mr-1.5 font-[family-name:var(--display-font)] text-base text-foreground tabular-nums min-[380px]:text-lg min-[410px]:text-xl">{bookingMoney(quote.total, quote.currency)}</span>
    <span className="whitespace-nowrap">{bookingNightsLabel(quote.nights)}</span>
  </>;
}

// Hostaway's hosted Creekside checkout confirms this policy even when the
// price calculator omits the flag. Explicit terms always take precedence.
const creeksideDamageDeposit = { currency: "CAD", total: 500 };

function separateChargeLabel(label: string, currency: string, total: number, refundable?: boolean) {
  if (refundable === false) return `${label} (non-refundable, separate)`;
  const knownDeposit = currency === creeksideDamageDeposit.currency && total === creeksideDamageDeposit.total;
  if (label.toLowerCase() === "damage deposit" && (refundable || knownDeposit)) return "Refundable damage deposit";
  return refundable ? `${label} (refundable, separate)` : `${label} (separate)`;
}

export function PriceBreakdown({ quote }: { quote: BookingQuote }) {
  const rows = quote.components.map((item, index) => {
    const label = item.title === "Base rate" ? bookingNightsLabel(quote.nights) : item.title;
    return { ...item, label, key: `${item.title}-${index}` };
  });
  return <dl className="space-y-2 text-sm">
    {rows.filter((item) => item.included).map((item) => <div key={item.key} className="flex justify-between gap-3">
      <dt>{item.label}</dt>
      <dd className="shrink-0 tabular-nums">{bookingMoney(item.total, quote.currency)}</dd>
    </div>)}
    <div className="flex items-baseline justify-between gap-3 border-t border-border pt-4 text-base">
      <dt>Total <span className="text-xs text-muted-foreground">{quote.currency}</span></dt>
      <dd className="shrink-0 font-[family-name:var(--display-font)] text-3xl tabular-nums">{bookingMoney(quote.total, quote.currency)}</dd>
    </div>
    {rows.filter((item) => !item.included).map((item) => <div key={item.key} className="flex justify-between gap-3 text-muted-foreground">
      <dt>{separateChargeLabel(item.label, quote.currency, item.total, item.refundable)}</dt>
      <dd className="shrink-0 tabular-nums">{bookingMoney(item.total, quote.currency)}</dd>
    </div>)}
  </dl>;
}
