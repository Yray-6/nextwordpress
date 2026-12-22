import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSite } from "@/lib/store";

async function SettingsContent() {
  const site = await getSite();

  return (
    <main className="p-8">
      <p className="text-sm text-zinc-500">Settings</p>
      <h1 className="mt-1 text-3xl font-semibold">Site settings</h1>
      <p className="mt-2 max-w-xl text-zinc-600">
        These values appear on the public Next.js site and in the builder chrome.
      </p>
      <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
        <SettingsForm site={site} />
      </div>
    </main>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading settings…</div>}>
      <SettingsContent />
    </Suspense>
  );
}
