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
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { api } from "@/lib/api-client";
import type { CategoryViewStat, ContentCompletionStat, DailyActiveStat } from "@mboaflix/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 };
const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-lg)",
  color: "var(--popover-foreground)",
  fontSize: 13,
};

export default function AdminAnalyticsPage() {
  const { language, t } = useLanguage();
  const [categoryViews, setCategoryViews] = useState<CategoryViewStat[] | null>(null);
  const [dailyActive, setDailyActive] = useState<DailyActiveStat[] | null>(null);
  const [completionRates, setCompletionRates] = useState<ContentCompletionStat[] | null>(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    api.analytics.categoryViews().then(setCategoryViews).catch(() => toast.error(t.common.error));
    api.analytics.completionRates().then(setCompletionRates).catch(() => toast.error(t.common.error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api.analytics.dailyActive(days).then(setDailyActive).catch(() => toast.error(t.common.error));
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
    <div className="w-full px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{t.analytics.title}</h1>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">{t.analytics.categoryViewsTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {categoryViews === null ? (
            <Skeleton className="h-64 w-full" />
          ) : categoryViewsData.length === 0 ? (
            <EmptyState message={t.analytics.noData} />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryViewsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={axisTick} />
                  <YAxis allowDecimals={false} tick={axisTick} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="views" name={t.analytics.viewsLabel} fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">{t.analytics.dailyActiveTitle}</CardTitle>
          <div className="flex gap-1">
            {[7, 30, 90].map((option) => (
              <Button
                key={option}
                size="sm"
                variant={days === option ? "secondary" : "ghost"}
                onClick={() => setDays(option)}
              >
                {option === 7 ? t.analytics.last7Days : option === 30 ? t.analytics.last30Days : t.analytics.last90Days}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {dailyActive === null ? (
            <Skeleton className="h-64 w-full" />
          ) : dailyActive.length === 0 ? (
            <EmptyState message={t.analytics.noData} />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyActive}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={axisTick} />
                  <YAxis allowDecimals={false} tick={axisTick} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--border)" }} />
                  <Line
                    type="monotone"
                    dataKey="activeUsers"
                    name={t.analytics.activeUsersLabel}
                    stroke="var(--chart-2)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">{t.analytics.completionRatesTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {completionRates === null ? (
            <Skeleton className="h-64 w-full" />
          ) : completionData.length === 0 ? (
            <EmptyState message={t.analytics.noData} />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={completionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={axisTick} />
                  <YAxis allowDecimals={false} domain={[0, 100]} tick={axisTick} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                  <Bar dataKey="rate" name={t.analytics.completionRateLabel} fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
