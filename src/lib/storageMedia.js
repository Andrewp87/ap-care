// Private Supabase Storage helpers for Sapling by AP Care.
// - Never uses public buckets or permanent public URLs.
// - Every object lives under <setting_id>/... and is read only via short-lived signed URLs.

const PHOTO_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SCR_MIME_TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const signedUrlCache = new Map();

function sanitizeExtension(file) {
  const mime = String(file?.type || "").toLowerCase();
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "application/pdf") return "pdf";
  const name = String(file?.name || "").toLowerCase();
  const ext = name.includes(".") ? name.split(".").pop().replace(/[^a-z0-9]/g, "") : "";
  return ext || "bin";
}

function makeUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function validateUploadFile(file, kind = "photo") {
  if (!file) return "Please choose a file to upload.";
  const allowed = kind === "scr" ? SCR_MIME_TYPES : PHOTO_MIME_TYPES;
  const mime = String(file.type || "").toLowerCase();
  if (!allowed.has(mime)) {
    return kind === "scr"
      ? "Please upload a PDF, JPG, PNG, or WebP certificate file."
      : "Please upload a JPG, PNG, or WebP photo.";
  }
  if (Number(file.size || 0) > MAX_UPLOAD_BYTES) {
    return "File is larger than 5 MB. Please choose a smaller photo or PDF.";
  }
  return "";
}

export async function uploadPrivateFile({
  supabaseUrl,
  anonKey,
  accessToken,
  bucket,
  objectPath,
  file,
}) {
  if (!supabaseUrl || !anonKey || !accessToken) {
    throw new Error("Sign in to upload files.");
  }
  const encodedPath = objectPath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");

  const res = await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": file.type || "application/octet-stream",
      "x-upsert": "false",
    },
    body: file,
  });

  const text = await res.text();
  if (!res.ok) {
    let msg = `Upload failed (HTTP ${res.status})`;
    try {
      const parsed = JSON.parse(text);
      msg = parsed?.message || parsed?.error || msg;
    } catch {
      if (text) msg = text;
    }
    throw new Error(msg);
  }
  return {
    path: objectPath,
    mime: file.type || "application/octet-stream",
    fileName: file.name || objectPath.split("/").pop(),
  };
}

export function buildChildMediaPath(settingId, childId, file) {
  const ext = sanitizeExtension(file);
  return `${settingId}/${childId}/${makeUuid()}.${ext}`;
}

export function buildScrDocumentPath(settingId, scrId, docType, file) {
  const ext = sanitizeExtension(file);
  const safeType = String(docType || "doc").replace(/[^a-z0-9_-]/gi, "").toLowerCase();
  return `${settingId}/${scrId}/${safeType}-${makeUuid()}.${ext}`;
}

export async function createPrivateSignedUrl({
  supabaseUrl,
  anonKey,
  accessToken,
  bucket,
  objectPath,
  expiresIn = 900,
}) {
  if (!supabaseUrl || !anonKey || !accessToken || !bucket || !objectPath) return null;
  const cacheKey = `${bucket}:${objectPath}`;
  const cached = signedUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now() + 30000) {
    return cached.url;
  }

  const encodedPath = objectPath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");

  const res = await fetch(
    `${supabaseUrl}/storage/v1/object/sign/${encodeURIComponent(bucket)}/${encodedPath}`,
    {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ expiresIn }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const signedPath = data?.signedURL || data?.signedUrl || "";
  if (!signedPath) return null;
  const fullUrl = signedPath.startsWith("http")
    ? signedPath
    : `${supabaseUrl}/storage/v1${signedPath.startsWith("/") ? signedPath : `/${signedPath}`}`;

  signedUrlCache.set(cacheKey, {
    url: fullUrl,
    expiresAt: Date.now() + expiresIn * 1000,
  });
  return fullUrl;
}
