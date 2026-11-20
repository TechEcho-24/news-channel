import type { Metadata } from "next";
import ContactClient from "./ContactClient";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bharatnewsbulletin.com";

export const metadata: Metadata = {
  title: "Contact Us | Bharat News Bulletin",
  description: "Get in touch with the editorial, advertising, or management team at Bharat News Bulletin.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
