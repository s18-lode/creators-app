"use client";

import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ImageIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-client";
import { AVATAR_MIN_SIZE_PX } from "@/lib/constants";

import { onboardingApi } from "../api";
import { cropImage } from "../image";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

type CropPhotoDialogProps = {
  src: string | null;
  onClose: () => void;
  onSaved: (url: string) => void;
};

export function CropPhotoDialog({ src, onClose, onSaved }: CropPhotoDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [status, setStatus] = useState<"editing" | "saving" | "failed">("editing");
  const [failureMessage, setFailureMessage] = useState("");
  // The crop circle is 280px inside a 376px preview in the designs; keep that ratio on small screens.
  const [previewWidth, setPreviewWidth] = useState(376);
  const cropDiameter = Math.round(previewWidth * (280 / 376));

  const handleCropComplete = useCallback((_: Area, pixels: Area) => setArea(pixels), []);

  function close() {
    if (status === "saving") return;
    setStatus("editing");
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    onClose();
  }

  async function save() {
    if (!src || !area) return;
    setStatus("saving");
    try {
      const { url } = await onboardingApi.uploadAvatar(await cropImage(src, area));
      onSaved(url);
      setStatus("editing");
      onClose();
    } catch (error) {
      setFailureMessage(getErrorMessage(error));
      setStatus("failed");
    }
  }

  const failed = status === "failed";

  return (
    <DialogPrimitive.Root open={Boolean(src)} onOpenChange={(open) => !open && close()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-white/20 data-[state=open]:animate-fade-in" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[95dvh] w-[calc(100%-2rem)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-5 overflow-y-auto rounded-[20px] bg-white p-6 font-inter shadow-[0_12px_40px_rgb(0_0_0/0.25)] focus:outline-none data-[state=open]:animate-pop-in sm:p-8">
          <div className="flex flex-col items-center gap-2 text-center">
            <DialogPrimitive.Title className="text-[22px] leading-[27px] font-bold text-ink-soft">
              {failed ? "Upload failed" : "Crop your photo"}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="text-sm leading-4 text-muted">
              {failed
                ? failureMessage || "Check your connection and try again."
                : `For best results, use a PNG or JPG image at least ${AVATAR_MIN_SIZE_PX} × ${AVATAR_MIN_SIZE_PX}px.`}
            </DialogPrimitive.Description>
          </div>

          <div
            ref={(element) => {
              if (element) setPreviewWidth(element.clientWidth);
            }}
            className="relative aspect-square w-full overflow-hidden rounded-xl bg-surface-warm"
          >
            {failed ? (
              <div className="flex size-full flex-col items-center justify-center gap-2 text-xs text-muted">
                <WarningCircleIcon className="size-7 text-error" aria-hidden />
                Upload failed
              </div>
            ) : (
              src && (
                <Cropper
                  image={src}
                  crop={crop}
                  zoom={zoom}
                  minZoom={MIN_ZOOM}
                  maxZoom={MAX_ZOOM}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={handleCropComplete}
                  cropSize={{ width: cropDiameter, height: cropDiameter }}
                  style={{ cropAreaStyle: { border: "2px solid #fff", color: "rgb(0 0 0 / 0.3)" } }}
                />
              )
            )}
          </div>

          {!failed && (
            <label className="flex w-full items-center gap-3 text-muted">
              <ImageIcon className="size-4 shrink-0" aria-hidden />
              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                aria-label="Zoom"
                className="h-1 flex-1 cursor-pointer accent-ink"
              />
              <ImageIcon className="size-5 shrink-0" aria-hidden />
            </label>
          )}

          <div className="flex w-full items-center gap-3">
            <button
              type="button"
              onClick={close}
              disabled={status === "saving"}
              className="flex-1 py-3.5 text-base font-medium text-muted hover:text-ink"
            >
              Cancel
            </button>
            <Button
              size="lg"
              className="flex-1 font-medium sm:w-[206px] sm:flex-none"
              onClick={save}
              disabled={!area}
              loading={status === "saving"}
              loadingText="Saving…"
            >
              {failed ? "Try Again" : "Save Photo"}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
