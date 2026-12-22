import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSessionUser } from "@/lib/auth";
import { getSite } from "@/lib/store";

async function LoginContent() {
  const site = await getSite();
  if (!site.installed) {
    redirect("/install");
  }

  const user = await getSessionUser();
  if (user) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-zinc-100 px-4">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
          NextPress admin
        </p>
        <h1 className="mt-3 text-3xl font-semibold">Sign in to the builder</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Use the admin account created during install. The builder is served by this Next.js app.
        </p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading login…</div>}>
      <LoginContent />
    </Suspense>
  );
}
