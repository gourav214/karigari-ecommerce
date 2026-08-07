import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/constants/site";

interface PageMetaInput {
  title: string;
  description: string;
  path: string; // e.g. "/products/laddu-gopal-silk-poshak"
  image?: string;
}

export function buildMetadata({ title, description, path, image }: PageMetaInput): Metadata {
  const url = `${SITE_URL}${path}`;
  const ogImage = image ?? `${SITE_URL}/opengraph/default.jpg`;

  return {
    title: `${title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url,
      siteName: SITE_NAME,
      images: [{ url: ogImage, width: 1200, height: 630 }],
      locale: "en_IN",
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [ogImage]
    }
  };
}
