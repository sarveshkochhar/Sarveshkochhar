import Link from "next/link";
import { Card, Field, buttonClass, inputClass } from "@/components/ui";
import { signup } from "./actions";

export default async function SignupPage(props: PageProps<"/signup">) {
  const searchParams = await props.searchParams;
  const error = typeof searchParams.error === "string" ? searchParams.error : null;

  return (
    <main className="flex flex-1 items-center justify-center bg-bg p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white">
            CT
          </span>
          <div>
            <h1 className="text-lg font-semibold text-ink">Create your account</h1>
            <p className="mt-1 text-sm text-ink-soft">One teacher, one batch, free to start.</p>
          </div>
        </div>

        <Card>
          <form action={signup} className="space-y-4">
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
                minLength={6}
                className={inputClass}
                autoComplete="new-password"
              />
            </Field>

            <button type="submit" className={buttonClass({ className: "w-full" })}>
              Sign up
            </button>

            <p className="text-center text-sm text-ink-soft">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Log in
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </main>
  );
}
