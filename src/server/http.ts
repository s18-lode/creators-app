import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { sleep } from "@/lib/utils";

import { db } from "./db";

export const SESSION_COOKIE = "ca_session";

export type ApiErrorBody = { error: { code: string; message: string; field?: string } };

export const ok = <T>(data: T, init?: ResponseInit) => NextResponse.json(data, init);

export function fail(status: number, code: string, message: string, field?: string) {
  return NextResponse.json<ApiErrorBody>({ error: { code, message, field } }, { status });
}

/** Fake network latency so loading states are visible in the demo. */
export const simulateLatency = (ms = 600) => sleep(ms);

export async function readJson<T>(request: Request): Promise<Partial<T>> {
  try {
    return ((await request.json()) ?? {}) as Partial<T>;
  } catch {
    return {};
  }
}

export async function getSessionUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = token ? db.sessions.get(token) : undefined;
  return userId ? db.users.get(userId) : undefined;
}

/**
 * For handlers that need a signed-in user:
 *   const { user, unauthorized } = await requireUser();
 *   if (!user) return unauthorized;
 */
export async function requireUser() {
  const user = await getSessionUser();
  return { user, unauthorized: fail(401, "unauthorized", "Please sign in again.") };
}

export function withSession(response: NextResponse, userId: string) {
  const token = crypto.randomUUID();
  db.sessions.set(token, userId);
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
