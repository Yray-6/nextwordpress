export type BlockType =
  | "hero"
  | "heading"
  | "text"
  | "image"
  | "button"
  | "features"
  | "quote"
  | "cta"
  | "columns"
  | "spacer"
  | "divider";

export type FeatureItem = {
  title: string;
  text: string;
};

export type BlockProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  text?: string;
  level?: 1 | 2 | 3;
  src?: string;
  alt?: string;
  caption?: string;
  label?: string;
  href?: string;
  variant?: "primary" | "secondary";
  author?: string;
  buttonLabel?: string;
  buttonHref?: string;
  align?: "left" | "center";
  size?: "sm" | "md" | "lg";
  items?: FeatureItem[];
  leftTitle?: string;
  leftText?: string;
  rightTitle?: string;
  rightText?: string;
};

export type Block = {
  id: string;
  type: BlockType;
  props: BlockProps;
};

export type PageStatus = "draft" | "published";

export type Page = {
  id: string;
  title: string;
  slug: string;
  status: PageStatus;
  blocks: Block[];
  createdAt: string;
  updatedAt: string;
};

export type SiteSettings = {
  installed: boolean;
  title: string;
  tagline: string;
  accent: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
};
