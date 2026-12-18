import { fail, ok, readJson, requireUser, simulateLatency } from "@/server/http";

// Stand-in for an upload endpoint: checks the cropped image and hands it back.
// A real implementation would push it to object storage and return a CDN URL.
const MAX_LENGTH = 2_000_000;

export async function POST(request: Request) {
  await simulateLatency(900);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { dataUrl } = await readJson<{ dataUrl: string }>(request);
  if (!dataUrl || !/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl)) {
    return fail(400, "invalid_file", "This file type isn't supported. Please use a PNG or JPG.");
  }
  if (dataUrl.length > MAX_LENGTH) {
    return fail(413, "too_large", "This file is too large. Please use a PNG or JPG under 5MB.");
  }

  return ok({ url: dataUrl });
}
