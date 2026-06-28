"use client";

import Hls from "hls.js";
import { useEffect, useRef } from "react";

interface HlsPlayerProps {
  src: string;
  poster?: string | null;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: (duration: number) => void;
  onError?: () => void;
}

export function HlsPlayer({ src, poster, onTimeUpdate, onEnded, onError }: HlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return;
    }

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) onError?.();
      });
      return () => hls.destroy();
    }

    onError?.();
  }, [src, onError]);

  return (
    <video
      ref={videoRef}
      poster={poster ?? undefined}
      controls
      className="aspect-video w-full rounded-xl border border-border bg-black shadow-2xl shadow-black/50"
      onTimeUpdate={(e) => onTimeUpdate?.(e.currentTarget.currentTime, e.currentTarget.duration)}
      onEnded={(e) => onEnded?.(e.currentTarget.duration)}
    />
  );
}
