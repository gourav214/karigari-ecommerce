"use client";

import { useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { useAdminAuth } from "@/lib/context/AdminAuthContext";

export default function ImageUploader({
  images,
  onChange
}: {
  images: string[];
  onChange: (images: string[]) => void;
}) {
  const { authedFetch } = useAdminAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      const res = await authedFetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok) {
        uploaded.push(data.url);
      } else {
        setError(data.error ?? "Upload failed");
        break;
      }
    }
    if (uploaded.length > 0) onChange([...images, ...uploaded]);
    setUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeImage(url: string) {
    onChange(images.filter((img) => img !== url));
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((url) => (
          <div key={url} className="group relative h-20 w-20 shrink-0 overflow-hidden border border-border">
            <Image src={url} alt="" fill sizes="80px" className="object-cover" />
            <button
              type="button"
              onClick={() => removeImage(url)}
              aria-label="Remove image"
              className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center bg-bg/90 text-error opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X size={12} aria-hidden="true" />
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 border border-dashed border-border text-ink-secondary transition-colors hover:border-primary hover:text-primary-dark disabled:opacity-60"
        >
          {uploading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Upload size={18} aria-hidden="true" />}
          <span className="text-[10px]">{uploading ? "Uploading…" : "Add photo"}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      {error && <p className="mt-2 text-xs text-error">{error}</p>}
    </div>
  );
}
