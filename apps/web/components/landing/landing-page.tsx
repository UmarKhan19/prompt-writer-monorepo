import Link from "next/link";
import { PromptPreview, PromptPreviewMobile } from "./prompt-preview";

function PrimaryButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center rounded bg-landing-primary px-5 py-2.5 font-landing-sans text-sm font-semibold text-landing-on-primary transition-colors hover:bg-landing-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-primary active:bg-landing-primary/95 lg:min-h-12 lg:px-6 lg:text-base ${className}`}
    >
      {children}
    </Link>
  );
}

function SecondaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-9 items-center justify-center rounded border border-landing-border bg-landing-surface-lowest px-4 py-2 font-landing-sans text-sm font-medium text-landing-ink transition-colors hover:bg-landing-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-primary"
    >
      {children}
    </Link>
  );
}

export function LandingPage() {
  return (
    <div className="landing-shell min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-tooltip focus:bg-landing-primary focus:px-4 focus:py-2 focus:text-landing-on-primary"
      >
        Skip to content
      </a>

      <header className="landing-container py-6 lg:py-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="font-landing-sans text-sm font-semibold text-landing-ink"
          >
            Prompt Writer
          </Link>
          <SecondaryButton href="/app">Open the writer</SecondaryButton>
        </div>
      </header>

      <main id="main">
        <section className="landing-container pb-20 pt-24 lg:pb-28 lg:pt-32">
          <div className="text-center">
            <h1 className="landing-display-lg text-balance text-landing-ink">
              Write the prompt you&apos;d actually send.
            </h1>
            <p className="landing-body-lg mx-auto mt-8 max-w-[36rem] text-pretty text-landing-muted lg:mt-10 lg:max-w-[44rem]">
              Drop in a rough idea. Get back role, goals, constraints, and
              format — structured enough to paste into any model, without you
              doing the architecture at midnight.
            </p>
            <div className="mt-10 flex justify-center lg:mt-12">
              <PrimaryButton href="/app">Open the writer</PrimaryButton>
            </div>
          </div>
        </section>

        <section className="landing-container-demo pb-24 pt-10 lg:pb-32 lg:pt-16">
          <div className="hidden lg:block">
            <PromptPreview />
          </div>
          <PromptPreviewMobile />
        </section>

        <section className="landing-container pb-28 pt-10 lg:pb-32 lg:pt-20">
          <div className="space-y-8 lg:space-y-8">
            <p className="landing-body-prose text-pretty text-landing-ink">
              Writing a good prompt is an exercise in architectural translation.
              You have the intent in your head, but large language models require
              a specific, rigid structure to execute that intent reliably. This
              structure—Role, Goals, Constraints, and Output Format—is tedious
              to manually draft for every new task.
            </p>
            <p className="landing-body-prose text-pretty text-landing-ink">
              Prompt Writer bridges this gap. It acts as an intermediary layer,
              taking your raw, unstructured ideas and automatically scaffolding
              them into a robust, professional-grade prompt structure. It handles
              the formatting so you can focus entirely on the core logic of what
              you want the AI to achieve.
            </p>
          </div>
          <Link
            href="/app"
            className="landing-label-caps mt-12 inline-block text-landing-ink underline-offset-4 transition-colors hover:underline lg:mt-10"
          >
            Try it now →
          </Link>
        </section>
      </main>

      <footer className="border-t border-landing-border">
        <div className="landing-container flex items-center justify-between py-5">
          <p className="font-landing-sans text-sm text-landing-muted">
            Prompt Writer
          </p>
          <p className="font-landing-sans text-sm text-landing-muted">
            © {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}