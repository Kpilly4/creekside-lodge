# Classic booking drawer

The homepage and stay detail pages use the same Vaul bottom drawer. The homepage opens it from Reserve, Check Availability, Reserve Full House, and the booking bar's calendar icons. Each stay page opens the drawer in place with that stay selected. Date text in the bar accepts ISO dates and month names with an explicit year. It validates syntax, past dates, date order, and the 90-night limit. The drawer checks live availability and stay restrictions.

The fixed header contains Check Availability, the lodging tabs, the Guests dropdown, and Close. The active lodging tab has a mallard-green underline. Clear and Book sit side by side in the footer. The selected dates stay beneath the quote in the same footer. Editing check-in never inserts another row or shifts the dates under the guest?s finger.

The drawer, stay-page calendar and booking controls share one draft, calendar response, quote and checkout link. Opening a new detail page starts on that stay and keeps saved dates and party size. Switching tabs changes the booking selection in place. The page names the selected stay near Book. Closing, reopening or reloading the same page keeps that choice.

The draft contains the stay, date-only arrival and departure, and guest count. Each browser tab keeps its own draft in session storage under `creekside-booking-v2`. A switch to a different stay on a detail page belongs to that browser history entry. Reload, Back and Forward restore the switch for that visit. Opening a new link to the same property starts on the linked stay, even after leaving the site in the same tab. A tab with no record starts from the saved local storage preferences, including older v1 drafts. An empty or cleared tab stays empty on refresh even if another tab later saves dates.

Only guest edits and Clear update the shared preferences. Browsing another stay, reloading a tab or opening a checkout review leaves those preferences alone. Choosing the current property in either menu or the footer restores that property in the current tab and keeps the dates and party size. Clear removes the dates and the header badge. Stay pages retain the stay and party size. Saved selections do not hold inventory.

### Booking state and recovery

`BookingProvider` connects the controls and drawer to one selection. The booking modules under `src/lib/creekside/` separate the decisions that affect checkout.

- `booking-selection.ts` handles calendar clicks, explicit check-in and check-out edits, cancellation and disabled dates.
- `booking-storage.ts` restores the latest tab selection, including Clear, before checking a history fallback or shared preferences. Only the current detail page’s history entry can restore an explicit accommodation switch. If a write fails, the guest sees a warning. If storage also refuses to delete the previous value, the page discards the conflicting dates on reload.
- `booking-calendar.ts` treats missing, duplicate and invalid dates as unconfirmed. Daily stay limits override listing defaults. A missing daily limit falls back to the corresponding listing limit.
- `booking-validation.ts` checks listing identity, booking status, capacity, currency, markup, stay limits and price components. An invalid component blocks that quote. Separate charges are compared by amount, label, type and refund status when supplied. Order is immaterial and duplicate charges count.
- `booking-recovery.ts` reads booking links and builds safe return URLs. A review must supply the complete stay, dates and party. Invalid or expired reviews start without dates and never inherit an earlier quote. Booking parameters are consumed after restoration so refreshing keeps subsequent edits. Unrelated query parameters and the fragment remain intact.

## Booking data

- The provider modules retain the Canmore app's config, token coalescing, response parser, query conventions, calendar helper, and bounded 429 retry structure. Requests have timeouts and one token refresh after a 401. Price calculation has its own provider module.
- The allowlist in `src/lib/creekside/listings.ts` maps Full House to 632958, Suite A to 630972 and Suite B to 629965. The former second seasonal record was absent from the December 2026 active inventory. A 403 alone does not establish that a listing was deleted.
- Browsing calendars revalidate after 60 seconds and listing details after an hour. Quote and checkout requests recheck availability, capacity, currency and markup using fresh provider data. The calendar has a 12-second budget within an 18-second quote or checkout budget. Each pricing attempt gets a share of the time remaining across eligible listings. The last eligible listing can use all remaining time.
- The calendar gives guidance while guests choose dates. Every complete selection within the booking limits requests a fresh quote, even when a cached date or guest limit would rule it out. A late calendar response cannot cancel that quote. Guests can retry a refusal without changing the selection. Checkout verifies the stay again.
- A single listing must cover every night, departure and the entire party of 1–18 guests. A second eligible listing can supply a quote if the first cannot be priced. Missing, repeated or invalid calendar rows are unconfirmed. An isolated gap leaves confirmed restrictions and capacity intact elsewhere in the window. A missing alternative listing leaves its coverage unknown. A verified available night on another listing remains visible. A partial result can be retried, and a failed quote is retried with it. If no listing can verify the stay, checkout is blocked.
- Hostaway applies the minimum for the arrival date. Check availability and maximum nights on each occupied date. Check arrival and departure restrictions separately. Guests can leave on an occupied date when departure is permitted.
- Property photos and text prefer the current editorial record, then other records for the same stay, then local content. Cancellation policy lookups are isolated by stay. The listing ID, policy ID and refund rules must all be verifiable. A missing deadline or amount sends the guest to the terms at checkout. Fully verified stays still show their own terms.
- Book is disabled if the quote is malformed, lacks a usable reference or disagrees with the number of selected nights. A same-day arrival expires at Edmonton midnight, including when a guest returns to an idle tab. Nightly rates and totals use the currencies supplied with their respective prices. The guest can retry without losing the selection. Explicit provider refund terms take precedence. When the flag is absent, Creekside’s verified CAD 500 damage deposit is labelled refundable. Other charges without the flag use neutral wording.
- Book opens a new tab through `/api/booking/checkout`. The displayed quote reference is used only to detect changes. The server resolves the listing and price independently. A changed listing, total, currency or separate charge returns the guest to the booking drawer for review. A confirmed match redirects to the hosted checkout with `start`, `end` and `numberOfGuests`. Older tabs without a reference still undergo a fresh check. Old references with separate charges may prompt one new review when the comparison format changes. Invalid browser checkouts return to the drawer. API clients receive 422 for invalid dates.

