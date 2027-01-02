import React, { useEffect, useState } from "react";
import { createPrivateSignedUrl } from "../lib/storageMedia";

// Renders a private Supabase Storage image thumbnail using a short-lived signed URL,
// or a secure "Open document" button for PDFs/certificates.
export default function PrivateMediaPreview({
  supabaseUrl,
  anonKey,
  accessToken,
  bucket = "child-media",
  objectPath = "",
  label = "Attachment",
  isDocument = false,
}) {
  const [signedUrl, setSignedUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isDocument || !objectPath || !supabaseUrl || !anonKey || !accessToken) return;
    let active = true;
    setLoading(true);
    setError("");
    createPrivateSignedUrl({
      supabaseUrl,
      anonKey,
      accessToken,
      bucket,
      objectPath,
      expiresIn: 900,
    })
      .then((url) => {
        if (!active) return;
        if (url) setSignedUrl(url);
        else setError("Photo preview unavailable");
      })
      .catch(() => {
        if (active) setError("Photo preview unavailable");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [supabaseUrl, anonKey, accessToken, bucket, objectPath, isDocument]);

  if (!objectPath) return null;

  const handleOpenDoc = async () => {
    setLoading(true);
    setError("");
    try {
      const url = await createPrivateSignedUrl({
        supabaseUrl,
        anonKey,
        accessToken,
        bucket,
        objectPath,
        expiresIn: 300,
      });
      if (!url) {
        setError("Could not open secure document.");
        return;
      }
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      setError("Could not open secure document.");
    } finally {
      setLoading(false);
    }
  };

  if (isDocument) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleOpenDoc}
          disabled={loading}
          className="text-xs font-medium text-[#0B5D44] underline hover:text-[#084431] disabled:opacity-60"
        >
          {loading ? "Opening..." : `View ${label}`}
        </button>
        {error && <span className="text-[11px] text-red-700">{error}</span>}
      </span>
    );
  }

  if (loading) {
    return <p className="text-xs text-stone-500 mt-1">Loading secure photo…</p>;
  }
  if (error || !signedUrl) {
    return (
      <p className="text-xs text-stone-500 mt-1">
        Photo attached ({label})
      </p>
    );
  }

  return (
    <div className="mt-2">
      <a href={signedUrl} target="_blank" rel="noopener noreferrer" className="inline-block">
        <img
          src={signedUrl}
          alt={label}
          className="max-h-48 rounded-lg border border-stone-200 object-cover shadow-sm"
          loading="lazy"
        />
      </a>
    </div>
  );
}
