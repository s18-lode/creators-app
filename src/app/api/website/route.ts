import { toPublicUser } from "@/server/db";
import { fail, ok, readJson, requireUser, simulateLatency } from "@/server/http";
import type { ThemeColor, ThemeFont } from "@/types/domain";

const COLORS: ThemeColor[] = ["purple", "black", "orange", "red"];
const FONTS: ThemeFont[] = ["inter", "poppins", "dm-sans", "urbanist"];

export async function PUT(request: Request) {
  await simulateLatency(600);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { color, font } = await readJson<{ color: ThemeColor; font: ThemeFont }>(request);
  if (!color || !COLORS.includes(color) || !font || !FONTS.includes(font)) {
    return fail(400, "invalid_theme", "Pick a colour and a font.");
  }

  user.theme = { color, font };
  return ok({ user: toPublicUser(user) });
}
