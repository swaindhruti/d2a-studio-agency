import { privacy } from "@/content/legal/privacy";
import { refunds } from "@/content/legal/refunds";
import { terms } from "@/content/legal/terms";

export const legalPages = {
  terms: {
    href: "/terms",
    title: "Terms and Conditions",
    summary:
      "The terms for every D2A Studio project: scope, payments, revisions, delivery, ownership, care plans and disputes.",
    text: terms,
  },
  refunds: {
    href: "/refunds",
    title: "Refund and Cancellation Policy",
    summary:
      "How refunds, cancellations, paused projects and payment disputes work at D2A Studio.",
    text: refunds,
  },
  privacy: {
    href: "/privacy",
    title: "Privacy Policy",
    summary:
      "What personal data D2A Studio collects, why, who it's shared with, how long it's kept, and your rights.",
    text: privacy,
  },
} as const;

export type LegalPageName = keyof typeof legalPages;

export const legal = {
  contents: "On this page",
  others: "Our other policies",
} as const;
