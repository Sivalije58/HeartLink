"use client";

import { useState, ChangeEvent } from "react";

interface ProfilePhotoUploadProps {
  currentImageUrl?: string;
  onUploadSuccess?: (url: string, publicId: string) => void;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function ProfilePhotoUpload({
  currentImageUrl,
  onUploadSuccess,
}: ProfilePhotoUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    currentImageUrl ?? null
  );
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setUploadedUrl(null);

    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPEG, PNG, and WebP formats are allowed.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError("Image must not exceed 5 MB.");
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleUpload() {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/profile-photo", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to upload image.");
        return;
      }

      setUploadedUrl(data.url);
      setSelectedFile(null);
      if (onUploadSuccess) {
        onUploadSuccess(data.url, data.publicId);
      }
    } catch {
      setError("Error communicating with the server.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 p-4 border rounded-xl max-w-sm">
      <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center border">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Profile photo preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-sm text-gray-500">No image</span>
        )}
      </div>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="text-sm file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-pink-600 file:text-white hover:file:bg-pink-700 cursor-pointer"
      />

      {error && <p className="text-sm text-red-600 text-center">{error}</p>}

      {selectedFile && (
        <button
          type="button"
          onClick={handleUpload}
          disabled={isUploading}
          className="px-5 py-2 rounded-lg bg-pink-600 text-white font-medium hover:bg-pink-700 disabled:opacity-50"
        >
          {isUploading ? "Uploading..." : "Save profile photo"}
        </button>
      )}

      {uploadedUrl && (
        <p className="text-sm text-green-600 text-center">
          Image successfully uploaded to Cloudinary!
        </p>
      )}
    </div>
  );
}