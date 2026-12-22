"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { savePageAction, uploadMediaAction } from "@/app/actions";
import { BlockRenderer } from "@/components/site/BlockRenderer";
import { BLOCK_LIBRARY, blockLabel, createBlock } from "@/lib/blocks";
import { pagePath } from "@/lib/slug";
import type { Block, BlockProps, FeatureItem, Page, SiteSettings } from "@/lib/types";

function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function BuilderApp({
  page,
  site,
}: {
  page: Page;
  site: SiteSettings;
}) {
  const [title, setTitle] = useState(page.title);
  const [slug, setSlug] = useState(page.slug);
  const [status, setStatus] = useState(page.status);
  const [blocks, setBlocks] = useState(page.blocks);
  const [selectedId, setSelectedId] = useState<string | null>(page.blocks[0]?.id ?? null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const selected = useMemo(
    () => blocks.find((block) => block.id === selectedId) ?? null,
    [blocks, selectedId],
  );

  function updateSelected(props: Partial<BlockProps>) {
    if (!selected) return;
    setBlocks((current) =>
      current.map((block) =>
        block.id === selected.id ? { ...block, props: { ...block.props, ...props } } : block,
      ),
    );
  }

  function addBlock(type: Block["type"]) {
    const block = createBlock(type);
    setBlocks((current) => [...current, block]);
    setSelectedId(block.id);
  }

  function save(nextStatus = status) {
    startTransition(async () => {
      const result = await savePageAction({
        id: page.id,
        title,
        slug,
        status: nextStatus,
        blocks,
      });
      if (result.error) {
        setMessage(result.error);
        return;
      }
      setStatus(nextStatus);
      setMessage(result.success ?? "Saved");
    });
  }

  async function onUpload(file: File) {
    const formData = new FormData();
    formData.set("file", file);
    const result = await uploadMediaAction(formData);
    if ("url" in result && result.url) {
      updateSelected({ src: result.url });
      setMessage("Image uploaded");
    } else {
      setMessage(result.error ?? "Upload failed");
    }
  }

  return (
    <div className="flex h-screen flex-col bg-zinc-200 text-zinc-950">
      <header className="flex items-center justify-between gap-4 border-b border-zinc-300 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/pages" className="text-sm text-zinc-500 hover:text-zinc-950">
            ← Pages
          </Link>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="rounded-lg border border-transparent px-2 py-1 text-lg font-semibold outline-none hover:border-zinc-200 focus:border-zinc-400"
          />
          <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs uppercase tracking-wide text-zinc-500">
            {status}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {message ? <span className="text-sm text-zinc-500">{message}</span> : null}
          <a
            href={`${pagePath(page.slug === "" ? "" : slug)}?preview=1`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-zinc-300 px-3 py-2 text-sm"
          >
            Preview
          </a>
          <button
            type="button"
            onClick={() => save("draft")}
            disabled={pending}
            className="rounded-full border border-zinc-300 px-3 py-2 text-sm"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => save("published")}
            disabled={pending}
            className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white"
          >
            {pending ? "Saving…" : "Publish"}
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[240px_minmax(0,1fr)_300px]">
        <aside className="overflow-y-auto border-r border-zinc-300 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
            Blocks
          </p>
          <div className="mt-3 space-y-2">
            {BLOCK_LIBRARY.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => addBlock(item.type)}
                className="w-full rounded-2xl border border-zinc-200 px-3 py-3 text-left hover:border-zinc-400"
              >
                <span className="block text-sm font-semibold">{item.label}</span>
                <span className="mt-1 block text-xs leading-5 text-zinc-500">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <main className="overflow-y-auto p-6">
          <div className="mx-auto min-h-full max-w-4xl overflow-hidden rounded-[2rem] bg-[#f7f5f1] shadow-xl">
            <div className="border-b border-zinc-200 bg-white px-6 py-4 text-sm font-semibold">
              {site.title}
            </div>
            {blocks.length === 0 ? (
              <p className="px-6 py-20 text-center text-zinc-500">
                Add a block from the left to start building this page.
              </p>
            ) : (
              blocks.map((block, index) => (
                <div
                  key={block.id}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", String(index));
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const from = Number(event.dataTransfer.getData("text/plain"));
                    if (Number.isNaN(from) || from === index) return;
                    setBlocks((current) => moveItem(current, from, index));
                  }}
                  onClick={() => setSelectedId(block.id)}
                  className={`relative cursor-pointer ${
                    selectedId === block.id ? "ring-2 ring-blue-500 ring-inset" : ""
                  }`}
                >
                  <div className="pointer-events-none">
                    <BlockRenderer block={block} site={site} />
                  </div>
                </div>
              ))
            )}
          </div>
        </main>

        <aside className="overflow-y-auto border-l border-zinc-300 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
            Inspector
          </p>
          <label className="mt-4 block text-sm font-medium">
            Page URL slug
            <input
              value={slug}
              disabled={page.slug === ""}
              onChange={(event) => setSlug(event.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm disabled:bg-zinc-100"
            />
          </label>
          {page.slug === "" ? (
            <p className="mt-1 text-xs text-zinc-500">The homepage always lives at /.</p>
          ) : null}

          {selected ? (
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{blockLabel(selected.type)}</p>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="rounded-lg border px-2 py-1 text-xs"
                    onClick={() => {
                      const index = blocks.findIndex((block) => block.id === selected.id);
                      if (index > 0) setBlocks((current) => moveItem(current, index, index - 1));
                    }}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border px-2 py-1 text-xs"
                    onClick={() => {
                      const index = blocks.findIndex((block) => block.id === selected.id);
                      if (index < blocks.length - 1) {
                        setBlocks((current) => moveItem(current, index, index + 1));
                      }
                    }}
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border px-2 py-1 text-xs"
                    onClick={() => {
                      const copy = {
                        ...selected,
                        id: crypto.randomUUID(),
                        props: { ...selected.props, items: selected.props.items?.map((item) => ({ ...item })) },
                      };
                      const index = blocks.findIndex((block) => block.id === selected.id);
                      setBlocks((current) => [
                        ...current.slice(0, index + 1),
                        copy,
                        ...current.slice(index + 1),
                      ]);
                      setSelectedId(copy.id);
                    }}
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border px-2 py-1 text-xs text-red-600"
                    onClick={() => {
                      setBlocks((current) => current.filter((block) => block.id !== selected.id));
                      setSelectedId(null);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <InspectorFields
                block={selected}
                onChange={updateSelected}
                onUpload={onUpload}
              />
            </div>
          ) : (
            <p className="mt-6 text-sm text-zinc-500">Select a block on the canvas to edit it.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
        />
      )}
    </label>
  );
}

function InspectorFields({
  block,
  onChange,
  onUpload,
}: {
  block: Block;
  onChange: (props: Partial<BlockProps>) => void;
  onUpload: (file: File) => Promise<void>;
}) {
  switch (block.type) {
    case "hero":
      return (
        <>
          <Field label="Eyebrow" value={block.props.eyebrow ?? ""} onChange={(eyebrow) => onChange({ eyebrow })} />
          <Field label="Title" value={block.props.title ?? ""} onChange={(title) => onChange({ title })} />
          <Field
            label="Subtitle"
            value={block.props.subtitle ?? ""}
            onChange={(subtitle) => onChange({ subtitle })}
            multiline
          />
          <Field
            label="Button label"
            value={block.props.buttonLabel ?? ""}
            onChange={(buttonLabel) => onChange({ buttonLabel })}
          />
          <Field
            label="Button link"
            value={block.props.buttonHref ?? ""}
            onChange={(buttonHref) => onChange({ buttonHref })}
          />
        </>
      );
    case "heading":
      return (
        <>
          <Field label="Text" value={block.props.text ?? ""} onChange={(text) => onChange({ text })} />
          <label className="block text-sm font-medium">
            Level
            <select
              value={block.props.level ?? 2}
              onChange={(event) => onChange({ level: Number(event.target.value) as 1 | 2 | 3 })}
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            >
              <option value={1}>Heading 1</option>
              <option value={2}>Heading 2</option>
              <option value={3}>Heading 3</option>
            </select>
          </label>
        </>
      );
    case "text":
      return (
        <Field
          label="Text"
          value={block.props.text ?? ""}
          onChange={(text) => onChange({ text })}
          multiline
        />
      );
    case "image":
      return (
        <>
          <Field label="Image URL" value={block.props.src ?? ""} onChange={(src) => onChange({ src })} />
          <label className="block text-sm font-medium">
            Upload image
            <input
              type="file"
              accept="image/*"
              className="mt-1 block w-full text-sm"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onUpload(file);
              }}
            />
          </label>
          <Field label="Alt text" value={block.props.alt ?? ""} onChange={(alt) => onChange({ alt })} />
          <Field
            label="Caption"
            value={block.props.caption ?? ""}
            onChange={(caption) => onChange({ caption })}
          />
        </>
      );
    case "button":
      return (
        <>
          <Field label="Label" value={block.props.label ?? ""} onChange={(label) => onChange({ label })} />
          <Field label="Link" value={block.props.href ?? ""} onChange={(href) => onChange({ href })} />
        </>
      );
    case "features":
      return (
        <div className="space-y-4">
          {(block.props.items ?? []).map((item, index) => (
            <div key={index} className="rounded-2xl border border-zinc-200 p-3">
              <Field
                label={`Card ${index + 1} title`}
                value={item.title}
                onChange={(title) => {
                  const items = [...(block.props.items ?? [])] as FeatureItem[];
                  items[index] = { ...items[index], title };
                  onChange({ items });
                }}
              />
              <div className="mt-2">
                <Field
                  label="Text"
                  value={item.text}
                  multiline
                  onChange={(text) => {
                    const items = [...(block.props.items ?? [])] as FeatureItem[];
                    items[index] = { ...items[index], text };
                    onChange({ items });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      );
    case "columns":
      return (
        <>
          <Field
            label="Left title"
            value={block.props.leftTitle ?? ""}
            onChange={(leftTitle) => onChange({ leftTitle })}
          />
          <Field
            label="Left text"
            value={block.props.leftText ?? ""}
            onChange={(leftText) => onChange({ leftText })}
            multiline
          />
          <Field
            label="Right title"
            value={block.props.rightTitle ?? ""}
            onChange={(rightTitle) => onChange({ rightTitle })}
          />
          <Field
            label="Right text"
            value={block.props.rightText ?? ""}
            onChange={(rightText) => onChange({ rightText })}
            multiline
          />
        </>
      );
    case "quote":
      return (
        <>
          <Field
            label="Quote"
            value={block.props.text ?? ""}
            onChange={(text) => onChange({ text })}
            multiline
          />
          <Field
            label="Author"
            value={block.props.author ?? ""}
            onChange={(author) => onChange({ author })}
          />
        </>
      );
    case "cta":
      return (
        <>
          <Field label="Title" value={block.props.title ?? ""} onChange={(title) => onChange({ title })} />
          <Field
            label="Text"
            value={block.props.text ?? ""}
            onChange={(text) => onChange({ text })}
            multiline
          />
          <Field
            label="Button label"
            value={block.props.buttonLabel ?? ""}
            onChange={(buttonLabel) => onChange({ buttonLabel })}
          />
          <Field
            label="Button link"
            value={block.props.buttonHref ?? ""}
            onChange={(buttonHref) => onChange({ buttonHref })}
          />
        </>
      );
    case "spacer":
      return (
        <label className="block text-sm font-medium">
          Size
          <select
            value={block.props.size ?? "md"}
            onChange={(event) => onChange({ size: event.target.value as "sm" | "md" | "lg" })}
            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          >
            <option value="sm">Small</option>
            <option value="md">Medium</option>
            <option value="lg">Large</option>
          </select>
        </label>
      );
    case "divider":
      return <p className="text-sm text-zinc-500">This block has no extra settings.</p>;
  }
}
