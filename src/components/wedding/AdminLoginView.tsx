"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Heart, KeyRound, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { setStoredAdminToken } from "@/lib/auth-client";

export default function AdminLoginView({
  onBack,
  onSuccess,
}: {
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) {
      toast.error("Please enter the admin password");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data?.error || "Login failed");
        setSubmitting(false);
        return;
      }
      if (data.token) setStoredAdminToken(data.token);
      toast.success("Welcome back, planner!");
      onSuccess();
    } catch {
      toast.error("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <motion.button
        onClick={onBack}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-sm text-[#3A5F4B] hover:text-[#2D4A3E] transition-colors"
        style={{ fontFamily: "var(--font-body)" }}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to invitation
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative max-w-md w-full bg-[#FDFBF7] border border-[#E8DFD0] rounded-sm shadow-2xl p-8 sm:p-10"
      >
        {/* Inner gold frame */}
        <div className="absolute inset-3 border border-[#D4AF37]/50 pointer-events-none rounded-sm" />

        <div className="relative text-center">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto w-fit"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C48B7A] to-[#B8897B] shadow-lg">
              <Lock className="h-7 w-7 text-white" />
            </div>
          </motion.div>
          <h1
            className="mt-5 text-3xl text-[#2D4A3E]"
            style={{ fontFamily: "var(--font-serif-display), serif" }}
          >
            Planner Login
          </h1>
          <p
            className="mt-2 text-sm text-[#3A5F4B]/80"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Sign in to manage the wedding guest list
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative mt-8 space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-[#2D4A3E] text-sm font-medium"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Admin Password
            </Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C48B7A]" />
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your secret key"
                autoFocus
                className="pl-10 h-11 bg-white/70 border-[#E8DFD0] focus-visible:ring-[#C48B7A] text-[#2D4A3E]"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-full bg-gradient-to-r from-[#C48B7A] to-[#B8897B] hover:from-[#B8897B] hover:to-[#A87868] text-white font-medium shadow-lg disabled:opacity-50 transition-all hover:shadow-xl border border-[#D4AF37]/30"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Unlocking…
              </>
            ) : (
              <>
                <Heart className="h-4 w-4 mr-2" />
                Enter Dashboard
              </>
            )}
          </Button>
        </form>

        <p
          className="relative mt-6 text-center text-xs text-[#3A5F4B]/70"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Only the wedding planner has access to this area.
         
        </p>
      </motion.div>
    </div>
  );
}
