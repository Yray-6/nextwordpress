import type { Page } from "./types";
import { createBlock } from "./blocks";

function now() {
  return new Date().toISOString();
}

export function createStarterPages(): Page[] {
  const createdAt = now();

  const homeHero = createBlock("hero");
  homeHero.props = {
    eyebrow: "Powered by Next.js",
    title: "Your site, built visually",
    subtitle:
      "This homepage was created with the no-code builder. Open the admin, change any block, and publish.",
    buttonLabel: "Read about us",
    buttonHref: "/about",
    align: "center",
  };

  const features = createBlock("features");
  const cta = createBlock("cta");
  cta.props = {
    title: "Open the builder",
    text: "Sign in to the admin and edit this page without touching code.",
    buttonLabel: "Go to admin",
    buttonHref: "/admin",
  };

  const aboutHeading = createBlock("heading");
  aboutHeading.props = { text: "About this site", level: 1 };
  const aboutText = createBlock("text");
  aboutText.props = {
    text: "NextPress is a Next.js CMS with a visual builder. After you install the app, you manage pages from the browser. Next.js serves both the public site and the builder.",
  };

  const contactHeading = createBlock("heading");
  contactHeading.props = { text: "Contact", level: 1 };
  const contactText = createBlock("text");
  contactText.props = {
    text: "Replace this copy with your email, address, or a short note. Add more blocks from the builder whenever you need them.",
  };

  return [
    {
      id: crypto.randomUUID(),
      title: "Home",
      slug: "",
      status: "published",
      blocks: [homeHero, features, cta],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: crypto.randomUUID(),
      title: "About",
      slug: "about",
      status: "published",
      blocks: [aboutHeading, aboutText],
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: crypto.randomUUID(),
      title: "Contact",
      slug: "contact",
      status: "published",
      blocks: [contactHeading, contactText],
      createdAt,
      updatedAt: createdAt,
    },
  ];
}
