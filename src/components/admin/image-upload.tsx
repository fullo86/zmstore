"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImageOff, ImagePlus, Link2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_IMAGE_SIZE } from "@/lib/image-path";
import { cn } from "@/lib/utils";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const ALLOWED_NAME = /\.(jpe?g|png|webp|avif)$/i;

interface UploadItem {
  key: string;
  src?: string;
  file?: File;
  preview?: string;
}

export interface ImageUploadProps {
  name: string;
  multiple?: boolean;
  defaultValue?: string | string[] | null;
  maxFiles?: number;
  label?: string;
  error?: string;
}

function normalizeSources(value: string | string[] | null | undefined): string[] {
  const raw = Array.isArray(value) ? value : String(value ?? "").split(/[\n,]+/);
  return raw.map((item) => item.trim()).filter(Boolean);
}

function revokePreview(item: UploadItem) {
  if (item.preview) URL.revokeObjectURL(item.preview);
}

export function ImageUpload({
  name,
  multiple = false,
  defaultValue,
  maxFiles = 10,
  label,
  error,
}: ImageUploadProps) {
  const inputId = useId();
  const pickerRef = useRef<HTMLInputElement>(null);
  const initialSources = normalizeSources(defaultValue);
  const lastSignature = useRef(initialSources.join("\n"));
  const [items, setItems] = useState<UploadItem[]>(() =>
    initialSources.map((src, index) => ({ key: `existing-${index}-${src}`, src })),
  );
  const [urlInput, setUrlInput] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const limit = multiple ? maxFiles : 1;

  useEffect(() => {
    const next = normalizeSources(defaultValue);
    const signature = next.join("\n");
    if (signature === lastSignature.current) return;
    lastSignature.current = signature;
    itemsRef.current.forEach(revokePreview);
    setItems(next.map((src, index) => ({ key: `existing-${index}-${src}`, src })));
    setLocalError(null);
  }, [defaultValue]);

  useEffect(() => {
    return () => itemsRef.current.forEach(revokePreview);
  }, []);

  function validateFiles(files: File[]): string | null {
    for (const file of files) {
      if (file.size <= 0) return "File gambar kosong atau tidak valid.";
      if (file.size > MAX_IMAGE_SIZE) return `Ukuran gambar "${file.name}" maksimal 5 MB`;
      const extensionOk = ALLOWED_NAME.test(file.name);
      const typeOk = !file.type || ALLOWED_TYPES.has(file.type.toLowerCase());
      if (!extensionOk || !typeOk) return "Format harus JPG, PNG, WebP, atau AVIF";
    }
    return null;
  }

  function buildFileItem(file: File): UploadItem {
    return {
      key: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    };
  }

  function addFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (!files.length) return;
    setLocalError(null);

    const incoming = multiple ? files : files.slice(0, 1);
    const validationError = validateFiles(incoming);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    if (multiple && items.length + incoming.length > limit) {
      setLocalError(`Maksimal ${limit} gambar.`);
      return;
    }

    if (multiple) {
      setItems((current) => [...current, ...incoming.map(buildFileItem)]);
    } else {
      items.forEach(revokePreview);
      setItems(incoming.map(buildFileItem));
    }
  }

  function removeItem(index: number) {
    setLocalError(null);
    setItems((current) => {
      const removed = current[index];
      if (removed) revokePreview(removed);
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  function moveItem(index: number, direction: -1 | 1) {
    setItems((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  function addUrl() {
    const url = urlInput.trim();
    setLocalError(null);

    if (!url) {
      setLocalError("Masukkan URL gambar terlebih dahulu.");
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      setLocalError("URL gambar tidak valid.");
      return;
    }
    if (parsed.protocol !== "https:") {
      setLocalError("URL gambar harus diawali https://");
      return;
    }

    if (multiple && items.length >= limit) {
      setLocalError(`Maksimal ${limit} gambar.`);
      return;
    }

    const nextItem: UploadItem = { key: crypto.randomUUID(), src: url };
    if (multiple) {
      setItems((current) => [...current, nextItem]);
    } else {
      items.forEach(revokePreview);
      setItems([nextItem]);
    }
    setUrlInput("");
  }

  function attachFile(input: HTMLInputElement | null, file: File) {
    if (!input || typeof DataTransfer === "undefined") return;
    if (input.files?.[0] === file) return;
    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      input.files = transfer.files;
    } catch {
      // The server still validates; browsers that block this keep the preview
      // visible but cannot submit the hidden input.
    }
  }

  return (
    <div className="space-y-2">
      {label && <Label htmlFor={inputId}>{label}</Label>}

      <button
        type="button"
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 border border-dashed px-4 py-6 text-center transition-colors",
          dragging ? "border-gold bg-gold/5" : "border-ink/20 bg-white hover:border-ink/40",
        )}
        onClick={() => pickerRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <Upload className="size-5 text-gold-dark" />
        <span className="text-xs font-semibold uppercase tracking-[0.12em]">
          {multiple ? "Pilih atau seret gambar" : "Pilih atau seret gambar"}
        </span>
        <span className="text-[0.68rem] text-muted">
          JPG, PNG, WebP, AVIF · maks. 5 MB{multiple ? ` · maks. ${limit} gambar` : ""}
        </span>
      </button>

      <input
        id={inputId}
        ref={pickerRef}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          if (event.target.files) addFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {items.length > 0 && (
        <ul className={cn("mt-1 grid gap-2", multiple ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1")}>
          {items.map((item, index) => (
            <li key={item.key} className="border border-ink/10 bg-white p-2">
              <div className="relative aspect-square overflow-hidden bg-sand">
                <div className="flex h-full w-full items-center justify-center text-muted">
                  <ImageOff className="size-5" />
                </div>
                {(item.preview || item.src) && (
                  <img
                    src={item.preview ?? item.src}
                    alt={`Pratinjau gambar ${index + 1}`}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                )}
                {multiple && index === 0 && (
                  <span className="absolute left-1 top-1 bg-ink px-1.5 py-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-cream">
                    Utama
                  </span>
                )}
                <Button
                  type="button"
                  variant="danger"
                  size="icon"
                  className="absolute right-1 top-1 size-7"
                  aria-label={`Hapus gambar ${index + 1}`}
                  onClick={() => removeItem(index)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>

              {multiple && (
                <div className="mt-2 flex items-center justify-between gap-1">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    className="h-7 px-2 text-[0.58rem]"
                    disabled={index === 0}
                    aria-label={`Naikkan gambar ${index + 1}`}
                    onClick={() => moveItem(index, -1)}
                  >
                    <ArrowUp className="size-3" /> Naik
                  </Button>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    className="h-7 px-2 text-[0.58rem]"
                    disabled={index === items.length - 1}
                    aria-label={`Turunkan gambar ${index + 1}`}
                    onClick={() => moveItem(index, 1)}
                  >
                    <ArrowDown className="size-3" /> Turun
                  </Button>
                </div>
              )}

              {item.file ? (
                <input
                  type="file"
                  name={`${name}_files`}
                  className="hidden"
                  tabIndex={-1}
                  aria-hidden="true"
                  ref={(element) => attachFile(element, item.file as File)}
                />
              ) : (
                item.src && <input type="hidden" name={`${name}_existing`} value={item.src} />
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Marks that the uploader is part of the submitted form, even when all images were removed. */}
      <input type="hidden" name={`${name}_existing`} value="" />

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
          <Input
            value={urlInput}
            onChange={(event) => setUrlInput(event.target.value)}
            placeholder="Atau tempel URL gambar https://…"
            className="pl-9"
            aria-label="URL gambar"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addUrl();
              }
            }}
          />
        </div>
        <Button type="button" variant="outline" size="sm" className="h-11 shrink-0" onClick={addUrl}>
          <ImagePlus className="size-3.5" /> Tambah URL
        </Button>
      </div>

      <p className="text-[0.65rem] text-muted">
        {multiple
          ? "Gambar pertama menjadi gambar utama. Gunakan tombol naik/turun untuk mengubah urutan."
          : "Kosongkan hanya jika gambar memang tidak diperlukan."}
      </p>
      <FieldError message={localError ?? error} />
    </div>
  );
}
