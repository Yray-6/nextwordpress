import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-full items-center justify-center p-8 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-zinc-600">This page is missing or still a draft.</p>
        <Link href="/" className="mt-6 inline-flex rounded-full bg-zinc-950 px-4 py-2 text-sm text-white">
          Back home
        </Link>
      </div>
    </div>
  );
}
