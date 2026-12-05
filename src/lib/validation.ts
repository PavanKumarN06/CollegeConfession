import type { EventLocationType } from "./types";

export interface SubmissionInput {
  submitterName: string;
  submitterContact: string;
  confessionText: string;
}

export interface EventInput {
  title: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  locationType: EventLocationType;
  venueOrLink: string;
  registrationInfo: string;
  registrationUrl: string | null;
  organizerContact: string | null;
  posterExternalUrl: string | null;
  isPublished: boolean;
}

export function normalizeText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim();
}

export function validateSafeHttpUrl(raw: unknown): {
  ok: boolean;
  url: string | null;
  error?: string;
} {
  const value = normalizeText(raw);
  if (!value) {
    return { ok: true, url: null };
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        ok: false,
        url: null,
        error: "URLs must start with http:// or https://.",
      };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return {
      ok: false,
      url: null,
      error: "Please enter a valid http:// or https:// URL.",
    };
  }
}

export function validateSubmissionInput(
  raw: Record<string, unknown>,
  maxConfessionLength: number
): { ok: true; data: SubmissionInput } | { ok: false; error: string } {
  const submitterName = normalizeText(raw.submitterName);
  const submitterContact = normalizeText(raw.submitterContact);
  const confessionText = normalizeText(raw.confessionText);

  if (submitterName.length < 2 || submitterName.length > 100) {
    return {
      ok: false,
      error: "Please enter your name (between 2 and 100 characters).",
    };
  }

  const isEmail =
    submitterContact.length <= 160 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitterContact);
  const phoneDigits = submitterContact.replace(/\D/g, "");
  const isPhone =
    submitterContact.length <= 25 &&
    /^[0-9+().\s-]+$/.test(submitterContact) &&
    phoneDigits.length >= 7 &&
    phoneDigits.length <= 15;
  if (!isEmail && !isPhone) {
    return {
      ok: false,
      error: "Please enter a valid email address or phone number.",
    };
  }

  if (confessionText.length < 10) {
    return {
      ok: false,
      error: "Please write at least 10 characters for your confession.",
    };
  }

  if (confessionText.length > maxConfessionLength) {
    return {
      ok: false,
      error: `Confession exceeds the maximum allowed length of ${maxConfessionLength} characters.`,
    };
  }

  return {
    ok: true,
    data: {
      submitterName,
      submitterContact,
      confessionText,
    },
  };
}

export function validateStorageSettingsInput(raw: Record<string, unknown>):
  | {
      ok: true;
      data: {
        maxSubmissions: number;
        maxConfessionLength: number;
        retentionDays: number;
        maxImageSizeKb: number;
        maxTotalImageStorageMb: number;
      };
    }
  | { ok: false; error: string } {
  const maxSubmissions = Number(raw.maxSubmissions);
  const maxConfessionLength = Number(raw.maxConfessionLength);
  const retentionDays = Number(raw.retentionDays);
  const maxImageSizeKb = Number(raw.maxImageSizeKb);
  const maxTotalImageStorageMb = Number(raw.maxTotalImageStorageMb);

  if (
    !Number.isInteger(maxSubmissions) ||
    maxSubmissions < 1 ||
    maxSubmissions > 10000
  ) {
    return {
      ok: false,
      error: "Max saved submissions must be a whole number between 1 and 10,000.",
    };
  }

  if (
    !Number.isInteger(maxConfessionLength) ||
    maxConfessionLength < 100 ||
    maxConfessionLength > 5000
  ) {
    return {
      ok: false,
      error:
        "Max confession length must be a whole number between 100 and 5,000 characters.",
    };
  }

  if (
    !Number.isInteger(retentionDays) ||
    retentionDays < 1 ||
    retentionDays > 365
  ) {
    return {
      ok: false,
      error: "Retention period must be a whole number between 1 and 365 days.",
    };
  }

  if (
    !Number.isInteger(maxImageSizeKb) ||
    maxImageSizeKb < 50 ||
    maxImageSizeKb > 4096
  ) {
    return {
      ok: false,
      error: "Max image file size must be a whole number between 50 and 4,096 KB.",
    };
  }

  if (
    !Number.isInteger(maxTotalImageStorageMb) ||
    maxTotalImageStorageMb < 1 ||
    maxTotalImageStorageMb > 200
  ) {
    return {
      ok: false,
      error: "Total image storage cap must be a whole number between 1 and 200 MB.",
    };
  }

  return {
    ok: true,
    data: {
      maxSubmissions,
      maxConfessionLength,
      retentionDays,
      maxImageSizeKb,
      maxTotalImageStorageMb,
    },
  };
}

