import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { isValidEmail, normalizeEmail } from "@/lib/unsub";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Unsubscribe — Websmith",
  description: "Stop emails from Websmith (Web Smith FZCO).",
  robots: { index: false, follow: false },
  alternates: { canonical: "/unsubscribe" },
};

type Params = { e?: string; t?: string; done?: string; error?: string };

export default function Unsubscribe({ searchParams }: { searchParams: Params }) {
  const raw = typeof searchParams.e === "string" ? searchParams.e : "";
  const email = isValidEmail(normalizeEmail(raw)) ? normalizeEmail(raw) : "";
  const token = typeof searchParams.t === "string" ? searchParams.t.slice(0, 200) : "";
  const done = searchParams.done === "1";
  const error = searchParams.error;

  return (
    <>
      <Nav />
      <main className="legal-page">
        <div className="wrap">
          <div className="sec-head-row">
            <span className="mono">Unsubscribe</span>
          </div>
          {done ? (
            <>
              <h1>You&apos;re unsubscribed.</h1>
              <div className="legal">
                <p className="lead">
                  {email ? <strong>{email}</strong> : "That address"} is now on our opt-out list. We
                  won&apos;t email it again. Opt-outs are honoured within 2 business days.
                </p>
                <p>
                  Changed your mind, or something looks wrong? Write to{" "}
                  <a href="mailto:optout@websmith.ae">optout@websmith.ae</a>.
                </p>
              </div>
            </>
          ) : (
            <>
              <h1>Stop emails from Websmith.</h1>
              <div className="legal">
                <p className="lead">
                  One click and we&apos;ll never email you again. No login, no questions.
                </p>
                {error && (
                  <p className="unsub-error" role="alert">
                    {error === "email"
                      ? "That doesn't look like an email address. Please check it and try again."
                      : "Something went wrong on our side. Please try again, or email optout@websmith.ae."}
                  </p>
                )}
                <form method="post" action="/unsubscribe" className="unsub-form">
                  {email ? (
                    <>
                      <input type="hidden" name="e" value={email} />
                      <p className="unsub-addr">{email}</p>
                    </>
                  ) : (
                    <>
                      <label htmlFor="unsub-email">Your email address</label>
                      <input id="unsub-email" name="e" type="email" required autoComplete="email" placeholder="you@yourbusiness.com" />
                    </>
                  )}
                  {token && <input type="hidden" name="t" value={token} />}
                  <button type="submit" className="btn btn-cyan">
                    Unsubscribe
                  </button>
                </form>
                <p className="unsub-alt">
                  Prefer email? Write to <a href="mailto:optout@websmith.ae">optout@websmith.ae</a> or
                  reply NO to our email. We honour every opt-out within 2 business days. More in our{" "}
                  <a href="/privacy#business-outreach">privacy notice</a>.
                </p>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
