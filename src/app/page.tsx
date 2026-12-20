"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import HomeView from "@/components/wedding/HomeView";
import RsvpView from "@/components/wedding/RsvpView";
import AdminLoginView from "@/components/wedding/AdminLoginView";
import AdminDashboardView from "@/components/wedding/AdminDashboardView";
import PetalBackground from "@/components/wedding/PetalBackground";
import { motion } from "framer-motion";
import { adminFetch } from "@/lib/auth-client";

type View = "home" | "rsvp" | "admin-login" | "admin-dashboard";

function RoutedApp() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const admin = params.get("admin");
  const [view, setView] = useState<View>("home");
  const [authChecked, setAuthChecked] = useState(false);

  // Decide initial view from URL
  useEffect(() => {
    if (token) {
      setView("rsvp");
      setAuthChecked(true);
      return;
    }
    if (admin === "login") {
      setView("admin-login");
      setAuthChecked(true);
      return;
    }
    if (admin === "dashboard") {
      // verify session before showing dashboard — uses adminFetch so the
      // bearer token from localStorage is sent (works in preview iframes
      // where third-party cookies are blocked).
      (async () => {
        try {
          const res = await adminFetch("/api/admin/guests", { method: "GET" });
          if (res.ok) {
            setView("admin-dashboard");
          } else {
            setView("admin-login");
          }
        } catch {
          setView("admin-login");
        } finally {
          setAuthChecked(true);
        }
      })();
      return;
    }
    setView("home");
    setAuthChecked(true);
  }, [token, admin]);

  function goAdmin() {
    router.push("/?admin=login");
  }

  function goHome() {
    router.push("/");
  }

  function goDashboard() {
    // After successful login, the bearer token is in localStorage.
    // Trigger a hard navigation so the auth-check effect re-runs with
    // the new token available.
    router.push("/?admin=dashboard");
  }

  const showPetals = view !== "admin-dashboard";

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FDFBF7] via-[#FAF6EE] to-[#F5EFE2]">
      {showPetals && <PetalBackground count={view === "home" ? 22 : 12} />}

      <motion.div
        key={view}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {view === "home" && <HomeView onAdmin={goAdmin} />}

        {view === "rsvp" && token && <RsvpView token={token} />}

        {view === "admin-login" && (
          <AdminLoginView onBack={goHome} onSuccess={goDashboard} />
        )}

        {view === "admin-dashboard" &&
          (authChecked ? (
            <AdminDashboardView onLogout={goHome} />
          ) : (
            <div className="relative z-10 min-h-screen flex items-center justify-center">
              <div
                className="animate-pulse text-[#800080]"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Loading…
              </div>
            </div>
          ))}
      </motion.div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FDFBF7] via-[#FAF6EE] to-[#F5EFE2]">
          <div
            className="animate-pulse text-[#800080]"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Loading…
          </div>
        </div>
      }
    >
      <RoutedApp />
    </Suspense>
  );
}
