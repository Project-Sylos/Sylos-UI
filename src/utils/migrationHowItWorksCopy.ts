// Copyright 2025 Sylos contributors
// SPDX-License-Identifier: LGPL-2.1-or-later

/**
 * Interim in-app source of truth for the migration lifecycle explainer.
 * Intended to move to hosted markdown / wiki later without changing the modal UX.
 */

export type MigrationHowItWorksSection = {
  title: string;
  body: string;
};

export const MIGRATION_HOW_IT_WORKS = {
  title: "How migrations work",
  ctaLabel: "How does this work?",
  helpRowTitle: "How migrations work",
  helpRowDescription: "A short overview of discovery, copy, and optional source removal",
  intro:
    "Sylos moves data one way: from a source you choose to a destination you choose. You preview and adjust each stage before anything permanent happens.",
  sections: [
    {
      title: "1. Source and destination",
      body: "Pick the services and folders for where data comes from and where it goes. Both sides must be configured before discovery can start.",
    },
    {
      title: "2. Discovery",
      body: "Discovery scans both sides to learn what is there and how they differ. That scan builds the copy plan: what would be copied if you continue.",
    },
    {
      title: "3. Review the copy plan",
      body: "Before any copy runs, review the plan. Exclude items you do not want, fix naming issues, and adjust the selection. Start copying only when you are ready.",
    },
    {
      title: "4. Copy",
      body: "Copy moves the selected items to the destination. When it finishes, review the results: successes, failures, and anything left pending for retry.",
    },
    {
      title: "5. Optional source removal",
      body: "After a successful copy, you can review a plan to remove matching items from the source. This step is optional. Excluded items stay on the source.",
    },
    {
      title: "6. Retries",
      body: "At any review stage you can mark failed items for retry. That queues them to run again when you resume that stage, so you can clear problems without restarting the whole migration.",
    },
  ] satisfies MigrationHowItWorksSection[],
  closeLabel: "Close",
} as const;
