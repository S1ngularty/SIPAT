/**
 * Public website content.
 *
 * Copy and image paths are placeholders — replace the files in `public/images/`
 * and update the strings below as the real content becomes available.
 */

export type NavLink = {
  label: string;
  href: string;
};

export type HeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: NavLink;
  secondaryCta: NavLink;
  note: string;
  image: string;
  imageAlt: string;
};

export type IntroContent = {
  eyebrow: string;
  title: string;
  description: string;
  cta: NavLink;
  image: string;
  imageAlt: string;
};

export type Stat = {
  value: string;
  label: string;
  description: string;
};

export type SolutionStep = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

export type ValueItem = {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

export type Feature = {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

export type ClosingCtaContent = {
  eyebrow: string;
  title: string;
  description: string;
  cta: NavLink;
  note: string;
};

export type FooterColumn = {
  title: string;
  links: NavLink[];
};

export type FooterContent = {
  tagline: string;
};

export const navigation: NavLink[] = [
  { label: "Product", href: "#product" },
  { label: "Solutions", href: "#solutions" },
  { label: "Approach", href: "#approach" },
  { label: "Impact", href: "#impact" },
];

export const heroContent: HeroContent = {
  eyebrow: "AI-powered crop diagnostics",
  title: "See crop problems before they spread.",
  description:
    "SIPAT turns short field videos into clear, actionable diagnoses — helping farmers catch disease and pest damage early, protect their harvest, and farm with confidence.",
  primaryCta: { label: "Get started", href: "#get-started" },
  secondaryCta: { label: "See how it works", href: "#solutions" },
  note: "Built with farmers, for the field.",
  image: "../images/web-assets/eagle-shot-farm.jpg",
  imageAlt: "Placeholder for a farmer standing in a green field at golden hour",
};

export const introContent: IntroContent = {
  eyebrow: "Why SIPAT",
  title: "A faster path from a suspicious crop to a confident decision.",
  description:
    "Scouting takes time, and expert support isn't always within reach. SIPAT brings crop disease and pest identification to any smartphone — using short videos from the field to deliver a diagnosis in seconds.",
  cta: { label: "Explore how it works", href: "#solutions" },
  image: "../images/web-assets/tomato-bundle.jpg",
  imageAlt:
    "Placeholder for a wide view of a farmer walking through a crop field",
};

// Placeholder figures — replace with verified numbers before launch.
export const statsContent = {
  eyebrow: "Impact",
  title: "Built to make every scouting trip count.",
  description:
    "Fewer delays, clearer decisions, and more time spent on the things that protect a harvest.",
};

export const stats: Stat[] = [
  {
    value: "24/7",
    label: "Guidance access",
    description:
      "Access pest and disease management guidelines whenever needed.",
  },
  {
    value: "20+",
    label: "Crops and conditions",
    description: "Diseases and pests across common crops.",
  },
  {
    value: "3×",
    label: "Faster scouting",
    description: "Less time spent waiting for expert input.",
  },
  {
    value: "0",
    label: "Extra hardware",
    description: "Just a smartphone and a short video.",
  },
];

export const solutionsContent = {
  eyebrow: "How it works",
  title: "Three steps from field to answer.",
  description:
    "No new equipment, no lab visit, no waiting days for a reply. Record, upload, and get guidance you can act on.",
};

export const solutionSteps: SolutionStep[] = [
  {
    id: "capture",
    label: "Step 01 — Capture",
    title: "Record a short video of the affected crop.",
    description:
      "Walk up to the plant and capture 10–20 seconds of the leaves, stem, or fruit. Natural light is all you need.",
    image: "../images/web-assets/recording.png",
    imageAlt: "Placeholder for a farmer recording a crop with a smartphone",
  },
  {
    id: "analyze",
    label: "Step 02 — Analyze",
    title: "Our models examine every frame.",
    description:
      "SIPAT identifies the crop, detects disease and pest damage, and highlights the evidence behind its result.",
    image: "../images/web-assets/model-process.png",
    imageAlt: "Placeholder for a close-up of a crop leaf being analyzed",
  },
  {
    id: "act",
    label: "Step 03 — Act",
    title: "Get a diagnosis you can use.",
    description:
      "Receive a clear result with confidence levels, supporting images, and practical next steps for your field.",
    image: "../images/web-assets/diagnosis-detail.jpeg",
    imageAlt: "Placeholder for a farmer reviewing a diagnosis on a phone",
  },
];

export const valuesContent = {
  eyebrow: "Our approach",
  title: "Technology that respects the field.",
  description:
    "SIPAT is designed around the people who grow our food — not the other way around.",
};

export const values: ValueItem[] = [
  {
    id: "farmers-first",
    label: "Farmers first",
    title: "Built for real working conditions.",
    description:
      "Patchy signal, bright sun, dusty hands. Every decision starts with the realities of smallholder farming.",
    image: "../images/web-assets/watering.jpg",
    imageAlt: "Placeholder for a farmer holding a smartphone in a crop field",
  },
  {
    id: "evidence",
    label: "Evidence over guesswork",
    title: "You can see what the model sees.",
    description:
      "Each diagnosis includes the frames and regions that informed it, so you can judge the result for yourself.",
    image: "/images/values-evidence.svg",
    imageAlt:
      "Placeholder for a close-up of crop leaves with visible disease spots",
  },
  {
    id: "field-ready",
    label: "Field-ready by default",
    title: "Simple enough to use in the moment.",
    description:
      "Plain-language guidance, reliable results, and a workflow that fits into a day of scouting — not a training session.",
    image: "/images/values-field.svg",
    imageAlt: "Placeholder for rows of crops on a farm in morning light",
  },
];

export const featuresContent = {
  eyebrow: "Features",
  title: "Made for the way you farm.",
  description:
    "Practical capabilities that turn a phone camera into a reliable scouting tool.",
};

export const features: Feature[] = [
  {
    title: "Any smartphone camera",
    description:
      "Capture what you see. SIPAT works with the device already in your pocket.",
    image: "../images/web-assets/mobile-camera.webp",
    imageAlt: "Placeholder for a smartphone being used in a crop field",
  },
  {
    title: "Transparent results",
    description:
      "See confidence levels and the evidence behind every diagnosis.",
    image: "../images/web-assets/transparent-result.jpg",
    imageAlt: "Placeholder for detection evidence highlighted on a crop leaf",
  },
  {
    title: "Clear next steps",
    description:
      "Understand what to do next, in language that makes sense in the field.",
    image: "../images/web-assets/next-steps.jpeg",
    imageAlt: "Placeholder for a farmer taking action in the field",
  },
];

export const closingCtaContent: ClosingCtaContent = {
  eyebrow: "Get started",
  title: "Protect your next harvest.",
  description: "Start with a short video. Get an answer you can act on today.",
  cta: {
    label: "Download SIPAT",
    href: "mailto:hello@sipat.app?subject=Get%20started%20with%20SIPAT",
  },
  note: "No special equipment required.",
};

export const footerContent: FooterContent = {
  tagline: "Crop disease and pest identification, built for the field.",
};

export const footerColumns: FooterColumn[] = [
  {
    title: "Platform",
    links: [
      { label: "How it works", href: "#solutions" },
      { label: "Our approach", href: "#approach" },
      { label: "Impact", href: "#impact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#product" },
      { label: "Contact", href: "mailto:hello@sipat.app" },
    ],
  },
  {
    title: "Get in touch",
    links: [
      { label: "hello@sipat.app", href: "mailto:hello@sipat.app" },
      {
        label: "Partner with us",
        href: "mailto:hello@sipat.app?subject=Partnership",
      },
    ],
  },
];
