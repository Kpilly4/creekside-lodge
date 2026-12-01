"use client";

import { CalendarDays } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type BookingDateEntryProps = {
  id: string;
  label: string;
  value: string;
  error?: string;
  inputRef: Ref<HTMLInputElement>;
  onChange: (value: string) => void;
  onBlur: () => void;
  onOpenCalendar: () => void;
};

export function BookingDateEntry({ id, label, value, error, inputRef, onChange, onBlur, onOpenCalendar }: BookingDateEntryProps) {
  return <div className="min-w-0">
    <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
    <div className={cn("booking-date-entry flex h-12 min-w-0 items-center rounded-(--control-radius) border border-input bg-background pr-1 transition-shadow focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/50", error && "border-destructive")}>
      <Input ref={inputRef} id={id} name={id} type="text" value={value} placeholder="yyyy-mm-dd" autoComplete="off" spellCheck={false} aria-invalid={!!error} aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`} onChange={(event) => onChange(event.target.value)} onBlur={onBlur} className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 py-0 text-base shadow-none focus-visible:ring-0 md:text-base" />
      <Button type="button" variant="ghost" size="icon" className="size-10 shrink-0 rounded-(--control-radius) text-muted-foreground" aria-haspopup="dialog" aria-label={`Open ${label.toLowerCase()} availability calendar`} onClick={onOpenCalendar}>
        <CalendarDays aria-hidden="true" className="size-4" />
      </Button>
    </div>
    <span id={`${id}-hint`} className="sr-only">Enter a date in YYYY-MM-DD format, such as 2026-12-05, or use the calendar button.</span>
  </div>;
}
