import Link from "next/link";
import { FileText, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface PosterCardProps {
  href: string;
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  icon?: "video" | "document";
  className?: string;
}

export function PosterCard({ href, title, subtitle, imageUrl, icon, className }: PosterCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group/card relative flex aspect-[16/10] w-full shrink-0 flex-col justify-end overflow-hidden rounded-lg border border-border bg-card transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/50",
        className,
      )}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-secondary to-background">
          {icon === "document" ? (
            <FileText className="size-8 text-muted-foreground" strokeWidth={1.5} />
          ) : (
            <Play className="size-8 text-muted-foreground" strokeWidth={1.5} />
          )}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-90 transition-opacity group-hover/card:opacity-100" />
      <div className="relative z-10 flex flex-col gap-0.5 p-3">
        <span className="line-clamp-2 text-sm font-semibold text-white drop-shadow-sm">{title}</span>
        {subtitle && <span className="text-xs text-white/70">{subtitle}</span>}
      </div>
    </Link>
  );
}
