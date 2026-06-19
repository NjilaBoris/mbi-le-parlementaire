"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";

interface PostEditorProps {
  postId?: string; // present when editing
  initialValues?: {
    title: string;
    excerpt: string | null;
    content: string;
    published: boolean;
    imageId: string | null;
  };
}

const MAX_IMAGE_MB = 5;

export default function PostEditor({ postId, initialValues }: PostEditorProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [excerpt, setExcerpt] = useState(initialValues?.excerpt ?? "");
  const [content, setContent] = useState(initialValues?.content ?? "");
  const [published, setPublished] = useState(initialValues?.published ?? false);

  // imageId is what we actually send to the post API.
  const [imageId, setImageId] = useState<string | null>(initialValues?.imageId ?? null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialValues?.imageId ? `/api/images/${initialValues.imageId}` : null
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | null) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("That file isn't an image. Try a JPG, PNG, or WEBP.");
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setImageError(`Image is too large. Keep it under ${MAX_IMAGE_MB}MB.`);
      return;
    }

    setImageError(null);

    // Show an instant local preview while the real upload happens in the background.
    const localPreview = URL.createObjectURL(file);
    setImagePreview(localPreview);
    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Upload failed");
      }

      setImageId(data.id);
      // Swap to the real, DB-backed URL once upload succeeds.
      setImagePreview(data.url);
      URL.revokeObjectURL(localPreview);
    } catch (err) {
      setImageError(err instanceof Error ? err.message : "Couldn't upload the image.");
      setImagePreview(initialValues?.imageId ? `/api/images/${initialValues.imageId}` : null);
    } finally {
      setIsUploadingImage(false);
    }
  }

  function handleFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleFile(e.target.files?.[0] ?? null);
  }

  function handleRemoveImage() {
    if (imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageId(null);
    setImagePreview(null);
    setImageError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0] ?? null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);

    if (!title.trim() || !content.trim()) {
      setSubmitError("Title and content are required.");
      return;
    }
    if (isUploadingImage) {
      setSubmitError("Hang on — the image is still uploading.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = { title, excerpt, content, imageId, published };

      const res = await fetch(postId ? `/api/posts/${postId}` : "/api/posts", {
        method: postId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't save the post.");

      router.push("/dashboard/posts");
      router.refresh();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Couldn't save the post.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8"
    >
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {postId ? "Edit post" : "New post"}
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Fields marked with an asterisk are required.
        </p>
      </div>

      {/* Cover image */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Cover image
        </label>

        {imagePreview ? (
          <div className="group relative overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
            <img
              src={imagePreview}
              alt="Post cover preview"
              className="h-56 w-full object-cover sm:h-72"
            />

            {isUploadingImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <span className="rounded-md bg-black/70 px-3 py-1.5 text-sm text-white">
                  Uploading…
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={handleRemoveImage}
              aria-label="Remove image"
              disabled={isUploadingImage}
              className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full bg-black/70 p-1.5 text-white transition hover:bg-black/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
              </svg>
            </button>

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent px-3 py-2">
              <span className="truncate text-xs text-white/90">
                {imageId ? "Saved image" : "Local preview"}
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingImage}
                className="rounded-md bg-white/15 px-2 py-1 text-xs font-medium text-white backdrop-blur transition hover:bg-white/25 disabled:opacity-50"
              >
                Replace
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
            }}
            className={`flex h-56 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-center transition sm:h-72 ${
              isDragging
                ? "border-indigo-400 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/30"
                : "border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7 text-zinc-400" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-5-5L5 21" />
            </svg>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              <span className="font-medium text-indigo-600 dark:text-indigo-400">
                Click to upload
              </span>{" "}
              or drag an image here
            </p>
            <p className="text-xs text-zinc-400">PNG, JPG, or WEBP up to {MAX_IMAGE_MB}MB</p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className="hidden"
        />

        {imageError && <p className="text-sm text-red-600 dark:text-red-400">{imageError}</p>}
      </div>

      {/* Title */}
      <div className="space-y-1.5">
        <label htmlFor="title" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your post a clear, specific title"
          required
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />
      </div>

      {/* Excerpt */}
      <div className="space-y-1.5">
        <label htmlFor="excerpt" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Excerpt
        </label>
        <input
          id="excerpt"
          type="text"
          value={excerpt ?? ""}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="A one-line summary shown in the post list"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />
      </div>

      {/* Content */}
      <div className="space-y-1.5">
        <label htmlFor="content" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Content <span className="text-red-500">*</span>
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write the post here…"
          required
          rows={12}
          className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />
      </div>

      {/* Published toggle */}
      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={published}
          onChange={(e) => setPublished(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
        />
        Published (visible on the public blog)
      </label>

      {submitError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400">
          {submitError}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 border-t border-zinc-100 pt-6 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => router.push("/dashboard/posts")}
          className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || isUploadingImage}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving…" : postId ? "Save changes" : "Create post"}
        </button>
      </div>
    </form>
  );
}
