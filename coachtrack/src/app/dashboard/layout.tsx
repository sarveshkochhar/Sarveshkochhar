import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./actions";

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/fees", label: "Fees" },
  { href: "/dashboard/attendance", label: "Attendance" },
  { href: "/dashboard/scores", label: "Test scores" },
  { href: "/dashboard/students", label: "Students" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-lg font-semibold">CoachTrack</span>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="hidden sm:inline">{user.email}</span>
            <form action={logout}>
              <button className="rounded-md border border-gray-300 px-3 py-1 hover:bg-gray-100">
                Log out
              </button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-1.5 whitespace-nowrap text-gray-700 hover:bg-gray-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-4">{children}</main>
    </div>
  );
}
