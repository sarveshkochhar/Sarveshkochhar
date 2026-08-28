import Link from "next/link";
import { Card, Field, buttonClass, inputClass } from "@/components/ui";
import { login } from "./actions";

export default async function LoginPage(props: PageProps<"/login">) {
  const searchParams = await props.searchParams;
  const error = typeof searchParams.error === "string" ? searchParams.error : null;

  return (
    <main className="flex flex-1 items-center justify-center bg-bg p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            CT
          </span>
          <h1 className="text-lg font-semibold text-ink">Welcome back</h1>
        </div>

        <Card>
          <form action={login} className="space-y-4">
            {error && (
              <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-[var(--color-danger-soft-text)]">
                {error}
              </p>
            )}

            <Field label="Email">
              <input type="email" name="email" required className={inputClass} autoComplete="email" />
            </Field>

            <Field label="Password">
              <input
                type="password"
                name="password"
                required
                className={inputClass}
                autoComplete="current-password"
              />
            </Field>

            <button type="submit" className={buttonClass({ className: "w-full" })}>
              Log in
            </button>

            <p className="text-center text-sm text-ink-soft">
              No account?{" "}
              <Link href="/signup" className="font-medium text-primary hover:underline">
                Sign up
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </main>
  );
}
