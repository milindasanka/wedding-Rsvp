"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  Loader2,
  LogOut,
  Mail,
  Plus,
  Search,
  Trash2,
  User,
  Users,
  XCircle,
  Eye,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  adminFetch,
  clearStoredAdminToken,
} from "@/lib/auth-client";

type Guest = {
  id: string;
  name: string;
  details: string | null;
  token: string;
  status: string;
  plusOne: number;
  message: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  createdAt: string;
};

type Stats = {
  total: number;
  attending: number;
  declined: number;
  pending: number;
  viewed: number;
  totalGuests: number;
};

export default function AdminDashboardView({
  onLogout,
}: {
  onLogout: () => void;
}) {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [viewing, setViewing] = useState<Guest | null>(null);

  const fetchGuests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch("/api/admin/guests");
      const data = await res.json();
      if (res.ok && data.ok) {
        setGuests(data.guests);
      } else if (res.status === 401) {
        toast.error("Session expired. Please log in again.");
        clearStoredAdminToken();
        onLogout();
        return;
      } else {
        toast.error("Failed to load guests");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGuests();
  }, [fetchGuests]);

  async function handleLogout() {
    try {
      await fetch("/api/admin/login", { method: "DELETE" });
    } finally {
      clearStoredAdminToken();
      onLogout();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this guest from the invitation list?")) return;
    try {
      const res = await adminFetch(`/api/admin/guests/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Guest removed");
        setGuests((g) => g.filter((x) => x.id !== id));
      } else {
        toast.error("Failed to delete");
      }
    } catch {
      toast.error("Network error");
    }
  }

  function copyLink(token: string) {
    const link = `${window.location.origin}/?token=${token}`;
    navigator.clipboard.writeText(link).then(() => {
      toast.success("Link copied to clipboard!", { description: link });
    });
  }

  function openGuestLink(token: string) {
    window.open(`/?token=${token}`, "_blank");
  }

  const stats: Stats = {
    total: guests.length,
    attending: guests.filter((g) => g.status === "attending").length,
    declined: guests.filter((g) => g.status === "declined").length,
    pending: guests.filter((g) => g.status === "pending").length,
    viewed: guests.filter((g) => g.viewedAt).length,
    totalGuests: guests
      .filter((g) => g.status === "attending")
      .reduce((sum, g) => sum + 1 + g.plusOne, 0),
  };

  const filtered = guests.filter((g) => {
    const matchesSearch =
      !search ||
      g.name.toLowerCase().includes(search.toLowerCase()) 
    const matchesStatus = statusFilter === "all" || g.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="relative z-10 min-h-screen bg-gradient-to-br from-[#FDFBF7] via-[#FAF6EE] to-[#F5EFE2]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#E8DFD0] bg-[#FDFBF7]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C48B7A] to-[#B8897B] shadow-md">
              <Heart className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1
                className="text-xl text-[#2D4A3E] leading-tight"
                style={{ fontFamily: "var(--font-serif-display), serif" }}
              >
                Sanka &amp; Kasuni · Planner
              </h1>
              <p
                className="text-xs text-[#3A5F4B]/70"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Guest &amp; RSVP Management
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setAddOpen(true)}
              className="h-10 rounded-full bg-gradient-to-r from-[#C48B7A] to-[#B8897B] hover:from-[#B8897B] hover:to-[#A87868] text-white shadow-md border border-[#D4AF37]/30"
              style={{ fontFamily: "var(--font-body)" }}
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Guest
            </Button>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="h-10 rounded-full border-[#E8DFD0] text-[#3A5F4B] hover:bg-[#C48B7A]/10"
              style={{ fontFamily: "var(--font-body)" }}
            >
              <LogOut className="h-4 w-4 mr-1.5" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard
            icon={<Users className="h-4 w-4" />}
            label="Total Invited"
            value={stats.total}
            tone="rose"
          />
          <StatCard
            icon={<CheckCircle2 className="h-4 w-4" />}
            label="Attending"
            value={stats.attending}
            tone="green"
          />
          <StatCard
            icon={<XCircle className="h-4 w-4" />}
            label="Declined"
            value={stats.declined}
            tone="rose"
          />
          <StatCard
            icon={<Clock className="h-4 w-4" />}
            label="Pending"
            value={stats.pending}
            tone="amber"
          />
          <StatCard
            icon={<Eye className="h-4 w-4" />}
            label="Viewed"
            value={stats.viewed}
            tone="blue"
          />
          <StatCard
            icon={<Sparkles className="h-4 w-4" />}
            label="Total Guests"
            value={stats.totalGuests}
            tone="rose"
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C48B7A]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name..."
              className="pl-10 h-10 bg-white border-[#E8DFD0] focus-visible:ring-[#C48B7A] text-[#2D4A3E]"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44 h-10 bg-white border-[#E8DFD0] focus:ring-[#C48B7A]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="attending">Attending</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Guest list */}
        <div className="rounded-2xl border border-[#E8DFD0] bg-[#FDFBF7]/80 backdrop-blur-sm overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#C48B7A]" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="h-10 w-10 mx-auto text-[#C48B7A]/40" />
              <p
                className="mt-3 text-[#2D4A3E] font-medium"
                style={{ fontFamily: "var(--font-body)" }}
              >
                {guests.length === 0
                  ? "No guests yet"
                  : "No guests match your filter"}
              </p>
              <p
                className="mt-1 text-sm text-[#3A5F4B]/70"
                style={{ fontFamily: "var(--font-body)" }}
              >
                {guests.length === 0
                  ? "Click 'Add Guest' to invite your first guest."
                  : "Try a different search or status."}
              </p>
              {guests.length === 0 && (
                <Button
                  onClick={() => setAddOpen(true)}
                  className="mt-4 rounded-full bg-[#C48B7A] hover:bg-[#B8897B] text-white"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Guest
                </Button>
              )}
            </div>
          ) : (
            <div className="max-h-[60vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-[#C48B7A]/10 backdrop-blur text-[#2D4A3E]" style={{ fontFamily: "var(--font-body)" }}>
                  <tr>
                    <th className="text-left font-medium px-4 py-3">Guest</th>
                   
                    <th className="text-left font-medium px-4 py-3">Status</th>
                    <th className="text-left font-medium px-4 py-3 hidden sm:table-cell">
                      Activity
                    </th>
                    <th className="text-right font-medium px-4 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFD0]">
                  <AnimatePresence>
                    {filtered.map((g) => (
                      <motion.tr
                        key={g.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="hover:bg-[#C48B7A]/5 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setViewing(g)}
                            className="text-left"
                          >
                            <div className="flex items-center gap-2">
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C48B7A]/15 text-[#B8897B] font-medium text-xs">
                                {g.name
                                  .split(" ")
                                  .slice(0, 2)
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium text-[#2D4A3E]">
                                  {g.name}
                                </p>
                                {g.plusOne > 0 && g.status === "attending" && (
                                  <p className="text-xs text-[#3A5F4B]/70">
                                    +{g.plusOne} guest
                                    {g.plusOne > 1 ? "s" : ""}
                                  </p>
                                )}
                              </div>
                            </div>
                          </button>
                        </td>                        
                        <td className="px-4 py-3">
                          <StatusBadge status={g.status} />
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <ActivityInfo guest={g} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <IconButton
                              onClick={() => copyLink(g.token)}
                              title="Copy RSVP link"
                            >
                              <Copy className="h-4 w-4" />
                            </IconButton>
                            <IconButton
                              onClick={() => openGuestLink(g.token)}
                              title="Open RSVP page"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </IconButton>
                            <IconButton
                              onClick={() => handleDelete(g.id)}
                              title="Remove guest"
                              danger
                            >
                              <Trash2 className="h-4 w-4" />
                            </IconButton>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <AddGuestDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreated={() => {
          setAddOpen(false);
          fetchGuests();
        }}
      />

      <GuestDetailDialog
        guest={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
        onCopyToken={(token) => copyLink(token)}
      />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: "rose" | "green" | "amber" | "blue";
}) {
  const tones: Record<string, string> = {
    rose: "from-[#C48B7A] to-[#B8897B] text-white",
    green: "from-[#3A5F4B] to-[#2D4A3E] text-white",
    amber: "from-[#D4AF37] to-[#B8902A] text-white",
    blue: "from-[#A8B89E] to-[#7A8A70] text-white",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[#E8DFD0] bg-[#FDFBF7]/80 backdrop-blur-sm p-4 shadow-sm"
    >
      <div
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${tones[tone]} shadow-sm`}
      >
        {icon}
      </div>
      <p
        className="mt-3 text-2xl font-semibold text-[#2D4A3E]"
        style={{ fontFamily: "var(--font-serif-display), serif" }}
      >
        {value}
      </p>
      <p
        className="text-xs text-[#3A5F4B]/70"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {label}
      </p>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "attending")
    return (
      <Badge className="bg-[#3A5F4B]/15 text-[#2D4A3E] hover:bg-[#3A5F4B]/15 border border-[#3A5F4B]/30">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Attending
      </Badge>
    );
  if (status === "declined")
    return (
      <Badge className="bg-[#C48B7A]/15 text-[#B8897B] hover:bg-[#C48B7A]/15 border border-[#C48B7A]/30">
        <XCircle className="h-3 w-3 mr-1" />
        Declined
      </Badge>
    );
  return (
    <Badge className="bg-[#D4AF37]/15 text-[#A8862B] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30">
      <Clock className="h-3 w-3 mr-1" />
      Pending
    </Badge>
  );
}

function ActivityInfo({ guest }: { guest: Guest }) {
  const fmt = (d: string | null) =>
    d ? new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : null;
  const viewed = fmt(guest.viewedAt);
  const responded = fmt(guest.respondedAt);
  if (responded) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-[#3A5F4B]">
        <CheckCircle2 className="h-3 w-3 text-[#3A5F4B]" />
        Replied {responded}
      </div>
    );
  }
  if (viewed) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-[#A8862B]">
        <Eye className="h-3 w-3" />
        Opened {viewed}
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 text-xs text-[#C48B7A]/70">
      <Clock className="h-3 w-3" />
      Not opened
    </div>
  );
}

function IconButton({
  children,
  onClick,
  title,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-all ${
        danger
          ? "border-[#C48B7A]/30 text-[#C48B7A] hover:bg-[#C48B7A]/10 hover:border-[#C48B7A]"
          : "border-[#E8DFD0] text-[#3A5F4B] hover:bg-[#C48B7A]/10 hover:border-[#C48B7A]"
      }`}
    >
      {children}
    </button>
  );
}

function AddGuestDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      // Reset after closing animation
      const t = setTimeout(() => {
        setName("");
        setEmail("");
        setDetails("");
        setGeneratedLink(null);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // if (!name.trim() || !email.trim()) {
    //   toast.error("Name and email are required");
    //   return;
    // }
    setSubmitting(true);
    try {
      const res = await adminFetch("/api/admin/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          
          details: details.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data?.error || "Failed to create guest");
        setSubmitting(false);
        return;
      }
      setGeneratedLink(data.link);
      toast.success(`${name} has been invited!`);
    } catch {
      toast.error("Network error");
      setSubmitting(false);
    }
  }

  function copyGenerated() {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink).then(() => {
      toast.success("Link copied!", { description: generatedLink });
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl border-[#E8DFD0] bg-[#FDFBF7]">
        <DialogHeader>
          <DialogTitle
            className="text-2xl text-[#2D4A3E]"
            style={{ fontFamily: "var(--font-serif-display), serif" }}
          >
            {generatedLink ? "Invitation Ready!" : "Invite a Guest"}
          </DialogTitle>
          <DialogDescription className="text-[#3A5F4B]/80">
            {generatedLink
              ? "Share this personal link with your guest."
              : "Enter your guest's details. A unique RSVP link will be generated."}
          </DialogDescription>
        </DialogHeader>

        {generatedLink ? (
          <div className="space-y-4 py-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border-2 border-dashed border-[#C48B7A]/50 bg-[#C48B7A]/5 p-4"
            >
              <p className="text-xs uppercase tracking-widest text-[#B8897B] mb-2">
                Personal RSVP Link for {name}
              </p>
              <p className="font-mono text-sm text-[#2D4A3E] break-all">
                {generatedLink}
              </p>
            </motion.div>
            <div className="flex gap-2">
              <Button
                onClick={copyGenerated}
                className="flex-1 h-10 rounded-full bg-[#C48B7A] hover:bg-[#B8897B] text-white"
                style={{ fontFamily: "var(--font-body)" }}
              >
                <Copy className="h-4 w-4 mr-1.5" />
                Copy Link
              </Button>
              <Button
                onClick={() => {
                  window.open(generatedLink, "_blank");
                }}
                variant="outline"
                className="h-10 rounded-full border-[#E8DFD0] text-[#3A5F4B] hover:bg-[#C48B7A]/10"
                style={{ fontFamily: "var(--font-body)" }}
              >
                <ExternalLink className="h-4 w-4 mr-1.5" />
                Preview
              </Button>
            </div>
            <Button
              onClick={onCreated}
              variant="ghost"
              className="w-full h-10 text-[#3A5F4B] hover:bg-[#C48B7A]/10"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Done — Invite Another
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="g-name" className="text-[#2D4A3E]">
                Full Name <span className="text-[#C48B7A]">*</span>
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C48B7A]" />
                <Input
                  id="g-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                  className="pl-10 h-10 bg-white border-[#E8DFD0] focus-visible:ring-[#C48B7A] text-[#2D4A3E]"
                />
              </div>
            </div>
            {/* <div className="space-y-2">
              <Label htmlFor="g-email" className="text-[#2D4A3E]">
                Email Address <span className="text-[#C48B7A]">*</span>
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C48B7A]" />
                <Input
                  id="g-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"                  
                  className="pl-10 h-10 bg-white border-[#E8DFD0] focus-visible:ring-[#C48B7A] text-[#2D4A3E]"
                />
              </div>
            </div> */}
            <div className="space-y-2">
              <Label htmlFor="g-details" className="text-[#2D4A3E]">
                Personal Note{" "}
                <span className="text-[#C48B7A]/60 font-normal">(optional)</span>
              </Label>
              <Textarea
                id="g-details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="e.g., Dear Jane, we'd love to have you at our special day…"
                className="bg-white border-[#E8DFD0] focus-visible:ring-[#C48B7A] text-[#2D4A3E] min-h-[80px]"
              />
              <p className="text-xs text-[#3A5F4B]/70">
                This personal note will be shown to the guest on their RSVP
                page.
              </p>
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="rounded-full text-[#3A5F4B] hover:bg-[#C48B7A]/10"
                style={{ fontFamily: "var(--font-body)" }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-gradient-to-r from-[#C48B7A] to-[#B8897B] hover:from-[#B8897B] hover:to-[#A87868] text-white shadow-md"
                style={{ fontFamily: "var(--font-body)" }}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                    Creating…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-1.5" />
                    Generate Link
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function GuestDetailDialog({
  guest,
  onOpenChange,
  onCopyToken,
}: {
  guest: Guest | null;
  onOpenChange: (open: boolean) => void;
  onCopyToken: (token: string) => void;
}) {
  if (!guest) return null;
  return (
    <Dialog open={!!guest} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl border-[#E8DFD0] bg-[#FDFBF7]">
        <DialogHeader>
          <DialogTitle
            className="text-2xl text-[#2D4A3E]"
            style={{ fontFamily: "var(--font-serif-display), serif" }}
          >
            {guest.name}
          </DialogTitle>
          <DialogDescription className="text-[#3A5F4B]/80">
            Guest details and RSVP status
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          
          <DetailRow icon={<Calendar className="h-4 w-4" />} label="Status">
            <StatusBadge status={guest.status} />
          </DetailRow>
          {guest.status === "attending" && (
            <DetailRow icon={<Users className="h-4 w-4" />} label="Party Size">
              {guest.plusOne + 1} {guest.plusOne + 1 > 1 ? "guests" : "guest"}
            </DetailRow>
          )}
          {guest.details && (
            <div className="rounded-xl bg-[#C48B7A]/10 p-3">
              <p className="text-xs uppercase tracking-widest text-[#B8897B] mb-1">
                Personal Note Sent
              </p>
              <p
                className="text-sm text-[#2D4A3E] italic"
                style={{ fontFamily: "var(--font-serif-display), serif" }}
              >
                "{guest.details}"
              </p>
            </div>
          )}
          {guest.message && (
            <div className="rounded-xl bg-[#D4AF37]/10 p-3">
              <p className="text-xs uppercase tracking-widest text-[#A8862B] mb-1">
                Guest's Note to Couple
              </p>
              <p
                className="text-sm text-[#4A4038] italic"
                style={{ fontFamily: "var(--font-serif-display), serif" }}
              >
                "{guest.message}"
              </p>
            </div>
          )}
          <div className="rounded-xl border-2 border-dashed border-[#C48B7A]/50 bg-[#C48B7A]/5 p-3">
            <p className="text-xs uppercase tracking-widest text-[#B8897B] mb-1">
              Personal RSVP Link
            </p>
            <p className="font-mono text-xs text-[#2D4A3E] break-all mb-2">
              {typeof window !== "undefined"
                ? `${window.location.origin}/?token=${guest.token}`
                : `/?token=${guest.token}`}
            </p>
            <Button
              size="sm"
              onClick={() => onCopyToken(guest.token)}
              className="h-8 rounded-full bg-[#C48B7A] hover:bg-[#B8897B] text-white"
              style={{ fontFamily: "var(--font-body)" }}
            >
              <Copy className="h-3.5 w-3.5 mr-1" />
              Copy Link
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C48B7A]/15 text-[#B8897B]">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-xs text-[#3A5F4B]/70">{label}</p>
        <div className="text-sm text-[#2D4A3E]">{children}</div>
      </div>
    </div>
  );
}
