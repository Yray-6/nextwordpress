"use client";

import { useActionState } from "react";
import { installSite, type ActionState } from "@/app/actions";

const initialState: ActionState = {};

export function InstallForm() {
  const [state, action, pending] = useActionState(installSite, initialState);

  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-medium text-zinc-700">
        Site title
        <input
          name="title"
          required
          defaultValue="My NextPress Site"
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-950 outline-none focus:border-zinc-900"
        />
      </label>
      <label className="block text-sm font-medium text-zinc-700">
        Tagline
        <input
          name="tagline"
          defaultValue="Built with the Next.js visual builder"
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-950 outline-none focus:border-zinc-900"
        />
      </label>
      <label className="block text-sm font-medium text-zinc-700">
        Your name
        <input
          name="name"
          required
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-950 outline-none focus:border-zinc-900"
        />
      </label>
      <label className="block text-sm font-medium text-zinc-700">
        Admin email
        <input
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-950 outline-none focus:border-zinc-900"
        />
      </label>
      <label className="block text-sm font-medium text-zinc-700">
        Admin password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-950 outline-none focus:border-zinc-900"
        />
      </label>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-zinc-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Installing…" : "Install NextPress"}
      </button>
    </form>
  );
}
