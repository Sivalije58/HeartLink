"use client";

import { useState } from "react";
import ProfilePhotoUpload from "@/components/ProfilePhotoUpload";

export default function ProfilePhotoPage() {
  const [photoData, setPhotoData] = useState<{
    url: string;
    publicId: string;
  } | null>(null);

  return (
    <main className="min-h-screen bg-[#0a0f1d] p-8 flex flex-col items-center justify-center gap-4 text-white">
      <ProfilePhotoUpload
        currentImageUrl={photoData?.url}
        onUploadSuccess={(url, publicId) => {
          setPhotoData({ url, publicId });
          console.log("Uploaded:", url, publicId);
        }}
      />

      {photoData && (
        <p className="text-xs text-gray-400 break-all max-w-sm text-center">
          Public ID: {photoData.publicId}
        </p>
      )}
    </main>
  );
}