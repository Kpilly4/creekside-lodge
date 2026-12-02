import type { Ref } from "react";
import { ArrowUpRight, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollapsibleTrigger } from "@/components/ui/collapsible";
import type { BookingQuote } from "@/lib/creekside/booking-rules";
import { bookingMoney, bookingNightsLabel } from "./booking-format";

export function BookButton({ checkout }: { checkout?: string }) {
  const className = "classic-button h-11 gap-1.5 rounded-(--control-radius) px-3 shadow-none sm:h-12 sm:px-4";
  if (!checkout) return <Button className={className} disabled>Book <ArrowUpRight aria-hidden="true" /></Button>;
  return <Button asChild className={className}>
    <a href={checkout} target="_blank" rel="noopener noreferrer">Book <ArrowUpRight aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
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
    <span className="mr-1.5 font-[family-name:var(--display-font)] text-base text-foreground tabular-nums min-[380px]:text-xl">{bookingMoney(quote.total, quote.currency)}</span>
    {bookingNightsLabel(quote.nights)}
  </>;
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
      <dt>{item.label.toLowerCase() === "damage deposit" ? "Refundable damage deposit" : `${item.label} (separate)`}</dt>
      <dd className="shrink-0 tabular-nums">{bookingMoney(item.total, quote.currency)}</dd>
    </div>)}
  </dl>;
}
