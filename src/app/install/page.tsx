import { Suspense } from "react";
import { redirect } from "next/navigation";
import { InstallForm } from "@/components/install/InstallForm";
import { getSite } from "@/lib/store";

async function InstallContent() {
  const site = await getSite();
  if (site.installed) {
    redirect("/");
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-[#f4f1ea] px-4 py-12">
      <div className="w-full max-w-lg rounded-[2rem] bg-white p-8 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
          NextPress install
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Set up your Next.js site
        </h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          This installer runs inside the Next.js app. After you finish, open
          <span className="font-medium text-zinc-950"> /admin </span>
          to use the no-code builder.
        </p>
        <div className="mt-8">
          <InstallForm />
        </div>
      </div>
    </div>
  );
}

export default function InstallPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading installer…</div>}>
      <InstallContent />
    </Suspense>
  );
}
