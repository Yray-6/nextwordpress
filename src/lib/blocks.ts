import type { Block, BlockType } from "./types";

export const BLOCK_LIBRARY: {
  type: BlockType;
  label: string;
  description: string;
}[] = [
  { type: "hero", label: "Hero", description: "Large intro with a headline and button" },
  { type: "heading", label: "Heading", description: "Section title" },
  { type: "text", label: "Text", description: "Paragraph copy" },
  { type: "image", label: "Image", description: "Photo with optional caption" },
  { type: "button", label: "Button", description: "Call-to-action link" },
  { type: "features", label: "Features", description: "Three-column highlight cards" },
  { type: "columns", label: "Columns", description: "Two text columns" },
  { type: "quote", label: "Quote", description: "Pull quote with attribution" },
  { type: "cta", label: "Call to action", description: "Banner with a button" },
  { type: "spacer", label: "Spacer", description: "Vertical breathing room" },
  { type: "divider", label: "Divider", description: "Horizontal rule" },
];

export function createBlock(type: BlockType): Block {
  const id = crypto.randomUUID();

  switch (type) {
    case "hero":
      return {
        id,
        type,
        props: {
          eyebrow: "Welcome",
          title: "Build your site without code",
          subtitle: "Edit this hero, add more blocks, then publish.",
          buttonLabel: "Get started",
          buttonHref: "/",
          align: "center",
        },
      };
    case "heading":
      return { id, type, props: { text: "New heading", level: 2 } };
    case "text":
      return {
        id,
        type,
        props: {
          text: "Write your story here. Select this block to edit the copy, then publish when you are ready.",
        },
      };
    case "image":
      return {
        id,
        type,
        props: {
          src: "",
          alt: "",
          caption: "",
        },
      };
    case "button":
      return {
        id,
        type,
        props: { label: "Learn more", href: "/", variant: "primary" },
      };
    case "features":
      return {
        id,
        type,
        props: {
          items: [
            { title: "Install Next.js", text: "Run the app locally and open the builder in your browser." },
            { title: "Design visually", text: "Add blocks, edit copy, and rearrange sections without writing code." },
            { title: "Publish instantly", text: "Saved pages are served by Next.js as soon as you publish." },
          ],
        },
      };
    case "columns":
      return {
        id,
        type,
        props: {
          leftTitle: "Left column",
          leftText: "Add supporting details on the left.",
          rightTitle: "Right column",
          rightText: "Add supporting details on the right.",
        },
      };
    case "quote":
      return {
        id,
        type,
        props: {
          text: "A short quote that captures the idea of this page.",
          author: "Author name",
        },
      };
    case "cta":
      return {
        id,
        type,
        props: {
          title: "Ready to launch?",
          text: "Publish this page and share the Next.js URL.",
          buttonLabel: "View site",
          buttonHref: "/",
        },
      };
    case "spacer":
      return { id, type, props: { size: "md" } };
    case "divider":
      return { id, type, props: {} };
  }
}

export function blockLabel(type: BlockType) {
  return BLOCK_LIBRARY.find((item) => item.type === type)?.label ?? type;
}
