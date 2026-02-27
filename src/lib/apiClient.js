const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:5000";

function getClinicId() {
  try {
    return localStorage.getItem("optaria_clinic_id") || "";
  } catch {
    return "";
  }
}

function getAccessToken() {
  try {
    return localStorage.getItem("optaria_access_token") || "";
  } catch {
    return "";
  }
}

export async function apiFetch(path, options = {}) {
  const url = `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(options.headers || {});

  const clinicId = getClinicId();
  if (clinicId) headers.set("x-clinic-id", clinicId);

  const token = getAccessToken();
  if (token) headers.set("authorization", `Bearer ${token}`);

  if (!headers.has("content-type") && options.body) {
    headers.set("content-type", "application/json");
  }

  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get("content-type") || "";

  let payload = null;
  if (contentType.includes("application/json")) {
    payload = await res.json();
  } else {
    payload = await res.text();
  }

  if (!res.ok) {
    const msg =
      (payload && payload.error) ||
      (typeof payload === "string" ? payload : "") ||
      `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return payload;
}

export { apiBaseUrl };

export async function apiDownload(path, fileName = "download") {
  const url = `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers();

  const clinicId = (() => {
    try {
      return localStorage.getItem("optaria_clinic_id") || "";
    } catch {
      return "";
    }
  })();
  if (clinicId) headers.set("x-clinic-id", clinicId);

  const token = (() => {
    try {
      return localStorage.getItem("optaria_access_token") || "";
    } catch {
      return "";
    }
  })();
  if (token) headers.set("authorization", `Bearer ${token}`);

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }

  const blob = await res.blob();
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
}

