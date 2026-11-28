// Copyright 2025 Sylos contributors
// SPDX-License-Identifier: LGPL-2.1-or-later

import { useEffect } from "react";
import { BookOpen, X } from "lucide-react";
import { MIGRATION_HOW_IT_WORKS } from "../utils/migrationHowItWorksCopy";
import "./ConfirmDialog.css";
import "./MigrationHowItWorksModal.css";

type MigrationHowItWorksModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function MigrationHowItWorksModal({
  open,
  onClose,
}: MigrationHowItWorksModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const copy = MIGRATION_HOW_IT_WORKS;

  return (
    <div
      className="confirm-dialog__overlay migration-how-it-works__overlay"
      onClick={onClose}
    >
      <div
        className="confirm-dialog__content migration-how-it-works"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="migration-how-it-works-title"
      >
        <button
          type="button"
          className="migration-how-it-works__dismiss"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} strokeWidth={2.4} aria-hidden />
        </button>
        <div className="migration-how-it-works__header">
          <h2
            id="migration-how-it-works-title"
            className="confirm-dialog__title migration-how-it-works__title"
          >
            <BookOpen size={22} aria-hidden />
            {copy.title}
          </h2>
          <p className="migration-how-it-works__intro">{copy.intro}</p>
        </div>

        <div className="migration-how-it-works__body">
          <ol className="migration-how-it-works__sections">
            {copy.sections.map((section) => (
              <li key={section.title} className="migration-how-it-works__section">
                <h3 className="migration-how-it-works__section-title">
                  {section.title}
                </h3>
                <p className="migration-how-it-works__section-body">
                  {section.body}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="migration-how-it-works__actions">
          <button
            type="button"
            className="migration-how-it-works__close"
            onClick={onClose}
          >
            {copy.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
