"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type CarouselImage = { src: string; alt: string };

const ScreenshotCarousel = ({
  images,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  intervalMs = 3500,
  priority = false,
  showDots = false,
  interactive = false,
}: {
  images: CarouselImage[];
  className?: string;
  sizes?: string;
  intervalMs?: number;
  priority?: boolean;
  showDots?: boolean;
  interactive?: boolean;
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (images.length < 2 || paused || shouldReduceMotion) return;

    let timer: ReturnType<typeof setInterval> | null = null;
    const tick = () => setIndex((current) => (current + 1) % images.length);
    const start = () => {
      if (timer === null) timer = setInterval(tick, intervalMs);
    };
    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };
    const sync = () => {
      if (document.hidden || paused) stop();
      else start();
    };

    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [images.length, intervalMs, paused, shouldReduceMotion]);

  if (images.length === 0) return null;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      role="group"
      aria-label="Project screenshots"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {images.map((image, i) => (
        <motion.div
          key={image.src}
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: i === index ? 1 : 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          aria-hidden={i !== index}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            priority={priority && i === 0}
            className="object-cover"
          />
        </motion.div>
      ))}

      {showDots && images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {images.map((image, i) =>
            interactive ? (
              <button
                key={image.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "h-2 w-2 rounded-full transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
                  i === index ? "w-5 bg-white" : "bg-white/50 hover:bg-white/80",
                )}
              />
            ) : (
              <span
                key={image.src}
                aria-hidden="true"
                className={cn(
                  "h-2 w-2 rounded-full transition-all",
                  i === index ? "w-5 bg-white" : "bg-white/50",
                )}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
};

export default ScreenshotCarousel;
