# Classic booking drawer

The homepage, Classic prototype (`/proto/listing?v=2`), and stay detail pages use the same Vaul bottom drawer. The homepage opens it from Reserve, Check Availability, Reserve Full House, and the booking bar's calendar icons. Each stay page opens the drawer in place with that stay selected. Date text in the bar accepts ISO dates and month names with an explicit year. It validates syntax, past dates, date order, and the 90-night limit. The drawer checks live availability and stay restrictions.

The fixed header contains Check Availability, the lodging tabs, the Guests dropdown, and Close. The active lodging tab has a mallard-green underline. Clear and Book sit side by side in the footer. While choosing checkout, the prompt and any prospective night count appear at the bottom right of the calendar area, above the footer.

The draft contains the stay, date-only arrival/departure, and guest count. User changes persist in local storage as `creekside-booking-v1`. Closing preserves the draft. Clear resets it and removes storage and the beak-orange header badge. Default selections alone do not create a badge. Saved selections are not held inventory.

## Booking data

- The provider modules retain the Canmore app's config, token coalescing, response parser, query conventions, calendar helper, and bounded 429 retry structure. Requests have timeouts and one token refresh after a 401. Price calculation has its own provider module.
- Creekside resolves only active allowlisted records: Suite A 630972, Suite B 629965, Full House OFF 632958 / PRIME 634226. Full House requires one seasonal record to cover the entire stay. Calendar records never join across variants.
- Browsing availability is cached for 60 seconds. Listing capacities and defaults are cached hourly. Quotes and checkout checks use uncached availability. Public responses contain sanitized calendar/pricing fields, never reservation records or API credentials.
- The guest selector and booking API accept 1 to 16 guests. A stay whose Hostaway capacity is lower remains browsable for larger groups, with a capacity warning and a disabled Book button. Saved counts of 17 or 18 migrate to 16 while preserving dates and the selected stay.
- The calendar uses exclusive checkout, daily minimum/maximum stay limits, and arrival/departure restrictions. Unknown or loading dates cannot be booked. Daily rates are indicative nightly CAD rates; Hostaway's priceDetails result supplies the complete total and separately identifies the damage deposit.
- Book opens a new tab through `/api/booking/checkout`. That route rechecks the complete stay and quote, then redirects to the allowlisted HolidayFuture listing with `start`, `end`, and `numberOfGuests`. Guests complete the reservation on the hosted checkout page.

## Interaction and accessibility

The drawer uses official shadcn/Vaul, Radix tabs/selects, and the shared shadcn Calendar backed by React DayPicker. It enables initial focus, restores the opening control on close, retains Escape and focus trapping, and limits dragging to Vaul's handle. Priced day buttons retain DayPicker's refs, keyboard handlers, selected states, and date labels. Range instructions, capacity errors and quote changes have live announcements. The prototype theme keyboard shortcuts are stopped inside the drawer. Reduced motion is respected.

After check-in, selecting any later date sets or moves checkout. Selecting checkout again clears only checkout. With both dates selected, activating check-in opens check-in editing and holds checkout fixed. Select a new date before checkout to confirm, or select the original check-in again to cancel. Book is disabled during check-in editing. Clear resets the draft and badge.

DayPicker is controlled through `selected` and `onSelect`. The booking rules use the trigger date to update the shared draft. The calendar and day-button components keep stable identities during preview updates so pointer and keyboard focus stay on the same cells.

Pointer movement and keyboard focus preview a proposed endpoint with a dashed outline and a night count. Unavailable dates within a selection or preview get red highlights. An invalid completed range stays selected and shows a footer warning, with Book disabled. Past dates, dates outside the booking horizon, and dates with no loaded calendar record are disabled apart from selected endpoints, which remain actionable. Checkout can fall on an occupied night if departure is permitted and the preceding nights are available.

The layout uses two months from 768px and one below, with independently scrollable content and a bounded quote footer. The bar keeps four inputs together before falling back to two columns, with a full-width action on its own row between breakpoints.

## Verification

### Hosted-checkout pricing parity

Hostaway's public `priceDetails` calculator defaults to rates without the booking
website markup. The server now reads the selected listing's current
`bookingEngineMarkup` and passes it as the calculator's `markup` parameter.
Calendar nightly prices use the same listing setting, rounded to cents. No
percentage is hard-coded, and the quote total, discounts, fees and taxes still
come from Hostaway rather than local arithmetic.

Regression verified against Full House listing 632958, December 1–12, 2026,
12 guests: the unmarked API quote was CAD 16,511.89. With the listing's configured
1.07 markup, both our quote and hosted checkout return CAD 17,618.11, comprising
17,893.50 base rate, -1,789.35 weekly discount, 675 cleaning and 838.96 GST. The
CAD 500 refundable damage deposit is separate. Regression tests cover the
configured markup and listings with no markup.

Primary reference: [Hostaway Calculate reservation price](https://api.hostaway.com/documentation),
which documents the `markup` parameter for `calendar/priceDetails`.

- TypeScript and production build passed.
- Booking, date-entry, and pricing tests passed, covering stored drafts, daylight-saving boundaries, exclusive checkout, stay restrictions, seasonal listings, endpoint edits, loading states, and pricing markup.
- Live local API checks returned Suite A and PRIME Full House quotes, rejected excess guests and arbitrary listing IDs, and returned correct revalidated handoff URLs with dates and guest parameters.
- Desktop visual check showed the bottom drawer, nightly prices, Suite A capacity warning, and orange saved-draft dot. Escape closed it and restored the date control's focus.
- Typed date tests cover ISO dates, displayed month-name dates, leap years, impossible dates, missing years, ambiguous numeric formats, and trailing text.
- Desktop and emulated mobile checks covered changing checkout in one click, previewing unavailable nights, and changing or cancelling check-in while keeping checkout fixed. On Full House, the drawer opened without changing the page URL and Escape restored focus to Check Availability.
- Desktop verification confirmed that typing `2026-12-05` and tabbing normalized it to `Dec 5, 2026`. The separate calendar icon opened the drawer with that date selected. Clear removed the test date and saved badge, and Escape restored focus to the calendar icon.
