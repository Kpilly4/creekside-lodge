// Set to true once every answer below is real. Until then the page is hidden
// from search engines and left out of the footer, sitemap, llms.txt and
// structured data.
export const faqReady = false;

const placeholder =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.";

export const faqs: readonly { question: string; answer: string }[] = [
  { question: "What is the difference between Suite A, Suite B and the Full House?", answer: placeholder },
  { question: "How many guests can stay?", answer: placeholder },
  { question: "What are the check-in and check-out times?", answer: placeholder },
  { question: "Is there a minimum number of nights?", answer: placeholder },
  { question: "Are pets allowed?", answer: placeholder },
  { question: "How many parking spaces are there?", answer: placeholder },
  { question: "Is the rooftop hot tub open all year?", answer: placeholder },
  { question: "Can we use the kayaks and the fire pit?", answer: placeholder },
  { question: "How far is the lodge from Main Street, Banff and the ski hills?", answer: placeholder },
  { question: "Can we host a wedding, party or other event?", answer: placeholder },
  { question: "Is the lodge suitable for guests who have difficulty with stairs?", answer: placeholder },
  { question: "How do I book, and what is the cancellation policy?", answer: placeholder },
];
