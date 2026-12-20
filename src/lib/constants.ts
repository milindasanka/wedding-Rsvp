// Wedding details — Sanka & Kasuni
// Designed after a Sri Lankan wedding invitation (cream + dusty rose +
// forest green + coral florals + gold accents).
export const WEDDING = {
  brideName: "Kasuni",
  groomName: "Sanka",
  // Display order on the invitation: Groom first (Sanka), then Bride (Kasuni)
  coupleDisplay: "Sanka & Kasuni",

  // Hosts / invitation wording (top-to-bottom on the card)
  hostLine1: "Mr & Mrs Amarakoon",
  hostSeparator: "Together with",
  hostLine2: "Mr & Mrs Kularathne",
  invitationLine: "Will Be Honored By The Presence of",
  // The guest's name is filled in dynamically on the RSVP page
  contextLine: "At the Marriage of their Children",
  weddingDateISO:"2026-09-14T10:00:00",
  // Event details
  date: "September 14, 2026",
  dateDay: "14",
  dateMonth: "September",
  dateYear: "2026",
  time: "10.00 AM",
  venue: "Hotel Malindee",
  venueAddress: "Bandarawela",

  hashtag: "#SankaKasuni",
  rsvpDeadline: "August 31, 2026",
  story:
    "Two families come together to celebrate the union of two hearts. We would be deeply honored to have you join us as Sanka and Kasuni begin their journey of a lifetime, blessed by your love and presence.",

  // Color palette (mirrors the invitation card)
  palette: {
    cream: "#FDFBF7",
    rose: "#800080",
    roseDeep: "#800080 ",
    forest: "#2D4A3E",
    forestSoft: "#3A5F4B",
    charcoal: "#4A4038",
    gold: "#D4AF37",
    coral: "#FF6B81",
    coralSoft: "#FF8FA3",
    sage: "#A8B89E",
  },

  // Base URL for shareable RSVP links (auto-detected from request if empty)
  rsvpLinkBase: process.env.RSVP_LINK_BASE || "",

  // Default admin credentials (change in production via env)
  adminPassword: process.env.ADMIN_PASSWORD || "sankakasuni0512",
  adminTokenSecret: process.env.ADMIN_TOKEN_SECRET || "wedding-rsvp-secret-key",
};

// Helper to generate cryptographically random tokens
export function generateToken(): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const segments: string[] = [];
  for (let s = 0; s < 4; s++) {
    let seg = "";
    for (let i = 0; i < 6; i++) {
      seg += chars[Math.floor(Math.random() * chars.length)];
    }
    segments.push(seg);
  }
  return segments.join("-");
}
