"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { sourceSans, sourceSerif } from "@/lib/fonts";

type BookingDateFieldProps = {
  id: string;
  label: string;
  value: string;
  minDate: string;
  onChange: (value: string) => void;
};

export function BookingDateField({ id, label, value, minDate, onChange }: BookingDateFieldProps) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;
  const earliest = parseISO(minDate);

  return (
    <div className="min-w-0">
      <label id={`${id}-label`} htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-labelledby={`${id}-label ${id}-value`}
            className="mt-2 h-12 w-full min-w-0 justify-between gap-2 rounded-(--control-radius) border-input bg-background px-3 text-base font-normal text-foreground shadow-none hover:border-foreground hover:bg-background"
          >
            <span id={`${id}-value`} className="truncate">
              {selected ? format(selected, "MMM d, yyyy") : "yyyy-mm-dd"}
            </span>
            <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={8}
          aria-label={`${label} calendar`}
          onKeyDown={(event) => {
            // Keep the prototype's global arrow shortcuts out of the date grid.
            if (event.key.startsWith("Arrow")) event.stopPropagation();
          }}
          className={`${sourceSans.variable} ${sourceSerif.variable} v-classic booking-calendar w-auto max-w-[calc(100vw-1.5rem)] rounded-sm border-border bg-card p-0 font-[family-name:var(--text-font)] text-foreground shadow-sm motion-reduce:animate-none`}
        >
          <p id={`${id}-instructions`} className="sr-only">
            Use the arrow keys to move between dates. Press Enter to select a date, or Escape to close.
          </p>
          <Calendar
            mode="single"
            required
            aria-describedby={`${id}-instructions`}
            selected={selected}
            defaultMonth={selected && selected >= earliest ? selected : earliest}
            startMonth={earliest}
            disabled={{ before: earliest }}
            autoFocus
            onSelect={(date) => {
              if (!date) return;
              onChange(format(date, "yyyy-MM-dd"));
              setOpen(false);
            }}
            className="bg-transparent p-4 [--cell-size:clamp(2rem,8vw,2.5rem)] [&_button]:rounded-(--control-radius)"
            classNames={{
              caption_label: "font-[family-name:var(--display-font)] text-lg font-normal",
              weekday: "flex-1 text-xs font-medium text-muted-foreground",
              today: "rounded-sm bg-secondary text-secondary-foreground",
            }}
          />
        </PopoverContent>
      </Popover>
      <span role="status" className="sr-only">
        {selected ? `${label}: ${format(selected, "EEEE, MMMM d, yyyy")}` : ""}
      </span>
    </div>
  );
}
