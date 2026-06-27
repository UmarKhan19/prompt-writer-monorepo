"use client";

import type { PromptVersion } from "../lib/thread-storage";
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
  displayedPrompt: string;
  onRegenerate: () => void;
  onRefine: (instruction: string) => void;
  versions: PromptVersion[];
  selectedVersion: number | null;
  onSelectVersion: (version: number | null) => void;
  isViewingPastVersion: boolean;
  copyHighlighted: boolean;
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
  displayedPrompt,
  onRegenerate,
  onRefine,
  versions,
  selectedVersion,
  onSelectVersion,
  isViewingPastVersion,
  copyHighlighted,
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
            displayedPrompt={displayedPrompt}
            onRegenerate={onRegenerate}
            versions={versions}
            selectedVersion={selectedVersion}
            onSelectVersion={onSelectVersion}
            isStreaming={isGenerating && selectedVersion === null}
            isViewingPastVersion={isViewingPastVersion}
            copyHighlighted={copyHighlighted}
            onStop={onStop}
            embedded
          />
          <RefineBar
            onRefine={onRefine}
            disabled={isGenerating}
            visible={versions.length > 0}
          />
        </div>
      </div>
    </div>
  );
}
