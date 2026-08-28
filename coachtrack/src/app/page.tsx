import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <div>
        <h1 className="text-3xl font-bold">CoachTrack</h1>
        <p className="mt-2 max-w-md text-gray-600">
          Fee tracking, attendance, and a read-only parent view for coaching
          institutes.
        </p>
      </div>
      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded-md bg-gray-900 px-4 py-2 text-white hover:bg-gray-700"
        >
          Teacher login
        </Link>
        <Link
          href="/signup"
          className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Sign up
        </Link>
      </div>
    </main>
  );
}
