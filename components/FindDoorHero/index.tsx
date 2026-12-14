"use client";

import Image from "next/image";
import { count } from "@/lib/analytics";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { dur, ease } from "@/lib/motion";
import type { Cue } from "@/lib/walkthrough";
import { PillLink, StatusPill } from "../ui";
import { Sketch } from "./Sketch";
import "./hero.css";

const visitKey = "hb:walkthrough-seen";
const reduced = "(prefers-reduced-motion: reduce)";
const wide = "(min-width: 769px)";

function network() {
  return (
    navigator as Navigator & {
      connection?: EventTarget & { saveData: boolean };
    }
  ).connection;
}

function subscribe(update: () => void) {
  const media = matchMedia(reduced);
  const connection = network();
  media.addEventListener("change", update);
  connection?.addEventListener?.("change", update);
  return () => {
    media.removeEventListener("change", update);
    connection?.removeEventListener?.("change", update);
  };
}

function mode() {
  if (matchMedia(reduced).matches || network()?.saveData) return "poster";
  try {
    if (localStorage.getItem(visitKey)) return "return";
  } catch {}
  return "intro";
}

function Segment({ cue, time }: { cue: Cue; time: MotionValue<number> }) {
  const scaleX = useTransform(time, [cue.start, cue.end], [0, 1]);
  return (
    <span>
      <motion.i style={{ scaleX }} />
    </span>
  );
}

type Props = {
  cues: Cue[];
  duration: number;
  filmed: boolean;
  unconfirmed: boolean;
  venue: string;
  phone: string;
  ordering: boolean;
  gameDay: string | null;
};