export function validateEventInput(
  raw: Record<string, unknown>
): { ok: true; data: EventInput } | { ok: false; error: string } {
  const title = normalizeText(raw.title);
  const description = normalizeText(raw.description);
  const eventDate = normalizeText(raw.eventDate);
  const startTime = normalizeText(raw.startTime);
  const endTime = normalizeText(raw.endTime);
  const locationTypeRaw = normalizeText(raw.locationType) || "in_person";
  const venueOrLink = normalizeText(raw.venueOrLink);
  const registrationInfo = normalizeText(raw.registrationInfo);
  const organizerContactRaw = normalizeText(raw.organizerContact);
  const isPublished = Boolean(raw.isPublished);

  if (title.length < 3 || title.length > 140) {
    return {
      ok: false,
      error: "Event title must be between 3 and 140 characters.",
    };
  }

  if (description.length < 10 || description.length > 3000) {
    return {
      ok: false,
      error: "Event description must be between 10 and 3,000 characters.",
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    return {
      ok: false,
      error: "Event date must use YYYY-MM-DD format.",
    };
  }
  const parsedDate = new Date(`${eventDate}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return { ok: false, error: "Please provide a valid calendar date." };
  }

  if (!/^\d{2}:\d{2}$/.test(startTime) || !/^\d{2}:\d{2}$/.test(endTime)) {
    return {
      ok: false,
      error: "Start time and end time must use 24-hour HH:MM format.",
    };
  }

  if (endTime <= startTime) {
    return {
      ok: false,
      error: "End time must be after start time.",
    };
  }

  if (
    locationTypeRaw !== "in_person" &&
    locationTypeRaw !== "online" &&
    locationTypeRaw !== "hybrid"
  ) {
    return {
      ok: false,
      error: "Location type must be in_person, online, or hybrid.",
    };
  }

  if (venueOrLink.length < 2 || venueOrLink.length > 240) {
    return {
      ok: false,
      error: "Venue or online meeting details must be between 2 and 240 characters.",
    };
  }

  if (registrationInfo.length > 500) {
    return {
      ok: false,
      error: "Registration instructions must be 500 characters or fewer.",
    };
  }

  if (organizerContactRaw.length > 140) {
    return {
      ok: false,
      error: "Organizer/club contact must be 140 characters or fewer.",
    };
  }

  const regUrlCheck = validateSafeHttpUrl(raw.registrationUrl);
  if (!regUrlCheck.ok) {
    return {
      ok: false,
      error: `Registration link error: ${regUrlCheck.error}`,
    };
  }

  const posterUrlCheck = validateSafeHttpUrl(raw.posterExternalUrl);
  if (!posterUrlCheck.ok) {
    return {
      ok: false,
      error: `Poster URL error: ${posterUrlCheck.error}`,
    };
  }

  return {
    ok: true,
    data: {
      title,
      description,
      eventDate,
      startTime,
      endTime,
      locationType: locationTypeRaw,
      venueOrLink,
      registrationInfo,
      registrationUrl: regUrlCheck.url,
      organizerContact: organizerContactRaw || null,
      posterExternalUrl: posterUrlCheck.url,
      isPublished,
    },
  };
}

export function detectImageMimeFromBytes(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return "image/gif";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}
