import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-5xl px-5 pb-12 pt-16 md:pt-24">
        <p className="mb-4 inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
          For job seekers looking at a Singapore offer
        </p>
        <h1 className="max-w-2xl text-3xl font-semibold leading-tight text-ink md:text-5xl">
          Know if your offer clears S Pass requirements, before you accept it.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-ink-soft">
          Enter your job offer details and VisaPath cross-references current MOM
          criteria to give you a clear pass-likelihood and a realistic processing
          timeline. No more resigning and hoping the visa works out.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/assess"
            className="rounded-lg bg-brand-500 px-5 py-3 font-medium text-white hover:bg-brand-600"
          >
            Check my offer
          </Link>
          <Link
            href="/guide"
            className="rounded-lg border border-surface-sunken bg-surface-card px-5 py-3 font-medium text-ink-soft hover:border-brand-500 hover:text-brand-600"
          >
            Read the plain language guide
          </Link>
        </div>
        <p className="mt-4 text-sm text-ink-faint">
          Takes about three minutes. No account needed.
        </p>
      </section>

      <section className="border-t border-surface-sunken bg-surface-card">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-14 md:grid-cols-3">
          <Step
            n="1"
            title="Tell us about the offer"
            body="Salary, role, sector, your qualifications and experience. One topic per screen, no wall of fields."
          />
          <Step
            n="2"
            title="We check it against the rules"
            body="A hard salary check first, then a nuanced read of the points and quota factors that MOM actually weighs."
          />
          <Step
            n="3"
            title="You get a clear answer"
            body="A likelihood score, exactly which factors help or hurt, specific tips, and a realistic timeline."
          />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-14">
        <div className="rounded-xl border border-surface-sunken bg-surface-card p-6">
          <h2 className="text-lg font-semibold text-ink">
            An honest word on what this is
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            This is a decision that affects your livelihood, so we will not pretend
            to be more certain than we are. VisaPath gives an informed estimate from
            the criteria as they are publicly understood, with a visible date showing
            when those rules were last checked. The final call always rests with MOM.
          </p>
        </div>
      </section>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <div className="mb-3 grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
        {n}
      </div>
      <h3 className="font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm text-ink-soft">{body}</p>
    </div>
  );
}