export function FindDoorHero({
  cues,
  duration,
  filmed,
  unconfirmed,
  venue,
  phone,
  ordering,
  gameDay,
}: Props) {
  const preference = useSyncExternalStore(
    subscribe,
    mode,
    () => "loading" as const,
  );
  const [finished, setFinished] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const time = useMotionValue(0);
  const still = preference === "poster" || failed;
  const ready = preference !== "loading";
  const intro = !still && !finished && preference !== "return";

  const headline = useRef<HTMLHeadingElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  function reveal() {
    if (document.activeElement === skip.current)
      requestAnimationFrame(() =>
        headline.current?.focus({ preventScroll: true }),
      );
    setFinished(true);
    try {
      localStorage.setItem(visitKey, "1");
    } catch {}
  }

  const sync = useCallback(
    (seconds: number) => {
      time.set(seconds);
      setStep(
        Math.max(
          0,
          cues.findLastIndex((cue) => seconds >= cue.start),
        ),
      );
    },
    [cues, time],
  );

  useEffect(() => {
    if (!ready || still || paused) return;
    const player = video.current;
    if (player) {
      player.play().catch((error) => {
        if (error.name !== "AbortError") setFailed(true);
      });
      return () => player.pause();
    }
    let frame: number;
    let last = performance.now();
    function tick(now: number) {
      const elapsed = time.get() + Math.max(0, (now - last) / 1000);
      last = now;
      if (intro && elapsed >= duration) reveal();
      sync(elapsed % duration);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ready, still, paused, intro, duration, time, sync]);

  function replay() {
    count("hero_replay");
    sync(0);
    if (video.current) video.current.currentTime = 0;
    setPaused(false);
  }

  return (
    <section
      data-hero
      className={`door-hero ${filmed ? "filmed" : "paper"} ${intro ? "intro" : "revealed"}`}
      aria-label="Find the door"
    >
      {filmed && (
        <>
          <picture>
            <source
              media={wide}
              type="image/avif"
              srcSet="/video/find-us-poster-desktop.avif"
            />
            <source media={wide} srcSet="/video/find-us-poster-desktop.jpg" />
            <source type="image/avif" srcSet="/video/find-us-poster.avif" />
            <Image
              unoptimized
              fetchPriority="high"
              loading="eager"
              src="/video/find-us-poster.jpg"
              alt={`Entrance to ${venue}`}
              fill
            />
          </picture>
          {ready && !still && (
            <video
              ref={video}
              autoPlay
              muted
              playsInline
              loop={!intro}
              aria-hidden="true"
              onTimeUpdate={(event) => sync(event.currentTarget.currentTime)}
              onSeeked={(event) => sync(event.currentTarget.currentTime)}
              onEnded={reveal}
              onError={(event) => {
                if (event.target === event.currentTarget) setFailed(true);
              }}
            >
              <source
                media={wide}
                src="/video/find-us-hero-desktop.mp4"
                type="video/mp4"
              />
              <source
                src="/video/find-us-hero-mobile.mp4"
                type="video/mp4"
                onError={() => setFailed(true)}
              />
            </video>
          )}
          <div className="ink-overlay" />
        </>
      )}
      <div className="door-content wrap">
        <div className="route-top">
          {ordering ? (
            <a href={`tel:${phone}`}>
              <StatusPill status="unknown" />
            </a>
          ) : (
            <StatusPill status="paused" />
          )}
          {intro && (
            <button ref={skip} type="button" onClick={reveal}>
              Skip{" "}
              <svg aria-hidden="true" viewBox="0 0 20 20">
                <path d="m4 4 8 6-8 6ZM16 3v14" />
              </svg>
            </button>
          )}
        </div>
        <div className="route-stage">
          {!filmed && (
            <div className="drawing">
              <Sketch step={still ? 2 : cues[step].n} venue={venue} />
              <span className="eyebrow">Walkthrough placeholder</span>
            </div>
          )}
          <motion.div
            className="route-copy"
            key={intro ? "intro" : "headline"}
            initial={finished && !still ? { y: 28, opacity: 0 } : false}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: dur.slow, ease: ease.out }}
          >
            {gameDay && (
              <PillLink variant="ink" href="/groups">
                {gameDay}
              </PillLink>
            )}
            <h1 tabIndex={-1} ref={headline}>
              <span>New York slices.</span> <span>Hot honey.</span>{" "}
              <span>
                Inside <bdi translate="no">{venue}</bdi>.
              </span>
            </h1>
            {!intro && (
              <div className="route-links">
                {ordering && <PillLink href="/order">Order pickup</PillLink>}
                <PillLink href="/find-us" variant="secondary">
                  Show me the way
                </PillLink>
              </div>
            )}
            {!ordering && (
              <p>Online ordering is paused. Please order at the counter.</p>
            )}
          </motion.div>
        </div>
        <div className="route-bottom">
          {filmed && unconfirmed && (
            <p className="eyebrow">Placeholder directions</p>
          )}
          <ol
            className={still ? "route-steps" : "sr-only"}
            aria-label="Directions"
          >
            {cues.map((cue) => (
              <li key={cue.n}>{cue.label}</li>
            ))}
          </ol>
          {!still && (
            <>
              <div className="route-row">
                <p className="route-caption" aria-hidden="true">
                  <span className="display">{cues[step].n}</span>
                  <span key={step}>{cues[step].label}</span>
                </p>
                <div className="route-controls">
                  <button type="button" onClick={() => setPaused(!paused)}>
                    <svg aria-hidden="true" viewBox="0 0 20 20">
                      {paused ? (
                        <path d="m5 3 11 7-11 7Z" />
                      ) : (
                        <path d="M6 4v12M14 4v12" strokeWidth="4" />
                      )}
                    </svg>
                    {paused ? "Play video" : "Pause video"}
                  </button>
                  <button type="button" onClick={replay}>
                    <svg aria-hidden="true" viewBox="0 0 20 20">
                      <path d="M3 9a7 7 0 1 1 1.5 6M3 3v6h6" />
                    </svg>
                    Replay
                  </button>
                </div>
              </div>
              <div
                className="route-progress"
                role="progressbar"
                aria-label="Walkthrough step"
                aria-valuemin={1}
                aria-valuemax={cues.length}
                aria-valuenow={step + 1}
                aria-valuetext={cues[step].label}
              >
                {cues.map((cue) => (
                  <Segment key={cue.n} cue={cue} time={time} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
