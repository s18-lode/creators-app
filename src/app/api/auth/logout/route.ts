import { cookies } from "next/headers";

import { db } from "@/server/db";
import { ok, SESSION_COOKIE } from "@/server/http";

export async function POST() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) db.sessions.delete(token);

  const response = ok({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
