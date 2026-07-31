import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h2 className="text-xl font-semibold">Page not found</h2>
      <Link href="/" className="text-sm text-accent-lt hover:underline">
        Back to dashboard
      </Link>
    </div>
  );
}
