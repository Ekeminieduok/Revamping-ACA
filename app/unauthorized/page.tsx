
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">
        Access Denied
      </h1>

      <p className="text-slate-600">
        You do not have permission to view this page.
      </p>

      <Link
        href="/"
        className="text-blue-700 underline"
      >
        Return Home
      </Link>
    </main>
  );
}
