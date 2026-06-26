import {
  LANDING_EXAMPLE_BRIEF,
  LANDING_EXAMPLE_OUTPUT,
} from "../../lib/landing-content";

function InlineMono({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={index} className="font-semibold text-landing-ink">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

function StructuredOutput({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: React.ReactNode[] = [];

  function flushList() {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`list-${blocks.length}`} className="ml-4 list-decimal space-y-2">
        {listItems}
      </ul>,
    );
    listItems = [];
  }

  lines.forEach((line, index) => {
    if (line.startsWith("# ")) {
      flushList();
      blocks.push(
        <h3
          key={index}
          className="landing-code font-mono text-sm font-medium uppercase tracking-wide text-landing-ink"
        >
          {line.replace("# ", "")}
        </h3>,
      );
      return;
    }

    if (/^\d+\.\s/.test(line)) {
      listItems.push(
        <li
          key={index}
          className="landing-code font-mono text-sm leading-[1.57] text-landing-ink/90"
        >
          <InlineMono text={line.replace(/^\d+\.\s/, "")} />
        </li>,
      );
      return;
    }

    if (line.startsWith("- ")) {
      listItems.push(
        <li
          key={index}
          className="landing-code font-mono text-sm leading-[1.57] text-landing-ink/90"
        >
          {line.replace("- ", "")}
        </li>,
      );
      return;
    }

    if (!line.trim()) {
      flushList();
      return;
    }

    flushList();
    blocks.push(
      <p
        key={index}
        className="landing-code font-mono text-sm leading-[1.57] text-landing-ink/90"
      >
        {line}
      </p>,
    );
  });

  flushList();

  return <div className="space-y-4">{blocks}</div>;
}

export function PromptPreview() {
  return (
    <div className="landing-demo border border-landing-border bg-landing-surface-lowest">
      <div className="grid lg:grid-cols-2">
        <div className="landing-demo-panel flex flex-col border-b border-landing-border px-6 py-8 lg:border-r lg:border-b-0 lg:px-10">
          <p className="landing-label-caps text-landing-muted">What you write</p>
          <p className="mt-5 font-display text-[1.625rem] leading-snug text-pretty text-landing-ink lg:mt-6 lg:text-[2.5rem] lg:leading-[3rem]">
            {LANDING_EXAMPLE_BRIEF}
          </p>
        </div>

        <div className="landing-demo-panel flex flex-col px-6 py-8 lg:px-10">
          <p className="landing-label-caps text-landing-muted">
            What you paste into Claude, Cursor, or ChatGPT
          </p>
          <div className="landing-output-scroll mt-5 flex-1 pr-1 lg:mt-6">
            <StructuredOutput text={LANDING_EXAMPLE_OUTPUT} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PromptPreviewMobile() {
  return (
    <div className="space-y-10 lg:hidden">
      <div>
        <p className="landing-label-caps text-landing-muted">What you write</p>
        <div className="mt-4 border border-landing-border bg-landing-surface-lowest px-5 py-6">
          <p className="font-display text-[1.625rem] leading-snug text-landing-ink">
            {LANDING_EXAMPLE_BRIEF}
          </p>
        </div>
      </div>

      <div>
        <p className="landing-label-caps text-landing-muted">
          What you paste into Claude, Cursor, or ChatGPT
        </p>
        <div className="landing-output-scroll mt-4 border border-landing-border bg-landing-surface-well px-5 py-6 pr-3">
          <StructuredOutput text={LANDING_EXAMPLE_OUTPUT} />
        </div>
      </div>
    </div>
  );
}