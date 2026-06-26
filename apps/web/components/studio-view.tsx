"use client";

import type { UIMessage } from "ai";
import type { PromptVersion } from "../lib/prompt-utils";
import { BriefPanel } from "./brief-panel";
import { RefineBar } from "./refine-bar";
import { ResultPanel } from "./result-panel";
import { WorkspaceMobileNav } from "./workspace-mobile-nav";

type StudioViewProps = {
  brief: string;
  onBriefChange: (value: string) => void;
  onGenerate: () => void;
  onStop?: () => void;
  isGenerating: boolean;
  statusLabel?: string;
  readOnlyBrief: boolean;
  displayedMessage: UIMessage | undefined;
  versions: PromptVersion[];
  selectedVersion: number | null;
  onSelectVersion: (version: number | null) => void;
  isViewingPastVersion: boolean;
  onRegenerate: () => void;
  canRegenerate: boolean;
  copyHighlighted: boolean;
  showRefine: boolean;
  onRefine: (text: string) => void;
  refineDisabled: boolean;
  lastRefine?: string;
  mobilePanel: "brief" | "prompt";
  onMobilePanelChange: (panel: "brief" | "prompt") => void;
  promptReady: boolean;
  resultPanelRef: React.Ref<HTMLElement>;
  mobileStatusMessage?: string | null;
};

export function StudioView({
  brief,
  onBriefChange,
  onGenerate,
  onStop,
  isGenerating,
  statusLabel,
  readOnlyBrief,
  displayedMessage,
  versions,
  selectedVersion,
  onSelectVersion,
  isViewingPastVersion,
  onRegenerate,
  canRegenerate,
  copyHighlighted,
  showRefine,
  onRefine,
  refineDisabled,
  lastRefine,
  mobilePanel,
  onMobilePanelChange,
  promptReady,
  resultPanelRef,
  mobileStatusMessage,
}: StudioViewProps) {
  const showBriefOnMobile = mobilePanel === "brief";
  const showPromptOnMobile = mobilePanel === "prompt";

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <WorkspaceMobileNav
        activePanel={mobilePanel}
        onSelectPanel={onMobilePanelChange}
        showPromptBadge={promptReady}
        statusMessage={mobileStatusMessage}
      />

      <div className="workspace-studio-grid min-h-0 flex-1 overflow-hidden">
        <div
          className={`h-full min-h-0 w-full ${
            showBriefOnMobile ? "flex min-h-0 flex-1 flex-col" : "hidden"
          } lg:flex lg:min-h-0 lg:flex-col`}
        >
          <BriefPanel
            variant="studio"
            brief={brief}
            onBriefChange={onBriefChange}
            onGenerate={onGenerate}
            onStop={onStop}
            isGenerating={isGenerating}
            statusLabel={statusLabel}
            readOnly={readOnlyBrief}
          />
        </div>

        <div
          className={`h-full min-h-0 w-full flex-col overflow-hidden ${
            showPromptOnMobile ? "flex min-h-0 flex-1" : "hidden"
          } lg:flex lg:min-h-0 lg:flex-1`}
        >
          <ResultPanel
            ref={resultPanelRef}
            variant="studio"
            displayedMessage={displayedMessage}
            versions={versions}
            selectedVersion={selectedVersion}
            onSelectVersion={onSelectVersion}
            isStreaming={isGenerating && selectedVersion === null}
            isViewingPastVersion={isViewingPastVersion}
            onRegenerate={onRegenerate}
            canRegenerate={canRegenerate}
            copyHighlighted={copyHighlighted}
            onStop={onStop}
            embedded
          />
          <RefineBar
            onRefine={onRefine}
            disabled={refineDisabled}
            visible={showRefine}
            lastRefine={lastRefine}
            embedded
          />
        </div>
      </div>
    </div>
  );
}