import Link from "next/link";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeroBannerProps {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  eyebrow?: string;
  ctaHref: string;
  ctaLabel: string;
}

export function HeroBanner({ title, description, imageUrl, eyebrow, ctaHref, ctaLabel }: HeroBannerProps) {
  return (
    <section className="relative flex min-h-[60vh] w-full items-end overflow-hidden border-b border-border sm:min-h-[70vh]">
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-secondary via-background to-background" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />

      <div className="relative z-10 flex max-w-2xl flex-col gap-4 px-6 py-12 sm:px-10 sm:py-16">
        {eyebrow && (
          <span className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</span>
        )}
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground drop-shadow-sm sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="line-clamp-3 max-w-xl text-base text-muted-foreground sm:text-lg">{description}</p>
        )}
        <Button render={<Link href={ctaHref} />} nativeButton={false} size="lg" className="mt-2 w-fit gap-2">
          <Play className="size-4 fill-current" />
          {ctaLabel}
        </Button>
      </div>
    </section>
  );
}
