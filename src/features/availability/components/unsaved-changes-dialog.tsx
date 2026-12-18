"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";

/** What the creator was trying to do when we stopped them. */
export type BlockedAction =
  { type: "leave"; href: string } | { type: "switch-tab"; tabLabel: string };

type UnsavedChangesDialogProps = {
  action: BlockedAction | null;
  subject: "availability" | "pricing";
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onKeepEditing: () => void;
};

export function UnsavedChangesDialog({
  action,
  subject,
  saving,
  onSave,
  onDiscard,
  onKeepEditing,
}: UnsavedChangesDialogProps) {
  const what = subject === "availability" ? "weekly hours" : "prices";
  const description =
    action?.type === "switch-tab"
      ? `You changed your ${what}. Save them before switching to ${action.tabLabel}, or they'll be lost.`
      : `You changed your ${what}. If you leave now, these changes won't be saved.`;

  return (
    <Dialog open={Boolean(action)} onOpenChange={(open) => !open && !saving && onKeepEditing()}>
      <DialogContent size="sm" showClose={false} className="text-center">
        <DialogHeader
          title={`Save changes to ${subject}?`}
          description={description}
          className="items-center pr-0"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="secondary" onClick={onDiscard} disabled={saving}>
            Discard
          </Button>
          <Button onClick={onSave} loading={saving}>
            {action?.type === "leave" ? "Save and leave" : "Save"}
          </Button>
        </div>
        <button
          type="button"
          onClick={onKeepEditing}
          disabled={saving}
          className="text-sm font-medium text-muted hover:text-ink"
        >
          Keep editing
        </button>
      </DialogContent>
    </Dialog>
  );
}
