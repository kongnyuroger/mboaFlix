"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategoryViewStat, ContentCompletionStat, DailyActiveStat } from "@mboaflix/types";

export default function AdminAnalyticsPage() {
  const { language, t } = useLanguage();
  const [categoryViews, setCategoryViews] = useState<CategoryViewStat[] | null>(null);
  const [dailyActive, setDailyActive] = useState<DailyActiveStat[] | null>(null);
  const [completionRates, setCompletionRates] = useState<ContentCompletionStat[] | null>(null);
  const [days, setDays] = useState(30);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.analytics.categoryViews().then(setCategoryViews).catch(() => setError(t.common.error));
    api.analytics.completionRates().then(setCompletionRates).catch(() => setError(t.common.error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api.analytics.dailyActive(days).then(setDailyActive).catch(() => setError(t.common.error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const categoryViewsData =
    categoryViews?.map((stat) => ({
      name: language === "EN" ? stat.categoryNameEn : stat.categoryNameFr,
      views: stat.viewCount,
    })) ?? [];

  const completionData =
    completionRates?.map((stat) => ({
      name: stat.title,
      rate: stat.completionRate,
    })) ?? [];

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10">
      <h1 className="text-2xl font-semibold text-zinc-900">{t.analytics.title}</h1>
      {error && <p className="mt-4 text-red-600">{error}</p>}

      <section className="mt-8 rounded-lg border border-zinc-200 p-4">
        <h2 className="text-lg font-semibold text-zinc-900">{t.analytics.categoryViewsTitle}</h2>
        {categoryViewsData.length === 0 ? (
          <p className="mt-4 text-zinc-500">{t.analytics.noData}</p>
        ) : (
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryViewsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="views" name={t.analytics.viewsLabel} fill="#18181b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="mt-8 rounded-lg border border-zinc-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">{t.analytics.dailyActiveTitle}</h2>
          <div className="flex gap-2 text-sm">
            {[7, 30, 90].map((option) => (
              <button
                key={option}
                onClick={() => setDays(option)}
                className={days === option ? "font-bold text-zinc-900 underline" : "text-zinc-500"}
              >
                {option === 7 ? t.analytics.last7Days : option === 30 ? t.analytics.last30Days : t.analytics.last90Days}
              </button>
            ))}
          </div>
        </div>
        {!dailyActive || dailyActive.length === 0 ? (
          <p className="mt-4 text-zinc-500">{t.analytics.noData}</p>
        ) : (
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyActive}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="activeUsers"
                  name={t.analytics.activeUsersLabel}
                  stroke="#18181b"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="mt-8 rounded-lg border border-zinc-200 p-4">
        <h2 className="text-lg font-semibold text-zinc-900">{t.analytics.completionRatesTitle}</h2>
        {completionData.length === 0 ? (
          <p className="mt-4 text-zinc-500">{t.analytics.noData}</p>
        ) : (
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="rate" name={t.analytics.completionRateLabel} fill="#18181b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
