export type SubmissionStatus = "pending" | "approved" | "published" | "rejected";
export type SubmissionAuthProvider = "form" | "google";

export interface PublicConfession {
  id: string;
  confessionText: string;
  publishedAt: string;
  isEdited: boolean;
}

export interface AdminSubmission {
  id: string;
  submitterName: string;
  submitterContact: string;
  authProvider: SubmissionAuthProvider;
  confessionText: string;
  isEdited: boolean;
  status: SubmissionStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
  approvedAt: string | null;
  publishedAt: string | null;
  expiresAt: string;
  socialSharedAt: string | null;
  socialPlatforms: string[];
}

export type EventLocationType = "in_person" | "online" | "hybrid";

export interface PublicEvent {
  id: string;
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
  posterUrl: string | null;
  publishedAt: string;
}

export interface AdminEvent extends PublicEvent {
  isPublished: boolean;
  hasUploadedPoster: boolean;
  posterExternalUrl: string | null;
  posterBytes: number;
  createdAt: string;
  updatedAt: string;
}

export interface StorageSettings {
  maxSubmissions: number;
  maxConfessionLength: number;
  retentionDays: number;
  maxImageSizeKb: number;
  maxTotalImageStorageMb: number;
}

export interface StorageStats {
  totalSubmissions: number;
  maxSubmissions: number;
  maxConfessionLength: number;
  retentionDays: number;
  maxImageSizeKb: number;
  maxTotalImageStorageMb: number;
  isFull: boolean;
  usagePercent: number;
  estimatedSubmissionBytes: number;
  totalEvents: number;
  publishedEvents: number;
  postersCount: number;
  totalImageBytes: number;
  maxTotalImageBytes: number;
  imageUsagePercent: number;
  isImageStorageFull: boolean;
  countsByStatus: {
    pending: number;
    approved: number;
    published: number;
    rejected: number;
  };
  expiredCount: number;
}

export interface DeletionLogEntry {
  id: string;
  action: "manual_delete" | "retention_purge" | "bulk_delete";
  deletedCount: number;
  reason: string;
  performedBy: "admin" | "retention_policy";
  createdAt: string;
}

export interface SocialPlatformStatus {
  id: "bluesky" | "mastodon" | "discord";
  name: string;
  configured: boolean;
  maxChars: number;
  freeTierSummary: string;
}

export interface GoogleVisitorSession {
  name: string;
  email: string;
}
