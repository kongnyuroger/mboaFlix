"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ContentRow({ title, children }: { title: string; children: React.ReactNode }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollBy(amount: number) {
    scrollerRef.current?.scrollBy({ left: amount, behavior: "smooth" });
  }

  return (
    <section className="group/row relative">
      <h2 className="mb-3 text-lg font-semibold text-foreground sm:text-xl">{title}</h2>

      <Button
        variant="outline"
        size="icon"
        onClick={() => scrollBy(-400)}
        className="absolute top-1/2 left-0 z-20 hidden -translate-y-1/2 rounded-full bg-background/80 opacity-0 backdrop-blur transition-opacity group-hover/row:opacity-100 sm:flex"
        aria-label="Scroll left"
      >
        <ChevronLeft className="size-4" />
      </Button>

      <div
        ref={scrollerRef}
        className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      <Button
        variant="outline"
        size="icon"
        onClick={() => scrollBy(400)}
        className="absolute top-1/2 right-0 z-20 hidden -translate-y-1/2 rounded-full bg-background/80 opacity-0 backdrop-blur transition-opacity group-hover/row:opacity-100 sm:flex"
        aria-label="Scroll right"
      >
        <ChevronRight className="size-4" />
      </Button>
    </section>
  );
}
