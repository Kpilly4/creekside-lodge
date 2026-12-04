import type { ReactNode } from "react";
import Link from "next/link";
import { lodgeContact } from "@/lib/content/contact";

const link = "text-foreground underline underline-offset-4";

// `answer` is the plain text used for structured data; `body` replaces it on the page when the answer needs links.
export const faqs: readonly { question: string; answer: string; body?: ReactNode }[] = [
  {
    question: "What is the difference between Suite A, Suite B and the Full House?",
    answer:
      "Creekside Lodge in Canmore is one house with two self-contained suites, which can be booked separately or together as the Full House. Suite A is entered to the left of the driveway and is not on the creek side. Its balcony and the front of the home face downtown, with mountain views of the Three Sisters. It suits guests who want to be central and close to downtown. Suite B is on the creek side. Its side entry opens to the backyard and fire pit, and its balcony faces the creek. It has a pub and games room on the lower level, one bedroom on the main level, two bedrooms and a den on the top level, the rooftop hot tub, a larger dining area and three sofa beds, so it suits a larger group that wants shared spaces to gather in. When the suites are rented separately they do not connect. When one group rents the Full House, a door on the rooftop can be opened to join the suites at the hot tub, and everyone can enjoy the backyard.",
  },
  {
    question: "How many guests can stay?",
    answer: "Creekside Lodge sleeps up to 18 guests when booked as the Full House. Booked separately, Suite A sleeps up to 6 guests and Suite B sleeps up to 12.",
  },
  {
    question: "What are the check-in and check-out times?",
    answer:
      "Check-in at Creekside Lodge is at 4 pm and check-out is at 11 am. An early check-in or late check-out is sometimes possible, depending on cleaning and other guests’ bookings.",
  },
  {
    question: "Is there a minimum number of nights?",
    answer: "The minimum stay at Creekside Lodge changes with the season. It is generally two to three nights.",
  },
  {
    question: "Are pets allowed?",
    answer: "No. We love animals, but Creekside Lodge is pet-free at all times so that guests with severe allergies can stay comfortably.",
  },
  {
    question: "How many parking spaces are there?",
    answer: "Creekside Lodge has seven parking spaces on site: three for Suite A and four for Suite B.",
  },
  {
    question: "Is the rooftop hot tub open all year?",
    answer: "Yes. The rooftop hot tub at Creekside Lodge is open all year and is maintained regularly. It is available with Suite B and Full House bookings.",
  },
  {
    question: "Can we use the kayaks and the fire pit?",
    answer: "Yes. The kayaks and backyard fire pit at Creekside Lodge are reserved for guests renting Suite B or the Full House, and are used at guests’ own risk.",
  },
  {
    question: "How far is the lodge from Main Street, Banff and the ski hills?",
    answer:
      "Creekside Lodge is a few minutes’ walk from Main Street in downtown Canmore. By car, Banff is about 25 minutes, Mount Norquay 30 minutes, Banff Sunshine Village 40 minutes and Lake Louise 60 minutes.",
  },
  {
    question: "Can we host a wedding, party or other event?",
    answer: "Weddings, parties and other events at Creekside Lodge need to be discussed with the hosts and approved before you book. Contact us with the details of what you have in mind.",
  },
  {
    question: "Is the lodge suitable for guests who have difficulty with stairs?",
    answer:
      "Each suite at Creekside Lodge has several sets of stairs. Suite B has a primary bedroom with an ensuite on the main level (Bedroom 3), which is reached by only a few stairs at the front entry.",
  },
  {
    question: "How do I book, and what is the cancellation policy?",
    answer:
      "You can book Creekside Lodge on this site or through canmoreholidayrental.com, or find us on VRBO or Airbnb. You can also email us and we will walk you through it. We are on Instagram at canmorecreeksidelodge. The cancellation policy for direct bookings is on our Terms page. If you book through another platform, its cancellation terms apply.",
    body: (
      <>
        You can book Creekside Lodge on this site or through <a href="https://canmoreholidayrental.com" className={link}>canmoreholidayrental.com</a>, or find us on VRBO or Airbnb. You can also <a href={`mailto:${lodgeContact.email}`} className={link}>email us</a> and we will walk you through it. We are on Instagram at <a href="https://www.instagram.com/canmorecreeksidelodge" className={link}>canmorecreeksidelodge</a>. The cancellation policy for direct bookings is on our <Link href="/terms#cancellations" className={link}>Terms page</Link>. If you book through another platform, its cancellation terms apply.
      </>
    ),
  },
];
