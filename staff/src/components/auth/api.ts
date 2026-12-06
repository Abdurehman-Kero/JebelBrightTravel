import type { Dictionary } from "@/i18n/dictionaries/en";
import { fmt } from "@/i18n/format";

// The browser's way to the API: same-origin requests to `/api/...`, which next.config.ts forwards to the API. The session
// cookie is set and sent by the browser itself (httpOnly: no script of ours can read it).

export type ApiResult<T = unknown> =
  | { kind: "ok"; status: number; data: T }
  | { kind: "error"; status: number; code: string | null; retryAfterSeconds: number | null; reasons: string[] }
  | { kind: "network" };

/** A read from the browser (the Chat screen asks again every few seconds). Never taken from the browser's cache. */
export const getJson = <T = unknown>(path: string) => send<T>(path, { method: "GET", credentials: "same-origin", cache: "no-store" });

export const postJson = <T = unknown>(path: string, body?: unknown) => requestJson<T>("POST", path, body);

export async function requestJson<T = unknown>(method: "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown): Promise<ApiResult<T>> {
  return send<T>(path, {
    method,
    credentials: "same-origin",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Sends one customer document (a passport scan, a photo, a receipt...) to a booking. The API checks the first bytes of the file and keeps it private. */
export async function uploadDocument(reference: string, file: File, fields: { type: string; travelerId?: string }): Promise<ApiResult<unknown>> {
  const body = new FormData();
  body.append("type", fields.type);
  if (fields.travelerId) body.append("travelerId", fields.travelerId);
  body.append("file", file);
  return send(`/api/staff/bookings/${reference}/documents`, { method: "POST", credentials: "same-origin", body });
}

/** Sends a file or a voice note to one person in the Chat (multipart). The API checks the first bytes and keeps the file private to the two of them. */
export async function uploadChatFile(personId: string, file: File, fields: { kind: "file" | "voice"; seconds?: number; caption?: string; replyToId?: string }): Promise<ApiResult<unknown>> {
  const body = new FormData();
  body.append("kind", fields.kind);
  if (fields.seconds !== undefined) body.append("seconds", String(fields.seconds));
  if (fields.caption) body.append("body", fields.caption);
  if (fields.replyToId) body.append("replyToId", fields.replyToId);
  body.append("file", file);
  return send(`/api/staff/chat/people/${personId}/attachments`, { method: "POST", credentials: "same-origin", body });
}

/** Sends one picture to the Website area's upload (multipart). The API checks the bytes, strips metadata and resizes it. */
export async function uploadPicture(file: File): Promise<ApiResult<{ id: string; key: string; width: number; height: number }>> {
  const body = new FormData();
  body.append("file", file);
  return send("/api/staff/admin/website/media", { method: "POST", credentials: "same-origin", body });
}

async function send<T>(path: string, init: RequestInit): Promise<ApiResult<T>> {
  try {
    const response = await fetch(path, init);
    const text = await response.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    if (response.ok) return { kind: "ok", status: response.status, data: data as T };
    const record = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : {};
    return {
      kind: "error",
      status: response.status,
      code: typeof record.error === "string" ? record.error : null,
      retryAfterSeconds: typeof record.retryAfterSeconds === "number" ? record.retryAfterSeconds : null,
      reasons: Array.isArray(record.reasons) ? record.reasons.filter((reason): reason is string => typeof reason === "string") : [],
    };
  } catch {
    return { kind: "network" };
  }
}

type Failure = Exclude<ApiResult, { kind: "ok" }>;

/** The words for a failed request that need no knowledge of the form (no connection, server down, wrong address, too fast). */
export function commonErrorMessage(failure: Failure, t: Pick<Dictionary["auth"], "errors">): string {
  if (failure.kind === "network") return t.errors.unreachable;
  if (failure.status === 403) return t.errors.origin;
  if (failure.status === 429) return t.errors.tooMany;
  if (failure.status >= 500) return t.errors.unavailable;
  return t.errors.generic;
}

/** The sign-in form's message for a failed request. */
export function signInErrorMessage(failure: Failure, t: Dictionary["auth"]): string {
  if (failure.kind === "error") {
    if (failure.status === 401 || failure.status === 400) return t.signIn.errors.invalid;
    if (failure.status === 429 && failure.code === "too_many_attempts") {
      return fmt(t.signIn.errors.locked, { n: Math.max(1, Math.ceil((failure.retryAfterSeconds ?? 60) / 60)) });
    }
  }
  return commonErrorMessage(failure, t);
}

/** The change-password form's message for a failed request: the real reasons when the new password was refused. */
export function passwordErrorMessage(failure: Failure, t: Dictionary["auth"]): string {
  if (failure.kind === "error") {
    if (failure.status === 401 && failure.code === "invalid_credentials") return t.password.errors.wrongCurrent;
    if (failure.status === 429 && failure.code === "too_many_attempts") return fmt(t.signIn.errors.locked, { n: Math.max(1, Math.ceil((failure.retryAfterSeconds ?? 60) / 60)) });
    if (failure.status === 400 && failure.code === "weak_password") {
      const known = failure.reasons.filter((reason): reason is keyof Dictionary["auth"]["password"]["errors"] => reason in t.password.errors);
      return known.length > 0 ? known.map((reason) => t.password.errors[reason]).join(" ") : t.password.errors.weak;
    }
  }
  return commonErrorMessage(failure, t);
}

/** The staff-management forms' message for a failed request: the API's code tells which sentence to show. */
export function staffAdminErrorMessage(failure: Failure, t: { staffAdmin: Dictionary["staffAdmin"]; auth: Pick<Dictionary["auth"], "errors"> }): string {
  const errors = t.staffAdmin.errors;
  if (failure.kind === "error") {
    if (failure.status === 403) return errors.forbidden;
    if (failure.code && failure.code in errors) return errors[failure.code as keyof typeof errors];
    if (failure.status === 400 || failure.status === 404 || failure.status === 409) return errors.invalid;
  }
  return commonErrorMessage(failure, t.auth);
}

/** The invitation page's message for a failed "choose a password": the real reasons when it was refused, or that the link is dead. */
export function inviteErrorMessage(failure: Failure, t: { invite: Dictionary["invite"]; auth: Dictionary["auth"] }): string {
  if (failure.kind === "error" && failure.status === 404) return t.invite.invalidText;
  return passwordErrorMessage(failure, t.auth);
}

/** The Website screens' message for a failed request: the API's code (or 413 for a file that is too big) tells which sentence to show. */
export function websiteErrorMessage(failure: Failure, t: { website: Dictionary["website"]; auth: Pick<Dictionary["auth"], "errors"> }): string {
  const errors = t.website.errors;
  if (failure.kind === "error") {
    if (failure.status === 413) return errors.too_large;
    if (failure.status === 403) return errors.forbidden;
    if (failure.code && failure.code in errors) return errors[failure.code as keyof typeof errors];
    if (failure.status === 400 || failure.status === 404) return failure.status === 404 ? errors.not_found : errors.invalid;
  }
  return commonErrorMessage(failure, t.auth);
}

/** The back-office screens' message for a failed request (Customers, Umrah & Hajj, Payments, Reports): the API's code tells which sentence to show. */
export function officeErrorMessage(failure: Failure, t: { office: Dictionary["office"]; auth: Pick<Dictionary["auth"], "errors"> }): string {
  const errors = t.office.errors;
  if (failure.kind === "error") {
    if (failure.status === 403) return errors.forbidden;
    if (failure.code && failure.code in errors) return errors[failure.code as keyof typeof errors];
    if (failure.status === 400) return errors.invalid;
    if (failure.status === 404) return errors.not_found;
  }
  return commonErrorMessage(failure, t.auth);
}
