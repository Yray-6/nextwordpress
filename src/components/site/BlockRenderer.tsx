import type { Block, SiteSettings } from "@/lib/types";

function spacerClass(size?: string) {
  if (size === "sm") return "h-8";
  if (size === "lg") return "h-24";
  return "h-14";
}

export function BlockRenderer({
  block,
  site,
}: {
  block: Block;
  site: SiteSettings;
}) {
  const accent = site.accent || "#2563eb";

  switch (block.type) {
    case "hero":
      return (
        <section
          className={`px-6 py-20 ${block.props.align === "left" ? "text-left" : "text-center"}`}
        >
          <div className="mx-auto max-w-3xl">
            {block.props.eyebrow ? (
              <p
                className="mb-4 text-sm font-semibold uppercase tracking-[0.2em]"
                style={{ color: accent }}
              >
                {block.props.eyebrow}
              </p>
            ) : null}
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-6xl">
              {block.props.title}
            </h1>
            {block.props.subtitle ? (
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-zinc-600">
                {block.props.subtitle}
              </p>
            ) : null}
            {block.props.buttonLabel ? (
              <a
                href={block.props.buttonHref || "/"}
                className="mt-8 inline-flex rounded-full px-5 py-3 text-sm font-semibold text-white"
                style={{ background: accent }}
              >
                {block.props.buttonLabel}
              </a>
            ) : null}
          </div>
        </section>
      );
    case "heading": {
      const Tag = (`h${block.props.level ?? 2}` as "h1" | "h2" | "h3");
      return (
        <div className="mx-auto max-w-3xl px-6 py-4">
          <Tag className="text-3xl font-semibold tracking-tight text-zinc-950">
            {block.props.text}
          </Tag>
        </div>
      );
    }
    case "text":
      return (
        <div className="mx-auto max-w-3xl px-6 py-3">
          <p className="whitespace-pre-wrap text-lg leading-8 text-zinc-700">
            {block.props.text}
          </p>
        </div>
      );
    case "image":
      return (
        <figure className="mx-auto max-w-4xl px-6 py-6">
          {block.props.src ? (
            // Arbitrary CMS URLs can be local uploads or remote images.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={block.props.src}
              alt={block.props.alt || ""}
              className="w-full rounded-3xl object-cover"
            />
          ) : (
            <div className="flex h-56 items-center justify-center rounded-3xl bg-zinc-100 text-sm text-zinc-500">
              Add an image URL or upload a file
            </div>
          )}
          {block.props.caption ? (
            <figcaption className="mt-3 text-center text-sm text-zinc-500">
              {block.props.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    case "button":
      return (
        <div className="mx-auto max-w-3xl px-6 py-4">
          <a
            href={block.props.href || "/"}
            className={`inline-flex rounded-full px-5 py-3 text-sm font-semibold ${
              block.props.variant === "secondary"
                ? "border border-zinc-300 text-zinc-900"
                : "text-white"
            }`}
            style={
              block.props.variant === "secondary" ? undefined : { background: accent }
            }
          >
            {block.props.label || "Button"}
          </a>
        </div>
      );
    case "features":
      return (
        <section className="mx-auto grid max-w-5xl gap-4 px-6 py-10 sm:grid-cols-3">
          {(block.props.items ?? []).map((item, index) => (
            <article
              key={`${block.id}-${index}`}
              className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-zinc-950">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{item.text}</p>
            </article>
          ))}
        </section>
      );
    case "columns":
      return (
        <section className="mx-auto grid max-w-5xl gap-8 px-6 py-10 sm:grid-cols-2">
          <div>
            <h3 className="text-xl font-semibold text-zinc-950">{block.props.leftTitle}</h3>
            <p className="mt-3 leading-7 text-zinc-600">{block.props.leftText}</p>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-zinc-950">{block.props.rightTitle}</h3>
            <p className="mt-3 leading-7 text-zinc-600">{block.props.rightText}</p>
          </div>
        </section>
      );
    case "quote":
      return (
        <blockquote className="mx-auto max-w-3xl px-6 py-10">
          <p className="text-2xl font-medium leading-10 text-zinc-900">
            “{block.props.text}”
          </p>
          {block.props.author ? (
            <footer className="mt-4 text-sm text-zinc-500">{block.props.author}</footer>
          ) : null}
        </blockquote>
      );
    case "cta":
      return (
        <section className="px-6 py-12">
          <div
            className="mx-auto max-w-4xl rounded-[2rem] px-8 py-12 text-center text-white"
            style={{ background: accent }}
          >
            <h2 className="text-3xl font-semibold">{block.props.title}</h2>
            {block.props.text ? (
              <p className="mx-auto mt-3 max-w-2xl text-white/85">{block.props.text}</p>
            ) : null}
            {block.props.buttonLabel ? (
              <a
                href={block.props.buttonHref || "/"}
                className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950"
              >
                {block.props.buttonLabel}
              </a>
            ) : null}
          </div>
        </section>
      );
    case "spacer":
      return <div className={spacerClass(block.props.size)} />;
    case "divider":
      return (
        <div className="mx-auto max-w-4xl px-6 py-4">
          <hr className="border-zinc-200" />
        </div>
      );
  }
}

export function PageBlocks({
  blocks,
  site,
}: {
  blocks: Block[];
  site: SiteSettings;
}) {
  return (
    <>
      {blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} site={site} />
      ))}
    </>
  );
}
