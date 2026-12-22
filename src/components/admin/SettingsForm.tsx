"use client";

import { useActionState } from "react";
import { saveSettingsAction, type ActionState } from "@/app/actions";
import type { SiteSettings } from "@/lib/types";

const initialState: ActionState = {};

export function SettingsForm({ site }: { site: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, initialState);

  return (
    <form action={action} className="max-w-xl space-y-4">
      <label className="block text-sm font-medium text-zinc-700">
        Site title
        <input
          name="title"
          defaultValue={site.title}
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-zinc-900"
        />
      </label>
      <label className="block text-sm font-medium text-zinc-700">
        Tagline
        <input
          name="tagline"
          defaultValue={site.tagline}
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 outline-none focus:border-zinc-900"
        />
      </label>
      <label className="block text-sm font-medium text-zinc-700">
        Accent color
        <input
          name="accent"
          type="color"
          defaultValue={site.accent}
          className="mt-1 h-11 w-24 rounded-xl border border-zinc-300 bg-white px-2 py-1"
        />
      </label>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-700">{state.success}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
