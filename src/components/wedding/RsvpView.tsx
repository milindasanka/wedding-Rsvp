"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Heart,
  Loader2,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import Image from "next/image";
import { WEDDING } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { FloralSpray, WreathArch } from "@/components/wedding/Florals";

type Guest = {
  id: string;
  name: string;
  details: string | null;
  status: string;
  plusOne: number;
  message: string | null;
};

type Stage = "loading" | "form" | "celebrating" | "done";

// --- Countdown hook (mirrors HomeView) --------------------------------
function calculateTimeLeft(targetDate: string) {
  const target = new Date(targetDate).getTime();
  if (isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const difference = target - Date.now();
  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);
  return timeLeft;
}

function MiniCountdownBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-sm border border-[#D4AF37]/40 bg-white/70 shadow-sm">
        <span
          className="text-sm sm:text-base font-bold text-[#4A4038]"
          style={{ fontFamily: "var(--font-serif-display), serif" }}
        >
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span
        className="mt-1 text-[8px] sm:text-[9px] uppercase tracking-[0.2em] text-[#3A5F4B]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {label}
      </span>
    </div>
  );
}
// -----------------------------------------------------------------------

export default function RsvpView({ token }: { token: string }) {
  const [guest, setGuest] = useState<Guest | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [error, setError] = useState<string | null>(null);

  const [decision, setDecision] = useState<"attending" | "declined" | null>(
    null,
  );
  const [plusOne, setPlusOne] = useState(0);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hearts, setHearts] = useState<number[]>([]);

  const { days, hours, minutes, seconds } = useCountdown(WEDDING.weddingDateISO);

  // Fetch guest info
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/rsvp/${token}`);
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok || !data.ok) {
          setError(data?.error || "Invitation not found");
          setStage("form");
          return;
        }
        setGuest(data.guest);
        setPlusOne(data.guest.plusOne || 0);
        if (data.guest.message) setMessage(data.guest.message);
        if (data.guest.status === "attending" || data.guest.status === "declined") {
          setDecision(data.guest.status as "attending" | "declined");
          setStage("done");
        } else {
          setStage("form");
        }
      } catch {
        if (!cancelled) {
          setError("Network error. Please try again.");
          setStage("form");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Floating hearts animation when celebrating
  useEffect(() => {
    if (stage !== "celebrating") return;
    const items = Array.from({ length: 18 }, (_, i) => i);
    // setHearts(items);
    const t = setTimeout(() => {
      setStage("done");
    }, 2600);
    return () => clearTimeout(t);
  }, [stage]);

  async function handleSubmit() {
    if (!decision) {
      toast.error("Please choose whether you'll attend.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/rsvp/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: decision,
          plusOne: decision === "attending" ? plusOne : 0,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data?.error || "Failed to submit RSVP");
        setSubmitting(false);
        return;
      }
      setGuest(data.guest);
      if (decision === "attending") {
        setStage("celebrating");
      } else {
        setStage("done");
      }
    } catch {
      toast.error("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  if (stage === "loading") {
    return (
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#FDFBF7]">
        <Loader2 className="h-8 w-8 animate-spin text-[#C48B7A]" />
        <p
          className="mt-4 text-[#2D4A3E]"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Opening your invitation…
        </p>
      </div>
    );
  }

  if (error && !guest) {
    return (
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-md bg-[#FDFBF7] border border-[#E8DFD0] rounded-sm shadow-2xl p-8 relative">
          <div className="absolute inset-2 border border-[#D4AF37]/40 pointer-events-none rounded-sm" />
          <div className="relative">
            <X className="h-10 w-10 text-[#C48B7A] mx-auto" />
            <h1
              className="mt-4 text-2xl text-[#2D4A3E]"
              style={{ fontFamily: "var(--font-serif-display), serif" }}
            >
              Invitation not found
            </h1>
            <p
              className="mt-2 text-sm text-[#3A5F4B]/80"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {error}
            </p>
            <p
              className="mt-4 text-xs text-[#3A5F4B]/70"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Please double-check the link from your invitation, or contact the
              hosts directly.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Celebrating overlay
  if (stage === "celebrating") {
    return (
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 text-center overflow-hidden bg-[#FDFBF7]">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
          className="relative"
        >
          <Heart className="h-28 w-28 text-[#FF6B81] fill-[#FF8FA3] drop-shadow-2xl" />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 text-4xl text-[#2D4A3E]"
          style={{ fontFamily: "var(--font-serif-display), serif" }}
        >
          We're thrilled!
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-3 text-[#3A5F4B]"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Sealing your RSVP with love…
        </motion.p>

        {/* Floating hearts */}
        {hearts.map((i) => (
          <motion.div
            key={i}
            initial={{
              x: 0,
              y: 0,
              opacity: 1,
              scale: 0.5 + Math.random() * 0.8,
            }}
            animate={{
              x: (Math.random() - 0.5) * 600,
              y: -window.innerHeight - 100,
              opacity: 0,
              rotate: (Math.random() - 0.5) * 180,
            }}
            transition={{ duration: 2.4, ease: "easeOut" }}
            className="absolute"
          >
            <Heart
              className="text-[#FF6B81] fill-[#FF8FA3]"
              style={{
                width: `${12 + Math.random() * 24}px`,
                height: `${12 + Math.random() * 24}px`,
              }}
            />
          </motion.div>
        ))}
      </div>
    );
  }

  // Done state — show confirmation card
  if (stage === "done" && guest) {
    const isAttending = guest.status === "attending";
    return (
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative max-w-lg w-full bg-[#FDFBF7] border border-[#E8DFD0] rounded-sm shadow-2xl overflow-hidden"
        >
          {/* Inner gold frame */}
          <div className="absolute inset-3 border border-[#D4AF37]/50 pointer-events-none rounded-sm" />

          {/* Corner florals, echoing the homepage */}
          <FloralSpray
            className="pointer-events-none absolute -top-6 -right-6 w-24 sm:w-28 opacity-80"
            style={{ zIndex: 1 }}
          />
          <FloralSpray
            className="pointer-events-none absolute -bottom-10 -left-6 w-24 sm:w-28 opacity-80"
            style={{ transform: "scale(-1, -1)", zIndex: 1 }}
          />

          <div className="relative px-8 py-10 sm:px-10 sm:py-12">
            {/* Couple photo + wreath, matching the homepage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
              className="mx-auto w-fit"
            >
              <Image
                src="/005.png"
                alt="Couple"
                width={104}
                height={104}
                className="w-20 sm:w-24 h-auto mx-auto drop-shadow-sm opacity-90 rounded-lg object-cover"
              />
            </motion.div>

            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.35, type: "spring", stiffness: 200 }}
              className="relative mx-auto w-fit mt-1"
            >
              <WreathArch
                className="absolute left-1/2 -translate-x-1/2 -top-6 w-44 sm:w-52 opacity-90"
                style={{ pointerEvents: "none" }}
              />
              <div className="relative pt-8">
                {isAttending ? (
                  <div className="relative">
                    <Heart className="h-14 w-14 sm:h-16 sm:w-16 text-[#FF6B81] fill-[#FF8FA3] mx-auto" />
                    <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-[#D4AF37] animate-pulse" />
                  </div>
                ) : (
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#C48B7A]/15 flex items-center justify-center mx-auto">
                    <Heart className="h-8 w-8 text-[#C48B7A]" />
                  </div>
                )}
              </div>
            </motion.div>

            <h1
              className="mt-5 text-3xl sm:text-4xl text-[#2D4A3E]"
              style={{ fontFamily: "var(--font-serif-display), serif" }}
            >
              {isAttending ? "See you at the wedding!" : "We'll miss you"}
            </h1>
            <p
              className="mt-3 text-[#3A5F4B]"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Thank you,{" "}
              <span className="font-semibold text-[#2D4A3E]">{guest.name}</span>,
              for responding.
            </p>

            {/* Compact countdown to the wedding day */}
            {isAttending && days + hours + minutes + seconds > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="mt-6"
              >
                <p
                  className="text-[10px] uppercase tracking-[0.3em] text-[#A8862B] mb-2"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  Counting down to the big day
                </p>
                <div className="flex items-center justify-center gap-2 sm:gap-3">
                  <MiniCountdownBlock value={days} label="Days" />
                  <span className="text-sm text-[#D4AF37] pb-3">:</span>
                  <MiniCountdownBlock value={hours} label="Hrs" />
                  <span className="text-sm text-[#D4AF37] pb-3">:</span>
                  <MiniCountdownBlock value={minutes} label="Mins" />
                  <span className="text-sm text-[#D4AF37] pb-3">:</span>
                  <MiniCountdownBlock value={seconds} label="Secs" />
                </div>
              </motion.div>
            )}

            {isAttending && (
              <div className="mt-8 space-y-3 text-left">
                <div className="flex items-start gap-3 rounded-xl bg-[#C48B7A]/10 p-4">
                  <Calendar className="h-5 w-5 mt-0.5 text-[#C48B7A] flex-shrink-0" />
                  <div>
                    <p
                      className="text-sm font-medium text-[#2D4A3E]"
                      style={{ fontFamily: "var(--font-body)" }}
                    >
                      {WEDDING.date}
                    </p>
                    <p
                      className="text-xs text-[#3A5F4B]/80"
                      style={{ fontFamily: "var(--font-body)" }}
                    >
                      Ceremony begins at {WEDDING.time}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-[#C48B7A]/10 p-4">
                  <MapPin className="h-5 w-5 mt-0.5 text-[#C48B7A] flex-shrink-0" />
                  <div>
                    <a
                      href={`https://maps.app.goo.gl/veSjUnzQDsSgsjF27`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block"
                    >
                      <p
                        className="text-sm font-medium text-[#2D4A3E] underline decoration-[#2D4A3E]/30 underline-offset-2 group-hover:decoration-[#2D4A3E] transition-colors"
                        style={{ fontFamily: "var(--font-serif-display), serif" }}
                      >
                        {WEDDING.venue}
                      </p>
                      <p
                        className="text-xs text-[#3A5F4B]/80 group-hover:text-[#3A5F4B] transition-colors"
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        {WEDDING.venueAddress}
                      </p>
                    </a>
                  </div>
                </div>
                {guest.plusOne > 0 && (
                  <div className="flex items-start gap-3 rounded-xl bg-[#C48B7A]/10 p-4">
                    <Sparkles className="h-5 w-5 mt-0.5 text-[#C48B7A] flex-shrink-0" />
                    <div>
                      <p
                        className="text-sm font-medium text-[#2D4A3E]"
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        Plus {guest.plusOne} guest{guest.plusOne > 1 ? "s" : ""}
                      </p>
                      <p
                        className="text-xs text-[#3A5F4B]/80"
                        style={{ fontFamily: "var(--font-body)" }}
                      >
                        We've reserved seats for your party
                      </p>
                    </div>
                  </div>
                )}
                {guest.message && (
                  <div className="rounded-xl bg-[#D4AF37]/10 p-4">
                    <p
                      className="text-xs uppercase tracking-widest text-[#A8862B] mb-1"
                      style={{ fontFamily: "var(--font-body)" }}
                    >
                      Your note
                    </p>
                    <p
                      className="text-sm italic text-[#4A4038]"
                      style={{ fontFamily: "var(--font-serif-display), serif" }}
                    >
                      &ldquo;{guest.message}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            )}

            {!isAttending && guest.message && (
              <div className="mt-6 rounded-xl bg-[#C48B7A]/10 p-4 text-left">
                <p
                  className="text-xs uppercase tracking-widest text-[#3A5F4B] mb-1"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  Your note
                </p>
                <p
                  className="text-sm italic text-[#2D4A3E]"
                  style={{ fontFamily: "var(--font-serif-display), serif" }}
                >
                  &ldquo;{guest.message}&rdquo;
                </p>
              </div>
            )}

            <div className="mt-8 flex items-center justify-center gap-2">
              <Heart className="h-3 w-3 text-[#FF6B81] fill-[#FF8FA3]" />
              <span
                className="text-sm italic text-[#C48B7A]"
                style={{ fontFamily: "var(--font-serif-display), serif" }}
              >
                {WEDDING.hashtag}
              </span>
              <Heart className="h-3 w-3 text-[#FF6B81] fill-[#FF8FA3]" />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Form state
  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative max-w-2xl w-full bg-[#FDFBF7] border border-[#E8DFD0] rounded-sm shadow-2xl overflow-hidden"
      >
        {/* Inner gold frame */}
        <div className="absolute inset-3 sm:inset-5 border border-[#D4AF37]/50 pointer-events-none rounded-sm" />

        {/* Corner florals */}
        <FloralSpray
          className="pointer-events-none absolute -top-4 -right-4 w-24 sm:w-32 opacity-90"
          style={{ zIndex: 1 }}
        />
        <FloralSpray
          className="pointer-events-none absolute -bottom-8 -left-4 w-24 sm:w-32 opacity-90"
          style={{ transform: "scale(-1, -1)", zIndex: 1 }}
        />

        <div className="relative px-6 py-10 sm:px-12 sm:py-14">
          {/* Header */}
          <div className="text-center">
            <p
              className="text-xs font-medium uppercase tracking-[0.3em] text-[#C48B7A]"
              style={{ fontFamily: "var(--font-body)" }}
            >
              You're cordially invited to the wedding of
            </p>

            {/* Names with wreath */}
            <div className="relative mt-4 inline-block">
              <WreathArch
                className="absolute left-1/2 -translate-x-1/2 -top-8 w-64 sm:w-80 opacity-95"
                style={{ pointerEvents: "none" }}
              />
              <h1
                className="relative pt-10 sm:pt-12 text-[#C48B7A]"
                style={{
                  fontFamily: "var(--font-script), cursive",
                  lineHeight: 1,
                }}
              >
                <span className="block text-5xl sm:text-6xl text-[#800080]">
                  {WEDDING.groomName}
                </span>
                <span
                  className="block my-0.5 text-3xl sm:text-4xl text-[#D4AF37]"
                  style={{ fontFamily: "var(--font-serif-display), serif" }}
                >
                  &amp;
                </span>
                <span className="block text-5xl sm:text-6xl text-[#800080]">
                  {WEDDING.brideName}
                </span>
              </h1>
            </div>

            <div
              className="mt-5 flex items-center justify-center flex-wrap gap-x-3 gap-y-1 text-[#2D4A3E]"
              style={{ fontFamily: "var(--font-body)" }}
            >
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                <Calendar className="h-3.5 w-3.5 text-[#C48B7A]" />
                {WEDDING.date}
              </span>
              <span className="text-[#D4AF37]">·</span>
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                <Clock className="h-3.5 w-3.5 text-[#C48B7A]" />
                {WEDDING.time}
              </span>
              <span className="text-[#D4AF37]">·</span>
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                <MapPin className="h-3.5 w-3.5 text-[#C48B7A]" />
                {WEDDING.venue}, {WEDDING.venueAddress}
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="my-8 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-[#D4AF37]/60" />
            <Sparkles className="h-3 w-3 text-[#D4AF37]" />
            <span className="h-px w-12 bg-[#D4AF37]/60" />
          </div>

          {/* Personal greeting */}
          <div className="text-center">
            <p
              className="text-xl sm:text-2xl text-[#2D4A3E]"
              style={{ fontFamily: "var(--font-serif-display), serif" }}
            >
              Dear <span className="italic">{guest?.name}</span>,
            </p>
            {guest?.details && (
              <p
                className="mt-3 text-[#3A5F4B]/80 leading-relaxed max-w-lg mx-auto text-sm sm:text-base"
                style={{ fontFamily: "var(--font-body)" }}
              >
                {guest.details}
              </p>
            )}
            <p
              className="mt-4 text-[#3A5F4B]/80 leading-relaxed max-w-lg mx-auto text-sm sm:text-base"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {WEDDING.hostLine1} {WEDDING.hostSeparator} {WEDDING.hostLine2}{" "}
              would be honored by your presence at the marriage of their
              children. Please let us know if you can make it by{" "}
              <span className="font-semibold text-[#2D4A3E]">
                {WEDDING.rsvpDeadline}
              </span>
              .
            </p>
          </div>

          {/* Decision selector */}
          <div className="mt-10">
            <p
              className="text-sm font-medium text-[#2D4A3E] mb-3 text-center"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Will you join us?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <DecisionCard
                selected={decision === "attending"}
                onClick={() => setDecision("attending")}
                icon={<Heart className="h-6 w-6" />}
                title="Joyfully Accepts"
                subtitle="Can't wait to celebrate!"
              />
              <DecisionCard
                selected={decision === "declined"}
                onClick={() => setDecision("declined")}
                icon={<X className="h-6 w-6" />}
                title="Regretfully Declines"
                subtitle="Will be there in spirit"
              />
            </div>
          </div>

          {/* Conditional: plus one selector */}
          <AnimatePresence>
            {decision === "attending" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="mt-8">
                  <p
                    className="text-sm font-medium text-[#2D4A3E] mb-3"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    How many guests will be in your party (including you)?
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {[1, 2, 3, 4, 5].map((n) => {
                      const selected = plusOne === n - 1;
                      return (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setPlusOne(n - 1)}
                          className={`h-12 w-12 rounded-full border-2 text-lg transition-all ${
                            selected
                              ? "border-[#C48B7A] bg-[#C48B7A] text-white scale-110 shadow-lg"
                              : "border-[#E8DFD0] bg-white/60 text-[#2D4A3E] hover:border-[#C48B7A]"
                          }`}
                          style={{ fontFamily: "var(--font-serif-display), serif" }}
                        >
                          {n}
                        </button>
                      );
                    })}
                  </div>
                  <p
                    className="mt-2 text-xs text-[#3A5F4B]/70"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    {plusOne === 0
                      ? "Just you — we can't wait!"
                      : `You + ${plusOne} guest${plusOne > 1 ? "s" : ""}`}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message */}
          <div className="mt-8">
            <p
              className="text-sm font-medium text-[#2D4A3E] mb-2"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Leave a note for the couple{" "}
              <span className="text-[#C48B7A]/60 font-normal">(optional)</span>
            </p>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Send your love, well wishes, or a song request…"
              maxLength={500}
              className="bg-white/70 border-[#E8DFD0] focus-visible:ring-[#C48B7A] text-[#2D4A3E] placeholder:text-[#3A5F4B]/50 min-h-[100px]"
            />
            <p
              className="mt-1 text-right text-xs text-[#C48B7A]/70"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {message.length}/500
            </p>
          </div>

          {/* Submit */}
          <div className="mt-8">
            <Button
              onClick={handleSubmit}
              disabled={submitting || !decision}
              className="w-full h-14 rounded-full bg-gradient-to-r from-[#C48B7A] to-[#B8897B] hover:from-[#B8897B] hover:to-[#A87868] text-white font-medium text-base shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] border border-[#D4AF37]/30"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Sealing your RSVP…
                </>
              ) : (
                <>
                  <Heart className="h-5 w-5 mr-2" />
                  {decision === "declined"
                    ? "Send Regrets with Love"
                    : "Seal My RSVP"}
                </>
              )}
            </Button>
            <p
              className="mt-3 text-center text-xs text-[#800080]/70"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Response before {WEDDING.rsvpDeadline}.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function DecisionCard({
  selected,
  onClick,
  icon,
  title,
  subtitle,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`relative rounded-2xl border-2 p-5 text-left transition-all overflow-hidden ${
        selected
          ? "border-[#C48B7A] bg-[#C48B7A]/10 shadow-lg"
          : "border-[#E8DFD0] bg-white/60 hover:border-[#C48B7A]"
      }`}
    >
      <div className="flex items-center gap-3 text-[#C48B7A]">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            selected ? "bg-[#800080] text-white" : "bg-[#C48B7A]/15"
          }`}
        >
          {icon}
        </div>
        <div>
          <p
            className="text-lg text-[#800080]"
            style={{ fontFamily: "var(--font-serif-display), serif" }}
          >
            {title}
          </p>
          <p
            className="text-xs text-[#3A5F4B]/70"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {subtitle}
          </p>
        </div>
      </div>
      {selected && (
        <motion.div
          layoutId={`check-rsvp`}
          className="absolute top-3 right-3"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C48B7A] text-white">
            <Check className="h-3.5 w-3.5" />
          </div>
        </motion.div>
      )}
    </motion.button>
  );
}