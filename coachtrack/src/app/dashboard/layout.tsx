import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { buttonClass } from "@/components/ui";
import { NavLink } from "./nav-link";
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
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-white">
              CT
            </span>
            <span className="font-semibold text-ink">CoachTrack</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-ink-soft">
            <span className="hidden sm:inline">{user.email}</span>
            <form action={logout}>
              <button className={buttonClass({ variant: "outline", size: "sm" })}>Log out</button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-2">
          {NAV.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}
