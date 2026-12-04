import { NextRequest } from "next/server";
import {
  detectImageMimeFromBytes,
  validateEventInput,
  type EventInput,
} from "./validation";

export interface ParsedEventPayload {
  input: EventInput;
  posterFile: { mime: string; data: Uint8Array } | null;
  removePoster: boolean;
}

export async function parseEventRequest(
  req: NextRequest
): Promise<
  { ok: true; data: ParsedEventPayload } | { ok: false; error: string; status: number }
> {
  const contentType = req.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) {
      return { ok: false, status: 400, error: "Invalid multipart form data." };
    }

    const raw: Record<string, unknown> = {
      title: form.get("title"),
      description: form.get("description"),
      eventDate: form.get("eventDate"),
      startTime: form.get("startTime"),
      endTime: form.get("endTime"),
      locationType: form.get("locationType"),
      venueOrLink: form.get("venueOrLink"),
      registrationInfo: form.get("registrationInfo"),
      registrationUrl: form.get("registrationUrl"),
      organizerContact: form.get("organizerContact"),
      posterExternalUrl: form.get("posterExternalUrl"),
      isPublished:
        form.get("isPublished") === "true" || form.get("isPublished") === "1",
    };

    const validated = validateEventInput(raw);
    if (!validated.ok) {
      return { ok: false, status: 400, error: validated.error };
    }

    const removePoster =
      form.get("removePoster") === "true" || form.get("removePoster") === "1";

    let posterFile: { mime: string; data: Uint8Array } | null = null;
    const fileEntry = form.get("posterFile");
    if (fileEntry && typeof fileEntry === "object" && "arrayBuffer" in fileEntry) {
      const file = fileEntry as File;
      if (file.size > 0) {
        const buffer = new Uint8Array(await file.arrayBuffer());
        const detectedMime = detectImageMimeFromBytes(buffer);
        if (!detectedMime) {
          return {
            ok: false,
            status: 400,
            error:
              "Unsupported poster file format. Upload a valid PNG, JPEG, WebP, or GIF image.",
          };
        }
        posterFile = { mime: detectedMime, data: buffer };
      }
    }

    return {
      ok: true,
      data: {
        input: validated.data,
        posterFile,
        removePoster,
      },
    };
  }

  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body || typeof body !== "object") {
    return { ok: false, status: 400, error: "Invalid request payload." };
  }

  const validated = validateEventInput(body);
  if (!validated.ok) {
    return { ok: false, status: 400, error: validated.error };
  }

  return {
    ok: true,
    data: {
      input: validated.data,
      posterFile: null,
      removePoster: Boolean(body.removePoster),
    },
  };
}
