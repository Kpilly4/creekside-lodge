# Booking drawer design review

Research only, 2026-11-24. No booking UI or integration implementation was performed for this review. Sibling project inspection was read-only; no API calls were needed in this review.

## Calendar references inspected

| Project | Actual component | Foundation | Useful parts |
| --- | --- | --- | --- |
| Stable Stats | `src/components/dialog-date-range.tsx` | Radix Dialog and shadcn Calendar wrapping React DayPicker 9.5.0 | Controlled range and month, two-month layout, independent scrolling body, fixed header/footer, draft vs committed range |
| AD Tracker | `src/components/date-range-picker.tsx` | Base UI Dialog/Button with shadcn base-nova Calendar wrapping React DayPicker 10.0.2 | Cleaner small RangeEditor boundary, date-only conversion helpers, explicit accessible field names, scroll containment, persistent action footer |
| Creekside today | `src/components/forms/BookingDateField.tsx` | Radix Popover and shadcn Calendar wrapping React DayPicker 10.0.2 | Keep current Radix components and generated day-button ref/keyboard behavior; consolidate separate popovers into one booking drawer |

AD Tracker explicitly describes its workflow as the Stable Stats dialog workflow, restyled for that app. These are two implementations of the same underlying interaction family, not two unrelated calendar engines.

## Exact source references

The Stable Stats paths below are relative to that repository.

- `src/components/dialog-date-range.tsx:142`: composed dialog, date fields, presets and actions. Calendar configuration at line 222 uses range mode, autoFocus, controlled month, two months and no booking constraints.
- `src/hooks/use-date-range-dialog-state.ts:46`: external synchronization; lines 84–112 separate Apply from Cancel/dismiss restoration.
- `src/components/ui/calendar.tsx:9`: forwards DayPicker props and replaces only the Chevron. Responsive months at line 21; 32–40px cells at line 40.
- `src/components/dialog-custom.tsx:89`: constrained viewport height; line 106 provides the scrolling body with fixed header/footer.
- `src/components/date-input2.tsx:100`: custom key handling can prevent Escape. Inputs at lines 191, 210 and 229 lack explicit accessible labels. Do not copy unchanged.
- `src/components/date-range-picker2.tsx`: no importer found under src. Its separate `calendar2.tsx` has older customization and unlabeled replacement navigation. Do not select this unused version as the reference.

The AD Tracker paths below are relative to that repository.

- `src/components/date-range-picker.tsx:24`: actual picker; line 57 keeps draft state in RangeEditor, lines 72–107 separate scrolling body from footer, line 99 renders two months. Manual fields are labeled.
- `src/components/date-range-picker.tsx:112`: Apply permits a start-only range and substitutes the same date for departure. This is inclusive reporting logic, not a valid overnight stay.
- `src/components/ui/calendar.tsx:192`: creates a day focus ref and effect, but the Button at line 198 does not receive that ref. Do not reproduce that focus defect.
- `src/lib/reporting/date-range.ts:32`: useful date-only conversion patterns; reporting range semantics themselves are inclusive and should not be reused as booking nights.
- `src/components/ui/dialog.tsx:4` and `button.tsx:1`: Base UI wrappers. Do not introduce them into this repository's Radix-based shadcn setup.
- `tests/reporting-ui.test.tsx:16`: covers staged edits, presets and actions, not full screen-reader or calendar keyboard verification.

## Proposed experience for agreement

- Use the official Radix-configured shadcn Drawer, backed by Vaul, on desktop and mobile. Recommend bottom entry on both, with a wide centered content area on desktop and nearly full-screen height on phones. Direction remains a user decision.
- Drawer header: accessible title, visible Close, and Full House / Suite A / Suite B tabs. No reporting presets.
- Date area: editable check-in/check-out, guest selection, two adjacent months on desktop and one month on mobile. Larger day cells than either reporting picker to fit a date and nightly CAD rate.
- Quote below the calendar: dates, nights, guests, accommodation, cleaning, taxes, total and any separately treated deposit. Hostaway inclusion flags govern totals.
- Persistent footer provides the final total/status and Continue To Booking, explicitly opening the selected Hostaway listing in a new tab.
- One shared booking state seeds from the availability bar or stay page. Check-in/check-out controls should open the same drawer focused on the relevant selection step, rather than another nested calendar popup.
- Preserve dates when changing stay tabs where possible, but immediately invalidate the old quote. Revalidate the complete range and guest capacity; do not silently change dates or reduce party size.
- Recommend automatic quoting after a complete valid range/guest selection, with no extra Apply step. Show a loading state, never an older stay's total. Whether closing keeps edits or discards them is still a user decision; preserving unfinished selection is recommended.
- Month changes load only the visible calendar window and a small useful buffer. Do not load the entire Canmore portfolio or request all listing calendars for every interaction.
- Unavailable nights, arrival-only restrictions, departure-only restrictions and unknown/loading days are distinct states. Checkout is exclusive from occupied nights. Do not permanently disable a date that may be a valid departure.
- Full House remains one public option. Resolve OFF/PRIME candidates for the complete range. Do not join separate variants into one fictitious quote or route to a different listing than the one priced.

