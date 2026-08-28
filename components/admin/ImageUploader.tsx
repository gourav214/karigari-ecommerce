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
  const [dragOver, setDragOver] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    const uploaded: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.append("file", file);
        const res = await authedFetch("/api/admin/upload", { method: "POST", body: form });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          uploaded.push(data.url);
        } else {
          setError(data.error ?? "Upload failed");
          break;
        }
      }
    } catch {
      setError("Could not reach the server — check your connection and try again");
    } finally {
      if (uploaded.length > 0) onChange([...images, ...uploaded]);
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeImage(url: string) {
    onChange(images.filter((img) => img !== url));
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-wrap gap-3 rounded-[2px] p-2 transition-colors ${
          dragOver ? "bg-primary-50 outline outline-2 outline-dashed outline-primary" : ""
        }`}
      >
        {images.map((url) => (
          <div key={url} className="group relative h-20 w-20 shrink-0 overflow-hidden border border-border">
            <Image src={url} alt="" fill sizes="80px" className="object-cover" />
            {/* Hover overlay covers the whole thumbnail, not just a small
                corner button — easier to hit, and reads as "this image is
                editable" rather than "here's a tiny delete icon". */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/40 group-hover:opacity-100">
              <button
                type="button"
                onClick={() => removeImage(url)}
                aria-label="Remove image"
                className="flex h-7 w-7 items-center justify-center bg-bg text-error"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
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
      <p className="mt-1.5 text-[11px] text-ink-secondary">Drag photos in, or click to browse.</p>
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