## Interaction and accessibility

The drawer uses official shadcn/Vaul, Radix tabs/selects, and the shared shadcn Calendar backed by React DayPicker. It enables initial focus, restores the opening control on close, retains Escape and focus trapping, and limits dragging to Vaul's handle. Priced day buttons retain DayPicker's refs, keyboard handlers, selected states, and date labels. Range instructions, capacity errors and quote changes have live announcements. The prototype theme keyboard shortcuts are stopped inside the drawer. Reduced motion is respected.

Guests can try dates even when a stay looks unavailable. A booking requires one listing to cover the entire stay. Selecting a lone check-in again clears it. Choosing a known date after check-in sets or moves checkout in one click. Tapping the selected checkout clears only checkout. Choosing an earlier arrival starts a new stay.

With both dates selected, tapping check-in lets guests move it while keeping checkout fixed. The homepage date icons also edit one endpoint at a time. An edit keeps the opposite date fixed. Selecting the original date or closing the drawer cancels an unfinished edit. Book is disabled during an explicit edit. Invalid text removes stale dates from the draft. On a direct review link, Escape returns focus to Check Availability. Clear resets the draft and badge.

DayPicker is controlled through `selected` and `onSelect`. The booking rules use the trigger date to update the shared draft. The calendar and day-button components keep stable identities during preview updates so pointer and keyboard focus stay on the same cells.

When the drawer closes, the single-month calendar returns to the chosen arrival month. Guests can browse other months and use Dates to return to the selection. A bar on a date’s left edge means no check-in and a bar on its right means no check-out. The key appears only for restrictions shown in the current view. These markers describe the calendar response. The fresh quote still determines whether a complete stay can be booked.

At narrow widths or with larger text, the guest selector and lodging tabs use separate rows. The guest menu fits the space above or below its trigger. On short screens, the calendar and notices scroll independently so the booking actions stay within reach. The mobile booking bar gives the specific reason a quote is blocked.

Hovering previews a proposed stay with a dashed outline. The inline calendar shows the tentative night count. An invalid endpoint and any unavailable nights inside the stay turn red. The preview says “Unavailable” and leaves the selected dates and quote intact. Keyboard focus previews selectable dates. An occupied morning can still be a valid checkout and keeps the normal outline when the preceding nights meet the stay rules.

Muted nights are unavailable for overnight stays but can still be tried as dates. The quote service checks the whole selection and explains any refusal. Past dates, dates beyond the booking horizon and missing dates stay disabled. Selected endpoints remain editable. A refused quote leaves the dates visible with a warning and disables Book.

The layout uses two months from 768px and one below. The calendar loads both visible months even at the end of the booking window. On short screens, stacked warnings scroll independently so the booking controls stay within reach. The bar keeps four inputs together before falling back to two columns, with a full-width action on its own row between breakpoints.

## Verification

Run `npm test` with Node 24 for the rules, route handlers and pricing checks. For browser tests, install the Playwright Chromium binary with `npx playwright install chromium`, run `npm run build`, then `npm run test:booking-ui`. The browser suite uses a local production server on port 3775 with simulated booking responses. It does not create reservations.

For a cross-browser check, tap the first digit of a two-digit guest count with enlarged text and confirm that the selected accommodation is unchanged. At 568 × 320, scroll to 18 guests and select it. Tab from a calendar date through Clear, Details and Book in order. On a tablet, open the drawer, rotate to desktop width and press Escape. Focus should return to the visible Dates button. Check that Escape also collapses price details opened by touch.

For release verification, compare the guest-facing calendar, final total, separate damage deposit, dates, party size and checkout destination with the live Hostaway booking pages for all three stays. Include a stay where the minimum increases after arrival. Check that booking a suite and closing the drawer on the Full House page retains the suite. Stop before submitting any reservation.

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
- Live local API checks returned Suite A, Suite B and Full House quotes and verified the hosted handoff URLs with dates and guest parameters.
- Desktop visual check showed the bottom drawer, nightly prices, Suite A capacity warning, and orange saved-draft dot. Escape closed it and restored the date control's focus.
- Typed date tests cover ISO dates, displayed month-name dates, leap years, impossible dates, missing years, ambiguous numeric formats, and trailing text.
- Desktop and emulated mobile checks cover repeated date clicks, previews, and changing or cancelling a fixed-date edit. On Full House, the drawer opens without changing the page URL and Escape restores focus to Check Availability.
- Desktop verification confirmed that typing `2026-12-05` and tabbing normalized it to `Dec 5, 2026`. The separate calendar icon opened the drawer with that date selected. Clear removed the test date and saved badge, and Escape restored focus to the calendar icon.