## Hostaway abstractions to preserve

The existing `canmore-holiday-rentals/lib/hostaway/` structure is worth retaining. Port and adapt its configuration, token lifecycle, request wrapper, query conventions, error/response parser, listing retrieval, normalization and calendar retrieval. Keep booking URL construction separate. Preserve small named helpers and provider-independent page models; do not move provider parsing into React components.

Add Creekside domain logic around those modules rather than rebuilding the client:

- `src/lib/hostaway/`: provider transport, types, mapping, listing/calendar/price calls and typed errors.
- `src/lib/creekside/`: approved stay-key mapping, Full House candidate resolution, whole-stay validation and booking-result assembly.
- `src/components/forms/booking/`: Vaul drawer, accessible calendar presentation, stay tabs and quote view. Keep state/request orchestration beside this feature unless actually reused.

Bring only relevant modules. Portfolio pagination/count/search/category/tag orchestration is not needed at runtime for this app. Retain useful normalization functions rather than simplifying away photo order, guest captions, room/bed distinctions and booking URL handling.

## Changes to discuss before implementation

1. The existing search fails open on calendar errors (`canmore-holiday-rentals/app/api/hostaway/listings/route.ts:141`). For this explicit booking check, report unable to confirm and disable Continue; do not label the stay available.
2. `lib/hostaway/calendar.ts:55` checks occupied nights, but not daily minimum/maximum stays or arrival/departure restrictions. Add a booking rule layer shared by browser guidance and authoritative server validation.
3. The source has no real quote integration. Add a dedicated priceDetails function to its provider layer and use the endpoint already verified in the API research. Listing base price or summed day labels cannot substitute for the final total.
4. Keep the source's token coalescing and bounded 429 retries; add request timeouts, cancellation/stale-response protection in the UI, and a bounded token-refresh path on 401. Do not blindly retry reservation/payment mutations.
5. Keep listing content caching separate from booking-critical availability and quotes. Start with hourly content, short-lived browsing calendars and an uncached final check. Check Next 16 behavior rather than copying cache assumptions unchanged.
6. The source includes account-specific booking hostname rewriting and video-engine slug defaults. Make those explicit configuration for the same account, not hidden generic behavior.
7. Use a server-owned allowlist. The public app sends a stay key and dates, not an arbitrary Hostaway listing ID. Return only public availability/pricing fields, never reservation records or raw provider payloads.
8. Store stay dates as calendar dates in the property's America/Edmonton context. Keep them separate from timestamps and browser timezone conversions.

## Decisions still needed

- Bottom drawer on desktop too, or right-side Vaul on desktop? Recommendation: bottom for enough calendar width.
- Should closing preserve the current unfinished selection? Recommendation: yes, with an explicit Clear Dates action.
- Confirm OFF/PRIME are the intended seasonal records to resolve behind Full House, including the intended response to a stay spanning booking periods.
- Use current Hostaway guest capacities (Full House 18, Suite B 12), or deliberate site caps (currently Full House 16, Suite B 10)? Suite A is 6 either way. API bedroom and actual bed counts must stay distinct.

## Accessibility and verification requirements

Use Vaul/Radix focus management, title/description, Escape and a visible close control. Prefer dragging from the handle only so calendar interaction does not accidentally move the drawer. Preserve DayPicker refs, event handlers, tab indexes, selected states and full-date labels when adding nightly prices. Announce check-in/check-out instructions, minimum-night constraints and quote updates without re-announcing the entire calendar. Disabled dates need explanations that are not available only through pointer hover. Keep footer content reachable at zoom and with the mobile keyboard open; respect reduced motion.

Before calling it complete: keyboard-only range selection and month navigation, Escape/focus return, real screen-reader verification, zoom/reflow, 320px/phone/tablet/desktop layouts, unavailable and cross-period ranges, variable minimum nights, provider failure and out-of-order quote responses, and handoff URL correctness.

Official references: [shadcn Radix Drawer](https://ui.shadcn.com/docs/components/radix/drawer), [Vaul API](https://vaul.emilkowal.ski/api), [DayPicker custom component guidance](https://daypicker.dev/guides/custom-components). Live Hostaway findings and exact listing mapping are in [hostaway-integration-research.md](./hostaway-integration-research.md).
