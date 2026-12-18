"use client";

import { useRef, useState } from "react";
import { PlusIcon, UserIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

import { AVATAR_ERRORS, readAvatarFile } from "../image";
import { CropPhotoDialog } from "./crop-photo-dialog";
import { ProfileFieldError } from "./profile-field";

type AvatarUploadProps = {
  value?: string;
  error?: string;
  onChange: (url: string) => void;
};

export function AvatarUpload({ value, error, onChange }: AvatarUploadProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  async function handleFile(file?: File) {
    if (!file) return;
    const result = await readAvatarFile(file);
    if ("problem" in result) {
      setFileError(AVATAR_ERRORS[result.problem]);
      return;
    }
    setFileError(null);
    setSource(result.src);
  }

  const message = fileError ?? error;

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        aria-label={value ? "Change profile photo" : "Upload profile photo"}
        className={cn(
          "relative size-[90px] rounded-full bg-[#d9d9d9] transition hover:brightness-95",
          message && "ring-[1.5px] ring-error ring-offset-2",
        )}
      >
        <span className="flex size-full items-center justify-center overflow-hidden rounded-full">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- data URL from the cropper
            <img src={value} alt="" className="size-full object-cover" />
          ) : (
            <UserIcon className="size-[45px] text-[#808080]" weight="regular" aria-hidden />
          )}
        </span>
        <span className="absolute right-0.5 bottom-0.5 flex size-[22px] items-center justify-center rounded-full bg-ink-soft text-white ring-2 ring-white">
          <PlusIcon weight="bold" className="size-3" aria-hidden />
        </span>
      </button>

      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = ""; // so picking the same file again still fires onChange
        }}
      />

      {message && (
        <ProfileFieldError className="max-w-64 justify-center text-center">
          {message}
        </ProfileFieldError>
      )}

      <CropPhotoDialog
        src={source}
        onClose={() => setSource(null)}
        onSaved={(url) => {
          setFileError(null);
          onChange(url);
        }}
      />
    </div>
  );
}
