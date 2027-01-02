// Supabase Auth MFA (TOTP -> aal2) and password recovery helpers (Part 3.9).

export function decodeJwtPayload(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    return JSON.parse(globalThis.atob(padded));
  } catch {
    return null;
  }
}

export function getTokenAal(token) {
  const payload = decodeJwtPayload(token);
  return payload?.aal || "aal1";
}

export async function fetchAuthUserFactors(supabaseUrl, anonKey, accessToken) {
  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: "GET",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${text || "Could not load sign-in security details"}`);
  }
  const data = text ? JSON.parse(text) : {};
  const factors = Array.isArray(data?.factors) ? data.factors : [];
  return { user: data, factors };
}

export async function enrollTotpFactor(supabaseUrl, anonKey, accessToken, friendlyName = "AP Care Authenticator") {
  let finalFriendlyName = String(friendlyName || "AP Care Authenticator").trim();
  try {
    const { factors } = await fetchAuthUserFactors(supabaseUrl, anonKey, accessToken);
    const staleUnverified = (factors || []).filter(
      (f) => f.factor_type === "totp" && f.status === "unverified"
    );
    for (const stale of staleUnverified) {
      await unenrollTotpFactor(supabaseUrl, anonKey, accessToken, stale.id).catch(() => {});
    }
    const existingNames = new Set(
      (factors || [])
        .filter((f) => f.status === "verified")
        .map((f) => String(f.friendly_name || "").toLowerCase())
    );
    if (existingNames.has(finalFriendlyName.toLowerCase())) {
      finalFriendlyName = `${finalFriendlyName} #${existingNames.size + 1}`;
    }
  } catch {
    // non-fatal: proceed to enroll
  }

  const res = await fetch(`${supabaseUrl}/auth/v1/factors`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      factor_type: "totp",
      friendly_name: finalFriendlyName,
    }),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data?.msg || data?.message || data?.error_description || `HTTP ${res.status}`);
  }
  return data;
}

export async function verifyTotpFactor(supabaseUrl, anonKey, accessToken, factorId, code) {
  const cleanCode = String(code || "").replace(/\D/g, "");
  if (!/^\d{6}$/.test(cleanCode)) {
    throw new Error("Enter the 6-digit code from your authenticator app.");
  }

  const chRes = await fetch(`${supabaseUrl}/auth/v1/factors/${encodeURIComponent(factorId)}/challenge`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
  });
  const chText = await chRes.text();
  const chData = chText ? JSON.parse(chText) : {};
  if (!chRes.ok || !chData?.id) {
    throw new Error(chData?.msg || chData?.message || "Could not start two-step verification.");
  }

  const vRes = await fetch(`${supabaseUrl}/auth/v1/factors/${encodeURIComponent(factorId)}/verify`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      challenge_id: chData.id,
      code: cleanCode,
    }),
  });
  const vText = await vRes.text();
  const vData = vText ? JSON.parse(vText) : {};
  if (!vRes.ok || !vData?.access_token) {
    throw new Error(vData?.msg || vData?.message || vData?.error_description || "Code not accepted. Check your authenticator app and try again.");
  }
  return vData;
}

export async function unenrollTotpFactor(supabaseUrl, anonKey, accessToken, factorId) {
  const res = await fetch(`${supabaseUrl}/auth/v1/factors/${encodeURIComponent(factorId)}`, {
    method: "DELETE",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Could not remove authenticator factor.");
  }
  return true;
}

export async function requestPasswordReset(supabaseUrl, anonKey, email, redirectTo) {
  const url = `${supabaseUrl}/auth/v1/recover${redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : ""}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      apikey: anonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email: String(email || "").trim() }),
  });
  if (!res.ok && res.status >= 500) {
    throw new Error("Could not reach the sign-in service. Please try again.");
  }
  return true;
}

export async function updatePasswordWithToken(supabaseUrl, anonKey, accessToken, newPassword) {
  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: "PUT",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password: newPassword }),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data?.msg || data?.message || data?.error_description || "Could not update password.");
  }
  return data;
}
