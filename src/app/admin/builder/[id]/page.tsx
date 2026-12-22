import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { BuilderApp } from "@/components/builder/BuilderApp";
import { getSessionUser } from "@/lib/auth";
import { getPageById, getSite } from "@/lib/store";

async function BuilderContent({ params }: { params: Promise<{ id: string }> }) {
  const site = await getSite();
  if (!site.installed) {
    redirect("/install");
  }

  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const page = await getPageById(id);
  if (!page) {
    notFound();
  }

  return <BuilderApp page={page} site={site} />;
}

export default function BuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading builder…</div>}>
      <BuilderContent params={params} />
    </Suspense>
  );
}
