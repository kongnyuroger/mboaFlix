import type {
  AuthResponse,
  CategoryDetail,
  CategoryRaw,
  CategorySummary,
  CategoryViewStat,
  ContentCompletionStat,
  ContentItemDetail,
  ContentItemRaw,
  CreateCategoryInput,
  CreateContentItemInput,
  CreateTopicInput,
  DailyActiveStat,
  Language,
  SignedUrlResponse,
  TopicDetail,
  TopicRaw,
  UpdateCategoryInput,
  UpdateContentItemInput,
  UpdateTopicInput,
  User,
  WatchlistEntry,
} from "@mboaflix/types";
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "./token-storage";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | undefined>;
  auth?: boolean;
}

function buildUrl(path: string, query?: Record<string, string | undefined>): string {
  const url = new URL(path, API_URL);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  const response = await fetch(buildUrl("/auth/refresh"), {
    method: "POST",
    headers: { Authorization: `Bearer ${refreshToken}` },
  });
  if (!response.ok) {
    clearTokens();
    return null;
  }

  const data = (await response.json()) as AuthResponse;
  setTokens(data.accessToken, data.refreshToken);
  return data.accessToken;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, auth = false } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await fetch(buildUrl(path, query), {
        method,
        headers: { ...headers, Authorization: `Bearer ${newToken}` },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new ApiError(response.status, text || response.statusText);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  auth: {
    register: (email: string, password: string, name: string) =>
      request<AuthResponse>("/auth/register", { method: "POST", body: { email, password, name } }),
    login: (email: string, password: string) =>
      request<AuthResponse>("/auth/login", { method: "POST", body: { email, password } }),
    logout: () => request<{ success: boolean }>("/auth/logout", { method: "POST", auth: true }),
    me: () => request<User>("/auth/me", { auth: true }),
    googleUrl: () => buildUrl("/auth/google"),
  },
  categories: {
    list: (lang: Language, all = false) =>
      request<CategorySummary[]>("/categories", { query: { lang, all: all ? "true" : undefined }, auth: all }),
    bySlug: (slug: string, lang: Language, all = false) =>
      request<CategoryDetail>(`/categories/${slug}`, {
        query: { lang, all: all ? "true" : undefined },
        auth: all,
      }),
    raw: (id: string) => request<CategoryRaw>(`/categories/${id}/raw`, { auth: true }),
    create: (input: CreateCategoryInput) =>
      request<CategoryRaw>("/categories", { method: "POST", body: input, auth: true }),
    update: (id: string, input: UpdateCategoryInput) =>
      request<CategoryRaw>(`/categories/${id}`, { method: "PATCH", body: input, auth: true }),
    remove: (id: string) => request<void>(`/categories/${id}`, { method: "DELETE", auth: true }),
  },
  topics: {
    byId: (id: string, lang: Language, all = false) =>
      request<TopicDetail>(`/topics/${id}`, { query: { lang, all: all ? "true" : undefined }, auth: all }),
    raw: (id: string) => request<TopicRaw>(`/topics/${id}/raw`, { auth: true }),
    create: (input: CreateTopicInput) =>
      request<TopicRaw>("/topics", { method: "POST", body: input, auth: true }),
    update: (id: string, input: UpdateTopicInput) =>
      request<TopicRaw>(`/topics/${id}`, { method: "PATCH", body: input, auth: true }),
    remove: (id: string) => request<void>(`/topics/${id}`, { method: "DELETE", auth: true }),
  },
  content: {
    byId: (id: string, lang: Language) =>
      request<ContentItemDetail>(`/content/${id}`, { query: { lang }, auth: true }),
    raw: (id: string) => request<ContentItemRaw>(`/content/${id}/raw`, { auth: true }),
    create: (input: CreateContentItemInput) =>
      request<ContentItemRaw>("/content", { method: "POST", body: input, auth: true }),
    update: (id: string, input: UpdateContentItemInput) =>
      request<ContentItemRaw>(`/content/${id}`, { method: "PATCH", body: input, auth: true }),
    togglePublish: (id: string) =>
      request<ContentItemRaw>(`/content/${id}/publish`, { method: "PATCH", auth: true }),
    remove: (id: string) => request<void>(`/content/${id}`, { method: "DELETE", auth: true }),
    signedUrl: (id: string, fileName: string, contentType: string) =>
      request<SignedUrlResponse>(`/content/${id}/signed-url`, {
        query: { fileName, contentType },
        auth: true,
      }),
    upload: async (id: string, file: File): Promise<ContentItemRaw> => {
      const formData = new FormData();
      formData.append("file", file);

      const headers: Record<string, string> = {};
      const token = getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;

      let response = await fetch(buildUrl(`/content/${id}/upload`), {
        method: "POST",
        headers,
        body: formData,
      });

      if (response.status === 401) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          response = await fetch(buildUrl(`/content/${id}/upload`), {
            method: "POST",
            headers: { Authorization: `Bearer ${newToken}` },
            body: formData,
          });
        }
      }

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw new ApiError(response.status, text || response.statusText);
      }
      return (await response.json()) as ContentItemRaw;
    },
  },
  watchlist: {
    list: (lang: Language) => request<WatchlistEntry[]>("/watchlist", { query: { lang }, auth: true }),
    add: (contentItemId: string) =>
      request<void>("/watchlist", { method: "POST", body: { contentItemId }, auth: true }),
    remove: (contentItemId: string) =>
      request<void>(`/watchlist/${contentItemId}`, { method: "DELETE", auth: true }),
  },
  analytics: {
    trackView: (params: {
      contentItemId: string;
      categoryId: string;
      watchedSeconds: number;
      completed: boolean;
    }) => request<void>("/analytics/view", { method: "POST", body: params, auth: true }),
    categoryViews: () =>
      request<CategoryViewStat[]>("/analytics/category-views", { auth: true }),
    dailyActive: (days: number) =>
      request<DailyActiveStat[]>("/analytics/daily-active", { query: { days: String(days) }, auth: true }),
    completionRates: () =>
      request<ContentCompletionStat[]>("/analytics/completion-rates", { auth: true }),
  },
};
