export type Language = 'EN' | 'FR';

export type ContentType = 'VIDEO' | 'DOCUMENT';

export type ProcessingStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'ERROR';

export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  googleId: string | null;
  role: UserRole;
  language: Language;
  createdAt: string;
  updatedAt: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends TokenPair {
  user: User;
}

export interface CategorySummary {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  topicCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TopicSummary {
  id: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  contentItemCount: number;
}

export interface CategoryDetail extends CategorySummary {
  topics: TopicSummary[];
}

export interface CategoryRaw {
  id: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  descEn: string | null;
  descFr: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TopicRaw {
  id: string;
  categoryId: string;
  titleEn: string;
  titleFr: string;
  descEn: string | null;
  descFr: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryInput {
  slug: string;
  nameEn: string;
  nameFr: string;
  descEn?: string;
  descFr?: string;
  coverImage?: string;
  order?: number;
  published?: boolean;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export interface CreateTopicInput {
  categoryId: string;
  titleEn: string;
  titleFr: string;
  descEn?: string;
  descFr?: string;
  coverImage?: string;
  order?: number;
  published?: boolean;
}

export type UpdateTopicInput = Partial<CreateTopicInput>;

export interface ContentItemSummary {
  id: string;
  type: ContentType;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  order: number;
  published: boolean;
}

export interface TopicDetail {
  id: string;
  categoryId: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  order: number;
  published: boolean;
  contentItems: ContentItemSummary[];
}

export interface ContentItemDetail {
  id: string;
  topicId: string;
  type: ContentType;
  title: string;
  description: string | null;
  videoUrl: string | null;
  hlsUrl: string | null;
  documentUrl: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  order: number;
  published: boolean;
  processingStatus: ProcessingStatus | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentItemRaw {
  id: string;
  topicId: string;
  type: ContentType;
  titleEn: string;
  titleFr: string;
  descEn: string | null;
  descFr: string | null;
  videoUrl: string | null;
  hlsUrl: string | null;
  documentUrl: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  order: number;
  published: boolean;
  processingStatus: ProcessingStatus | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContentItemInput {
  topicId: string;
  type: ContentType;
  titleEn: string;
  titleFr: string;
  descEn?: string;
  descFr?: string;
  videoUrl?: string;
  hlsUrl?: string;
  documentUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
  order?: number;
  published?: boolean;
}

export type UpdateContentItemInput = Partial<CreateContentItemInput>;

export interface SignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  publicUrl: string;
}

export interface CategoryViewStat {
  categoryId: string;
  categoryNameEn: string;
  categoryNameFr: string;
  viewCount: number;
}

export interface DailyActiveStat {
  date: string;
  activeUsers: number;
}

export interface ContentCompletionStat {
  contentItemId: string;
  title: string;
  totalViews: number;
  completedViews: number;
  completionRate: number;
}

export interface WatchlistEntry {
  id: string;
  contentItemId: string;
  createdAt: string;
  contentItem: {
    id: string;
    topicId: string;
    type: ContentType;
    title: string;
    thumbnailUrl: string | null;
    duration: number | null;
  };
}
