"use client";

import { motion } from "framer-motion";
import { Calendar, Clock, Heart, Lock, MapPin, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { WEDDING } from "@/lib/constants";
import {
  CoupleIllustration,
  FloralSpray,
  WreathArch,
} from "@/components/wedding/Florals";
import Image from "next/image";

// --- Countdown hook -------------------------------------------------
function calculateTimeLeft(targetDate: string) {
  const target = new Date(targetDate).getTime();

  // Guard against invalid or missing date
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

function CountdownBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-sm border border-[#D4AF37]/40 bg-white/70 shadow-sm">
        <span
          className="text-xl sm:text-2xl font-bold text-[#4A4038]"
          style={{ fontFamily: "var(--font-serif-display), serif" }}
        >
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span
        className="mt-1 text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#3A5F4B]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {label}
      </span>
    </div>
  );
}
// ---------------------------------------------------------------------

export default function HomeView({ onAdmin }: { onAdmin: () => void }) {
  const { days, hours, minutes, seconds } = useCountdown(WEDDING.weddingDateISO);

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Top bar with admin access */}
      <header className="w-full px-6 py-5 flex justify-end">
        <button
          onClick={onAdmin}
          className="group inline-flex items-center gap-2 rounded-full border border-[#C48B7A]/40 bg-white/70 backdrop-blur-md px-4 py-2 text-xs font-medium tracking-wider uppercase text-[#2D4A3E] shadow-sm hover:bg-white hover:shadow-md transition-all"
          style={{ fontFamily: "var(--font-body)" }}
        >
          <Lock className="h-3.5 w-3.5 group-hover:rotate-12 transition-transform" />
          Login
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-16">
        <div className="relative w-full max-w-2xl">
          {/* Corner floral sprays */}
          <FloralSpray
            className="pointer-events-none absolute -top-8 -right-8 sm:-right-16 w-32 sm:w-44 opacity-90"
            style={{ zIndex: 1 }}
          />
          <FloralSpray
            className="pointer-events-none absolute -bottom-12 -left-8 sm:-left-16 w-32 sm:w-44 opacity-90"
            style={{ transform: "scale(-1, -1)", zIndex: 1 }}
          />

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative bg-[#FDFBF7] border border-[#E8DFD0] rounded-sm shadow-2xl overflow-hidden"
            style={{ zIndex: 2 }}
          >
            {/* Inner gold border frame */}
            <div className="absolute inset-3 sm:inset-5 border border-[#D4AF37]/50 pointer-events-none rounded-sm" />
            <div className="absolute inset-4 sm:inset-6 border border-[#D4AF37]/30 pointer-events-none rounded-sm" />

            <div className="relative px-6 py-12 sm:px-12 sm:py-16">
              {/* Top — couple illustration + names in wreath */}
              <div className="flex flex-col items-center text-center">
                {/* Couple illustration */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                  className="relative"
                >
                  <Image
                    src="/005.png"
                    alt="Couple"
                    width={176}
                    height={176}
                    className="w-32 sm:w-44 h-auto drop-shadow-sm opacity-90 rounded-lg object-cover"
                  />
                </motion.div>

                {/* Wreath arch + names */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="relative mt-2"
                >
                  <WreathArch
                    className="absolute left-1/2 -translate-x-1/2 -top-6 w-72 sm:w-96 opacity-95"
                    style={{ pointerEvents: "none" }}
                  />
                  <h1
                    className="relative pt-12 sm:pt-16 text-[#800080]"
                    style={{
                      fontFamily: "var(--font-script), cursive",
                      lineHeight: 1,
                    }}
                  >
                    <motion.span
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7, duration: 0.8 }}
                      className="block text-6xl sm:text-7xl md:text-8xl"
                    >
                      {WEDDING.groomName}
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.6, rotate: -30 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      transition={{ delay: 1, duration: 0.7, type: "spring", stiffness: 200 }}
                      className="block my-1 text-4xl sm:text-5xl text-[#D4AF37]"
                      style={{ fontFamily: "var(--font-serif-display), serif" }}
                    >
                      &amp;
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.1, duration: 0.8 }}
                      className="block text-6xl sm:text-7xl md:text-8xl"
                    >
                      {WEDDING.brideName}
                    </motion.span>
                  </h1>
                </motion.div>
              </div>

              {/* Divider with ornament */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4, duration: 0.8 }}
                className="flex items-center justify-center gap-3 my-8"
              >
                <span className="h-px w-12 bg-[#D4AF37]/60" />
                <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                <span className="h-px w-12 bg-[#D4AF37]/60" />
              </motion.div>

              {/* Context line */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6, duration: 0.8 }}
                className="text-center text-xs sm:text-sm italic text-[#3A5F4B]"
                style={{ fontFamily: "var(--font-body)" }}
              >
              </motion.p>

              {/* Countdown timer */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8, duration: 0.8 }}
                className="mt-7 flex items-center justify-center gap-3 sm:gap-4"
              >
                <CountdownBlock value={days} label="Days" />
                <span className="text-lg text-[#D4AF37] pb-4">:</span>
                <CountdownBlock value={hours} label="Hours" />
                <span className="text-lg text-[#D4AF37] pb-4">:</span>
                <CountdownBlock value={minutes} label="Mins" />
                <span className="text-lg text-[#D4AF37] pb-4">:</span>
                <CountdownBlock value={seconds} label="Secs" />
              </motion.div>

              {/* Date / Time / Venue block */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.2, duration: 0.9 }}
                className="mt-8 flex flex-col items-center gap-6"
              >
                {/* Date with large day number */}
                <div className="flex flex-col items-center">
                  <p
                    className="text-xs sm:text-sm uppercase tracking-[0.4em] text-[#2D4A3E]"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    {WEDDING.dateMonth}
                  </p>
                  <p
                    className="text-7xl sm:text-8xl font-bold text-[#4A4038] leading-none my-1"
                    style={{ fontFamily: "var(--font-serif-display), serif" }}
                  >
                    {WEDDING.dateDay}
                  </p>
                  <p
                    className="text-xs sm:text-sm uppercase tracking-[0.4em] text-[#2D4A3E]"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    {WEDDING.dateYear}
                  </p>
                </div>

                {/* Time + Venue */}
                <div className="flex flex-col items-center gap-2 mt-2">
                  <div className="flex items-center gap-2 text-[#2D4A3E]">
                    <Clock className="h-3.5 w-3.5 text-[#800080]" />
                    <span
                      className="text-sm sm:text-base tracking-wider"
                      style={{ fontFamily: "var(--font-body)" }}
                    >
                      {WEDDING.time}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[#2D4A3E]">
                    <MapPin className="h-3.5 w-3.5 text-[#800080]" />
                    <span
                      className="text-sm sm:text-base"
                      style={{ fontFamily: "var(--font-serif-display), serif" }}
                    >
                      at {WEDDING.venue}
                    </span>
                  </div>
                  <p
                    className="text-xs sm:text-sm uppercase tracking-[0.3em] text-[#3A5F4B]"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    {WEDDING.venueAddress}
                  </p>
                </div>

                {/* Map */}
                <div className="w-full mt-2">
                  {/* <div className="w-full rounded-sm overflow-hidden border border-[#D4AF37]/30 shadow-md"> */}
                    {/* <iframe
                      src={`https://www.google.com/maps?q=${encodeURIComponent(
                        WEDDING.venueAddress
                      )}&output=embed`}
                      width="100%"
                      height="220"
                      style={{ border: 0 }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Venue Location"
                    /> */}
                  {/* </div> */}
                  
                    <a href={`https://maps.app.goo.gl/veSjUnzQDsSgsjF27`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 flex items-center justify-center gap-1 text-xs uppercase tracking-wider text-[#800080] underline underline-offset-2"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    <MapPin className="h-3 w-3" />
                    Get Directions
                  </a>
                </div>
              </motion.div>

              {/* Hashtag */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.6, duration: 0.8 }}
                className="mt-10 flex items-center justify-center gap-2"
              >
                <Heart className="h-3 w-3 text-[#FF6B81] fill-[#FF8FA3]" />
                <span
                  className="text-xs sm:text-sm italic text-[#C48B7A] tracking-wide"
                  style={{ fontFamily: "var(--font-serif-display), serif" }}
                >
                  {WEDDING.hashtag}
                </span>
                <Heart className="h-3 w-3 text-[#FF6B81] fill-[#FF8FA3]" />
              </motion.div>

              {/* Helper text */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.8, duration: 0.8 }}
                className="mt-6 text-center text-[10px] sm:text-xs text-[#3A5F4B]/70 tracking-wider"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Invited? Open your personal RSVP link from your invitation.
              </motion.p>
            </div>
          </motion.div>
        </div>
      </main>

      <footer
        className="mt-auto px-6 py-6 text-center text-[10px] sm:text-xs text-[#3A5F4B]/60 tracking-wider"
        style={{ fontFamily: "var(--font-body)" }}
      >
        With love · {WEDDING.coupleDisplay}
      </footer>
    </div>
  );
}