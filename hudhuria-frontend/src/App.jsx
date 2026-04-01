import { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const C = {
  crimson: "#8B1A1A",
  crimsonDark: "#6B1414",
  crimsonLight: "#C0392B",
  crimsonGlow: "rgba(139,26,26,0.15)",
  gold: "#C9A84C",
  goldLight: "#E8C96A",
  goldDark: "#A07830",
  goldGlow: "rgba(201,168,76,0.2)",
  cream: "#FAF8F2",
  dark: "#0F0C09",
  darkMid: "#1A1510",
  darkSurface: "#221C14",
  surface: "#FFFFFF",
  surfaceMuted: "#F7F4EE",
  border: "#E8E0D0",
  borderDark: "rgba(255,255,255,0.08)",
  muted: "#8A7E6E",
  text: "#1A1209",
  textLight: "#6B5E4E",
  green: "#1B6B3A",
  greenLight: "#E8F5EE",
  blue: "#1A4A7A",
  blueLight: "#E8F0FA",
  amber: "#B8750A",
  amberLight: "#FDF3E0",
  purple: "#5B21B6",
  purpleLight: "#EDE9FE",
};

const FONT = {
  display: "'Playfair Display', Georgia, serif",
  body: "'DM Sans', system-ui, sans-serif",
  mono: "'JetBrains Mono', monospace",
};

// ─── MOCK DATA ───────────────────────────────────────────────────────────────
const EVENTS = [
  { id: 1, title: "USIU Annual Tech Summit 2025", category: "Technology", date: "2025-08-15", time: "09:00", venue: "Main Auditorium", price: 0, capacity: 500, booked: 342, image: "🖥️", organizer: "CS Department", description: "Join us for a full-day exploration of emerging technologies, AI innovations, and career opportunities in tech. Featuring keynotes, workshops, and networking sessions with industry leaders from across East Africa.", featured: true, tags: ["AI", "Networking", "Career"], color: C.blue, colorLight: C.blueLight },
  { id: 2, title: "Cultural Night: Africa Uncut", category: "Culture", date: "2025-08-22", time: "18:00", venue: "Outdoor Amphitheater", price: 500, capacity: 800, booked: 756, image: "🎭", organizer: "Student Council", description: "A spectacular celebration of African culture featuring music, dance, fashion, and cuisine from across the continent. An unmissable evening of heritage and creativity.", featured: true, tags: ["Culture", "Entertainment", "Food"], color: C.crimson, colorLight: "#FBE8E8" },
  { id: 3, title: "Business Plan Competition", category: "Business", date: "2025-09-05", time: "10:00", venue: "Business School, Rm 201", price: 0, capacity: 150, booked: 89, image: "💼", organizer: "Strathmore Business School", description: "Present your startup idea to a panel of investors and industry veterans. Win seed funding up to KES 500,000 and mentorship opportunities from top entrepreneurs.", featured: false, tags: ["Entrepreneurship", "Competition", "Funding"], color: C.amber, colorLight: C.amberLight },
  { id: 4, title: "Mental Health Awareness Forum", category: "Wellness", date: "2025-09-10", time: "14:00", venue: "Student Center Hall", price: 0, capacity: 200, booked: 134, image: "🧠", organizer: "Health Services", description: "A safe space to discuss mental health, connect with counselors, and learn evidence-based coping strategies for student life.", featured: false, tags: ["Wellness", "Mental Health", "Community"], color: C.green, colorLight: C.greenLight },
  { id: 5, title: "Inter-University Sports Day", category: "Sports", date: "2025-09-18", time: "08:00", venue: "Sports Complex", price: 200, capacity: 1000, booked: 670, image: "⚽", organizer: "Athletics Department", description: "Annual sports competition featuring football, basketball, athletics and more against top Kenyan universities. Cheer on your fellow Chandarians!", featured: true, tags: ["Sports", "Competition", "Community"], color: C.green, colorLight: C.greenLight },
  { id: 6, title: "Photography Masterclass", category: "Arts", date: "2025-09-25", time: "11:00", venue: "Media Lab", price: 1500, capacity: 30, booked: 28, image: "📸", organizer: "Media Club", description: "Learn professional photography techniques from award-winning photojournalists. Includes studio session and portfolio review.", featured: false, tags: ["Photography", "Workshop", "Arts"], color: C.purple, colorLight: C.purpleLight },
];

const CATEGORIES = ["All", "Technology", "Culture", "Business", "Wellness", "Sports", "Arts", "Academic"];
const CAT_ICONS = { Technology: "💻", Culture: "🎭", Business: "💼", Wellness: "🧠", Sports: "⚽", Arts: "🎨", Academic: "📚", All: "✨" };

const BOOKINGS = [
  { id: "BK-2024-001", event: EVENTS[0], date: "2025-08-15", status: "confirmed", ticket: "GA-001", qr: "QR001" },
  { id: "BK-2024-002", event: EVENTS[4], date: "2025-09-18", status: "confirmed", ticket: "GA-045", qr: "QR002" },
  { id: "BK-2024-003", event: EVENTS[1], date: "2025-08-22", status: "pending", ticket: "VIP-012", qr: "QR003" },
];

const ORGANIZERS_PENDING = [
  { id: 1, name: "Drama Society", email: "drama@usiu.ac.ke", submitted: "2025-07-28", events: 3, members: 45 },
  { id: 2, name: "Environmental Club", email: "eco@usiu.ac.ke", submitted: "2025-07-30", events: 1, members: 28 },
];

const USERS = [
  { id: 1, name: "Amina Wanjiku", email: "amina@usiu.ac.ke", role: "student", joined: "2024-09-01", bookings: 7, status: "active" },
  { id: 2, name: "David Ochieng", email: "david@usiu.ac.ke", role: "organizer", joined: "2024-01-15", bookings: 0, status: "active" },
  { id: 3, name: "Fatuma Hassan", email: "fatuma@usiu.ac.ke", role: "student", joined: "2025-02-10", bookings: 3, status: "active" },
  { id: 4, name: "Kiptoo Mutai", email: "kiptoo@usiu.ac.ke", role: "student", joined: "2024-11-05", bookings: 12, status: "active" },
];

// ─── UTILITIES ───────────────────────────────────────────────────────────────
const formatDate = (d) => new Date(d).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
const formatKES = (n) => n === 0 ? "Free" : `KES ${n.toLocaleString()}`;
const pct = (a, b) => Math.min(100, Math.round((a / b) * 100));
const daysUntil = (d) => Math.ceil((new Date(d) - new Date()) / 86400000);

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const globalStyle = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
  
  * { box-sizing: border-box; margin: 0; padding: 0; }
  
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
  
  @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeInLeft { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes scaleIn { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: scale(1); } }
  @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:.5 } }
  @keyframes shimmer { from { background-position: -200% 0; } to { background-position: 200% 0; } }
  @keyframes scanline { 0% { top: 10%; } 100% { top: 90%; } }
  @keyframes glow { 0%,100% { box-shadow: 0 0 8px rgba(201,168,76,0.3); } 50% { box-shadow: 0 0 20px rgba(201,168,76,0.6); } }
  @keyframes bounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes countUp { from { opacity: 0; } to { opacity: 1; } }
  @keyframes ripple { from { transform: scale(0); opacity: 0.6; } to { transform: scale(2.5); opacity: 0; } }
  
  .fade-in { animation: fadeIn 0.4s ease forwards; }
  .slide-up { animation: slideUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
  .scale-in { animation: scaleIn 0.3s ease forwards; }
  
  .card-hover {
    transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease !important;
  }
  .card-hover:hover {
    transform: translateY(-4px) !important;
    box-shadow: 0 16px 40px rgba(139,26,26,0.12) !important;
  }
  
  .btn-hover {
    transition: all 0.15s ease !important;
    position: relative;
    overflow: hidden;
  }
  .btn-hover:hover { filter: brightness(1.08); transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.15); }
  .btn-hover:active { transform: translateY(0); }
  
  .nav-item { transition: all 0.2s ease !important; }
  .nav-item:hover { background: rgba(201,168,76,0.08) !important; color: ${C.gold} !important; }
  
  input:focus, select:focus, textarea:focus {
    border-color: ${C.crimson} !important;
    box-shadow: 0 0 0 3px rgba(139,26,26,0.08) !important;
    outline: none;
  }
  
  .stagger-1 { animation-delay: 0.05s; }
  .stagger-2 { animation-delay: 0.10s; }
  .stagger-3 { animation-delay: 0.15s; }
  .stagger-4 { animation-delay: 0.20s; }
  .stagger-5 { animation-delay: 0.25s; }
  
  .tab-active {
    position: relative;
  }
  .tab-active::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0; right: 0;
    height: 2px;
    background: ${C.crimson};
    border-radius: 2px;
  }
`;

function StyleInject() {
  return <style>{globalStyle}</style>;
}

// ─── ANIMATED COUNTER ────────────────────────────────────────────────────────
function AnimatedNumber({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = parseFloat(value.toString().replace(/[^0-9.]/g, ""));
    const suffix = value.toString().replace(/[0-9.]/g, "");
    let start = 0;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target) + suffix);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);
  return <span>{display}</span>;
}

// ─── TOAST NOTIFICATION ──────────────────────────────────────────────────────
function Toast({ message, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  const colors = { success: { bg: C.green, icon: "✓" }, error: { bg: "#DC2626", icon: "✕" }, info: { bg: C.blue, icon: "ℹ" } };
  const c = colors[type];
  return (
    <div className="slide-up" style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", alignItems: "center", gap: 12, background: c.bg, color: "#fff", borderRadius: 14, padding: "14px 20px", boxShadow: "0 8px 32px rgba(0,0,0,0.2)", fontFamily: FONT.body, fontSize: 14, fontWeight: 500, maxWidth: 340 }}>
      <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>{c.icon}</div>
      {message}
    </div>
  );
}

// ─── BADGE ────────────────────────────────────────────────────────────────────
function Badge({ children, color = "default", size = "sm" }) {
  const colors = {
    default: { bg: C.surfaceMuted, text: C.muted, border: C.border },
    green: { bg: C.greenLight, text: C.green, border: "transparent" },
    red: { bg: "#FEE8E8", text: "#9B1C1C", border: "transparent" },
    amber: { bg: C.amberLight, text: C.amber, border: "transparent" },
    blue: { bg: C.blueLight, text: C.blue, border: "transparent" },
    gold: { bg: "#FBF3DF", text: C.goldDark, border: "transparent" },
    crimson: { bg: "#FBE8E8", text: C.crimson, border: "transparent" },
    purple: { bg: C.purpleLight, text: C.purple, border: "transparent" },
    dark: { bg: C.dark, text: "#fff", border: "transparent" },
  };
  const c = colors[color] || colors.default;
  return (
    <span style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`, fontSize: size === "sm" ? 10 : 12, fontWeight: 700, padding: size === "sm" ? "3px 9px" : "4px 12px", borderRadius: 20, textTransform: "uppercase", letterSpacing: "0.6px", whiteSpace: "nowrap", fontFamily: FONT.body }}>
      {children}
    </span>
  );
}

// ─── BUTTON ───────────────────────────────────────────────────────────────────
function Button({ children, variant = "primary", onClick, size = "md", full = false, disabled = false, style: s = {}, icon }) {
  const sizes = { sm: { padding: "6px 14px", fontSize: 12, borderRadius: 8 }, md: { padding: "10px 22px", fontSize: 13, borderRadius: 10 }, lg: { padding: "13px 30px", fontSize: 14, borderRadius: 12 } };
  const variants = {
    primary: { background: `linear-gradient(135deg, ${C.crimson}, ${C.crimsonLight})`, color: "#fff", border: "none", boxShadow: "0 2px 8px rgba(139,26,26,0.3)" },
    secondary: { background: "transparent", color: C.crimson, border: `1.5px solid ${C.crimson}`, boxShadow: "none" },
    gold: { background: `linear-gradient(135deg, ${C.goldDark}, ${C.gold})`, color: "#fff", border: "none", boxShadow: "0 2px 8px rgba(201,168,76,0.3)" },
    ghost: { background: "transparent", color: C.textLight, border: `1px solid ${C.border}`, boxShadow: "none" },
    danger: { background: "linear-gradient(135deg, #B91C1C, #DC2626)", color: "#fff", border: "none", boxShadow: "0 2px 8px rgba(185,28,28,0.3)" },
    success: { background: `linear-gradient(135deg, ${C.green}, #22863A)`, color: "#fff", border: "none", boxShadow: "0 2px 8px rgba(27,107,58,0.3)" },
    dark: { background: C.dark, color: C.gold, border: "none", boxShadow: "none" },
  };
  return (
    <button onClick={onClick} disabled={disabled} className="btn-hover"
      style={{ ...sizes[size], ...variants[variant], fontFamily: FONT.body, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, width: full ? "100%" : "auto", letterSpacing: "0.2px", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, ...s }}>
      {icon && <span>{icon}</span>}{children}
    </button>
  );
}

// ─── CARD ─────────────────────────────────────────────────────────────────────
function Card({ children, style: s = {}, onClick, hover = false, glass = false }) {
  return (
    <div onClick={onClick} className={hover ? "card-hover" : ""}
      style={{ background: glass ? "rgba(255,255,255,0.7)" : C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: "1.25rem", transition: "all 0.2s", cursor: onClick ? "pointer" : "default", backdropFilter: glass ? "blur(8px)" : "none", ...s }}>
      {children}
    </div>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon, color = C.crimson, trend, animate = false }) {
  return (
    <Card style={{ position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -12, right: -12, fontSize: 60, opacity: 0.06, filter: "grayscale(1)" }}>{icon}</div>
      <div style={{ width: 36, height: 36, borderRadius: 10, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 4, fontFamily: FONT.body }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color, lineHeight: 1, marginBottom: 4, fontFamily: FONT.display }}>
        {animate ? <AnimatedNumber value={value} /> : value}
      </div>
      {sub && <div style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>{sub}</div>}
      {trend && <div style={{ fontSize: 11, color: trend > 0 ? C.green : "#DC2626", fontWeight: 600, marginTop: 4 }}>{trend > 0 ? "▲" : "▼"} {Math.abs(trend)}% vs last month</div>}
    </Card>
  );
}

// ─── INPUT ────────────────────────────────────────────────────────────────────
function Input({ label, type = "text", value, onChange, placeholder, required, icon }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textLight, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: FONT.body }}>{label}{required && <span style={{ color: C.crimson }}> *</span>}</label>}
      <div style={{ position: "relative" }}>
        {icon && <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>{icon}</span>}
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={{ width: "100%", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: icon ? "10px 14px 10px 40px" : "10px 14px", fontSize: 14, color: C.text, background: C.surface, transition: "all 0.2s", fontFamily: FONT.body }} />
      </div>
    </div>
  );
}

// ─── SELECT ───────────────────────────────────────────────────────────────────
function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textLight, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: FONT.body }}>{label}</label>}
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 14, color: C.text, background: C.surface, fontFamily: FONT.body, cursor: "pointer" }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function Modal({ title, children, onClose, wide = false }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,8,5,0.75)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="scale-in" style={{ background: C.surface, borderRadius: 20, padding: "1.75rem", width: "100%", maxWidth: wide ? 720 : 500, maxHeight: "92vh", overflowY: "auto", position: "relative", boxShadow: "0 32px 80px rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", paddingBottom: "1rem", borderBottom: `1px solid ${C.border}` }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: C.text, fontFamily: FONT.display }}>{title}</h2>
          <button onClick={onClose} style={{ background: C.surfaceMuted, border: "none", fontSize: 16, cursor: "pointer", color: C.muted, borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#FBE8E8"; e.currentTarget.style.color = C.crimson; }}
            onMouseLeave={e => { e.currentTarget.style.background = C.surfaceMuted; e.currentTarget.style.color = C.muted; }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── AVATAR ───────────────────────────────────────────────────────────────────
function Avatar({ name, size = 36, ring = false }) {
  const initials = name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
  const colors = [C.crimson, C.blue, C.green, C.goldDark, C.purple];
  const bg = colors[name.charCodeAt(0) % colors.length];
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${bg}, ${bg}bb)`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.33, fontWeight: 700, flexShrink: 0, fontFamily: FONT.body, boxShadow: ring ? `0 0 0 3px ${C.gold}` : "none" }}>
      {initials}
    </div>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
function ProgressBar({ value, max, color = C.crimson, animated = false }) {
  const p = pct(value, max);
  const barColor = p > 90 ? "#DC2626" : p > 70 ? C.amber : color;
  return (
    <div style={{ height: 6, background: C.surfaceMuted, borderRadius: 4, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${p}%`, background: `linear-gradient(90deg, ${barColor}, ${barColor}cc)`, borderRadius: 4, transition: "width 0.6s cubic-bezier(0.34,1.56,0.64,1)", animation: animated ? "glow 2s infinite" : "none" }} />
    </div>
  );
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display: "flex", gap: 0, borderBottom: `2px solid ${C.border}`, marginBottom: "1.5rem" }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)}
          style={{ padding: "10px 20px", background: "none", border: "none", borderBottom: active === t.id ? `2px solid ${C.crimson}` : "2px solid transparent", marginBottom: -2, fontWeight: active === t.id ? 700 : 500, color: active === t.id ? C.crimson : C.muted, cursor: "pointer", fontSize: 13, transition: "all 0.2s", fontFamily: FONT.body, letterSpacing: "0.2px" }}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ─── COUNTDOWN CHIP ──────────────────────────────────────────────────────────
function CountdownChip({ date }) {
  const days = daysUntil(date);
  if (days < 0) return <Badge color="default">Past</Badge>;
  if (days === 0) return <Badge color="red">Today!</Badge>;
  if (days <= 7) return <Badge color="amber">{days}d left</Badge>;
  return <Badge color="blue">{days} days</Badge>;
}

// ─── EVENT CARD ───────────────────────────────────────────────────────────────
function EventCard({ event, onBook, onView, index = 0 }) {
  const spotsLeft = event.capacity - event.booked;
  const isSoldOut = spotsLeft === 0;
  return (
    <div className="card-hover fade-in" style={{ animationDelay: `${index * 0.07}s`, opacity: 0 }}>
      <div onClick={() => onView && onView(event)}
        style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, overflow: "hidden", cursor: "pointer" }}>
        {/* Card Header */}
        <div style={{ background: `linear-gradient(135deg, ${event.color}22, ${event.color}08)`, padding: "1.5rem", textAlign: "center", position: "relative", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 52, lineHeight: 1, marginBottom: 8 }}>{event.image}</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
            <Badge color={event.price === 0 ? "green" : "gold"}>{formatKES(event.price)}</Badge>
            <CountdownChip date={event.date} />
          </div>
          {event.featured && (
            <div style={{ position: "absolute", top: 12, right: 12, background: C.gold, color: "#fff", fontSize: 9, fontWeight: 700, padding: "3px 8px", borderRadius: 6, letterSpacing: 1, fontFamily: FONT.body }}>★ FEATURED</div>
          )}
        </div>
        {/* Card Body */}
        <div style={{ padding: "1rem 1.1rem 1.1rem" }}>
          <div style={{ marginBottom: 6 }}>
            <Badge color="default">{event.category}</Badge>
          </div>
          <h3 style={{ margin: "6px 0 6px", fontSize: 14, fontWeight: 700, color: C.text, lineHeight: 1.35, fontFamily: FONT.body }}>{event.title}</h3>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 4, fontFamily: FONT.body }}>📅 {formatDate(event.date)} · {event.time}</div>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 12, fontFamily: FONT.body }}>📍 {event.venue}</div>
          <ProgressBar value={event.booked} max={event.capacity} color={event.color} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, marginBottom: 12 }}>
            <span style={{ fontSize: 11, color: spotsLeft < 20 ? "#DC2626" : C.muted, fontWeight: spotsLeft < 20 ? 600 : 400, fontFamily: FONT.body }}>
              {isSoldOut ? "Sold out" : `${spotsLeft} spots left`}
            </span>
            <span style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>{pct(event.booked, event.capacity)}% full</span>
          </div>
          <Button variant={isSoldOut ? "ghost" : "primary"} full disabled={isSoldOut}
            onClick={e => { e.stopPropagation(); !isSoldOut && onBook && onBook(event); }}>
            {isSoldOut ? "Sold Out" : event.price === 0 ? "Register Free" : "Book Now →"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ role, page, setPage, collapsed, setCollapsed }) {
  const menus = {
    student: [
      { id: "home", icon: "✦", label: "Discover" },
      { id: "bookings", icon: "🎫", label: "My Bookings" },
      { id: "profile", icon: "◎", label: "Profile" },
      { id: "notifications", icon: "◉", label: "Notifications", badge: 3 },
    ],
    organizer: [
      { id: "org-overview", icon: "▦", label: "Dashboard" },
      { id: "org-events", icon: "⊞", label: "My Events" },
      { id: "org-create", icon: "⊕", label: "Create Event" },
      { id: "org-attendees", icon: "◈", label: "Attendees" },
      { id: "org-validate", icon: "◎", label: "Validate Tickets" },
      { id: "org-feedback", icon: "★", label: "Feedback" },
      { id: "org-announce", icon: "◊", label: "Announcements" },
    ],
    admin: [
      { id: "admin-overview", icon: "▦", label: "Analytics" },
      { id: "admin-organizers", icon: "◈", label: "Organizers" },
      { id: "admin-users", icon: "◉", label: "Users" },
      { id: "admin-events", icon: "⊞", label: "Events" },
      { id: "admin-categories", icon: "⊹", label: "Categories" },
      { id: "admin-announcements", icon: "◊", label: "Announcements" },
    ],
  };
  const items = menus[role] || [];
  const roleColors = { student: C.crimson, organizer: C.blue, admin: C.gold };
  const rc = roleColors[role];

  return (
    <div style={{ width: collapsed ? 64 : 224, background: C.dark, minHeight: "100vh", display: "flex", flexDirection: "column", transition: "width 0.25s cubic-bezier(0.4,0,0.2,1)", flexShrink: 0, borderRight: "1px solid rgba(255,255,255,0.05)", position: "relative" }}>
      {/* Logo */}
      <div style={{ padding: collapsed ? "1.25rem 0" : "1.25rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 10, justifyContent: collapsed ? "center" : "flex-start" }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg, ${C.crimson}, ${C.goldDark})`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 14, fontWeight: 800, flexShrink: 0, fontFamily: FONT.display }}>U</div>
        {!collapsed && (
          <div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 14, letterSpacing: "-0.3px", fontFamily: FONT.display }}>USIU<span style={{ color: C.gold }}>.</span>Events</div>
            <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 9, textTransform: "uppercase", letterSpacing: "1.5px", fontFamily: FONT.body }}>{role === "student" ? "Student Portal" : role === "organizer" ? "Organizer Hub" : "Admin Console"}</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0.75rem 0.5rem" }}>
        {!collapsed && <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.2)", textTransform: "uppercase", letterSpacing: "2px", padding: "8px 12px 4px", fontFamily: FONT.body }}>Navigation</div>}
        {items.map((item, i) => {
          const isActive = page === item.id;
          return (
            <button key={item.id} onClick={() => setPage(item.id)} className="nav-item"
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: collapsed ? "10px 0" : "9px 12px", background: isActive ? `${rc}20` : "transparent", border: "none", cursor: "pointer", color: isActive ? rc : "rgba(255,255,255,0.5)", fontWeight: isActive ? 600 : 400, fontSize: 13, textAlign: "left", borderRadius: 10, marginBottom: 2, transition: "all 0.15s", justifyContent: collapsed ? "center" : "flex-start", position: "relative", fontFamily: FONT.body }}>
              {isActive && <div style={{ position: "absolute", left: 0, top: "20%", bottom: "20%", width: 3, background: rc, borderRadius: "0 3px 3px 0" }} />}
              <span style={{ fontSize: 14, flexShrink: 0, opacity: isActive ? 1 : 0.7 }}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.badge && <span style={{ marginLeft: "auto", background: C.crimson, color: "#fff", fontSize: 9, fontWeight: 700, borderRadius: 10, padding: "2px 6px", fontFamily: FONT.body }}>{item.badge}</span>}
            </button>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div style={{ padding: "0.75rem 0.5rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <button onClick={() => setCollapsed(!collapsed)}
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)", cursor: "pointer", borderRadius: 10, padding: "7px", width: "100%", fontSize: 12, transition: "all 0.15s", fontFamily: FONT.body, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "rgba(255,255,255,0.8)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; }}>
          {collapsed ? "→" : "← Collapse"}
        </button>
      </div>
    </div>
  );
}

// ─── TOP BAR ──────────────────────────────────────────────────────────────────
function TopBar({ user, page, setPage, onLogout }) {
  const pageTitles = {
    home: "Discover Events", bookings: "My Bookings", profile: "My Profile", notifications: "Notifications",
    "org-overview": "Dashboard", "org-events": "My Events", "org-create": "Create Event", "org-attendees": "Attendees", "org-validate": "Ticket Validation", "org-feedback": "Feedback", "org-announce": "Announcements",
    "admin-overview": "Platform Analytics", "admin-organizers": "Organizers", "admin-users": "Users", "admin-events": "Event Moderation", "admin-categories": "Categories & Venues", "admin-announcements": "Announcements",
  };
  return (
    <div style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(12px)", borderBottom: `1px solid ${C.border}`, padding: "0 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100, height: 60 }}>
      <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.text, fontFamily: FONT.display }}>{pageTitles[page] || "USIU Events"}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Search */}
        {page === "home" && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.surfaceMuted, borderRadius: 10, padding: "6px 12px", border: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 13, color: C.muted }}>🔍</span>
            <span style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>Quick search...</span>
          </div>
        )}
        {/* Notifications */}
        <button onClick={() => setPage("notifications")} style={{ background: C.surfaceMuted, border: `1px solid ${C.border}`, cursor: "pointer", position: "relative", borderRadius: 10, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, transition: "all 0.15s" }}
          onMouseEnter={e => e.currentTarget.style.background = "#FBE8E8"}
          onMouseLeave={e => e.currentTarget.style.background = C.surfaceMuted}>
          🔔
          <span style={{ position: "absolute", top: 6, right: 6, background: C.crimson, width: 8, height: 8, borderRadius: "50%", border: "2px solid white" }} />
        </button>
        {/* User */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 12px", background: C.surfaceMuted, borderRadius: 12, cursor: "pointer", border: `1px solid ${C.border}`, transition: "all 0.15s" }}
          onClick={() => setPage("profile")}
          onMouseEnter={e => e.currentTarget.style.background = "#FBE8E8"}
          onMouseLeave={e => e.currentTarget.style.background = C.surfaceMuted}>
          <Avatar name={user.name} size={28} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: C.text, fontFamily: FONT.body }}>{user.name.split(" ")[0]}</div>
            <div style={{ fontSize: 10, color: C.muted, fontFamily: FONT.body }}>{user.role}</div>
          </div>
        </div>
        {/* Logout */}
        <button onClick={onLogout} style={{ background: "none", border: `1px solid ${C.border}`, color: C.muted, cursor: "pointer", borderRadius: 10, padding: "6px 12px", fontSize: 12, fontFamily: FONT.body, transition: "all 0.15s" }}
          onMouseEnter={e => { e.currentTarget.style.background = "#FBE8E8"; e.currentTarget.style.color = C.crimson; e.currentTarget.style.borderColor = C.crimson; }}
          onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = C.muted; e.currentTarget.style.borderColor = C.border; }}>
          Sign out
        </button>
      </div>
    </div>
  );
}

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [view, setView] = useState("login");
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("student@usiu.ac.ke");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");

  const roles = [
    { id: "student", icon: "🎓", label: "Student", desc: "Browse & book events" },
    { id: "organizer", icon: "📋", label: "Organizer", desc: "Create & manage" },
    { id: "admin", icon: "🛡️", label: "Admin", desc: "Platform control" },
  ];

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(role); }, 900);
  };

  return (
    <div style={{ minHeight: "100vh", background: C.dark, display: "flex", fontFamily: FONT.body }}>
      {/* Left Panel */}
      <div style={{ flex: 1, background: `linear-gradient(160deg, ${C.crimsonDark} 0%, ${C.darkMid} 50%, ${C.dark} 100%)`, display: "flex", flexDirection: "column", justifyContent: "center", padding: "4rem", position: "relative", overflow: "hidden", minWidth: 360 }}>
        {/* Decorative circles */}
        <div style={{ position: "absolute", top: -80, right: -80, width: 300, height: 300, borderRadius: "50%", border: `1px solid rgba(201,168,76,0.1)` }} />
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", border: `1px solid rgba(201,168,76,0.15)` }} />
        <div style={{ position: "absolute", bottom: 60, left: -60, width: 240, height: 240, borderRadius: "50%", background: "rgba(139,26,26,0.2)", filter: "blur(40px)" }} />

        <div className="fade-in">
          <div style={{ color: C.gold, fontSize: 10, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", marginBottom: 20, opacity: 0.8 }}>United States International University — Africa</div>
          <h1 style={{ color: "#fff", fontSize: 48, fontWeight: 900, lineHeight: 1.05, margin: "0 0 20px", fontFamily: FONT.display }}>
            USIU<br /><span style={{ color: C.gold }}>Events</span><br />Platform
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 15, lineHeight: 1.7, margin: "0 0 40px", maxWidth: 360 }}>
            Discover, book, and manage university events. Connect with your campus community in one place.
          </p>
          <div style={{ display: "flex", gap: 32 }}>
            {[["120+", "Events"], ["8.4K+", "Students"], ["42", "Organizers"]].map(([n, l], i) => (
              <div key={l} className="fade-in" style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
                <div style={{ color: C.gold, fontSize: 24, fontWeight: 800, fontFamily: FONT.display }}>{n}</div>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, letterSpacing: 1, textTransform: "uppercase" }}>{l}</div>
              </div>
            ))}
          </div>
          {/* Upcoming event preview */}
          <div style={{ marginTop: 48, padding: "16px 20px", background: "rgba(255,255,255,0.05)", borderRadius: 14, border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(8px)", maxWidth: 340 }}>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>Next Featured Event</div>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ fontSize: 28 }}>🖥️</div>
              <div>
                <div style={{ color: "#fff", fontSize: 13, fontWeight: 600, marginBottom: 2 }}>USIU Tech Summit 2025</div>
                <div style={{ color: C.gold, fontSize: 11 }}>Aug 15 · Main Auditorium · Free</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ width: 460, background: C.cream, display: "flex", flexDirection: "column", justifyContent: "center", padding: "3rem 2.5rem", overflowY: "auto" }}>
        <div className="fade-in" style={{ animationDelay: "0.15s" }}>
          {/* Tab Toggle */}
          <div style={{ display: "flex", gap: 0, background: C.surfaceMuted, borderRadius: 12, padding: 4, marginBottom: 32, border: `1px solid ${C.border}` }}>
            {["login", "register"].map(v => (
              <button key={v} onClick={() => setView(v)}
                style={{ flex: 1, padding: "9px", background: view === v ? C.surface : "transparent", color: view === v ? C.text : C.muted, border: "none", borderRadius: 9, fontWeight: view === v ? 600 : 500, cursor: "pointer", fontSize: 13, transition: "all 0.2s", fontFamily: FONT.body, boxShadow: view === v ? "0 1px 4px rgba(0,0,0,0.08)" : "none" }}>
                {v === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {view === "login" && (
            <div>
              <h2 style={{ margin: "0 0 4px", color: C.text, fontSize: 26, fontWeight: 800, fontFamily: FONT.display }}>Welcome back 👋</h2>
              <p style={{ color: C.muted, margin: "0 0 28px", fontSize: 13 }}>Sign in to your USIU Events account</p>

              {/* Role Selector */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: C.textLight, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10 }}>Sign in as</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                  {roles.map(r => (
                    <button key={r.id} onClick={() => { setRole(r.id); setEmail(`${r.id}@usiu.ac.ke`); }}
                      style={{ padding: "10px 8px", border: `2px solid ${role === r.id ? C.crimson : C.border}`, borderRadius: 12, background: role === r.id ? "#FBE8E8" : C.surface, cursor: "pointer", textAlign: "center", transition: "all 0.15s", fontFamily: FONT.body }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{r.icon}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: role === r.id ? C.crimson : C.text, marginBottom: 1 }}>{r.label}</div>
                      <div style={{ fontSize: 9, color: C.muted }}>{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <Input label="Email" type="email" value={email} onChange={setEmail} placeholder="you@usiu.ac.ke" icon="✉" required />
              <Input label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" icon="🔒" required />

              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
                <button style={{ background: "none", border: "none", color: C.crimson, fontSize: 12, cursor: "pointer", fontFamily: FONT.body, fontWeight: 500 }}>Forgot password?</button>
              </div>

              <button onClick={handleLogin} disabled={loading}
                style={{ width: "100%", padding: "13px", background: loading ? C.muted : `linear-gradient(135deg, ${C.crimson}, ${C.crimsonLight})`, color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontSize: 14, fontFamily: FONT.body, transition: "all 0.2s", boxShadow: loading ? "none" : "0 4px 16px rgba(139,26,26,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {loading ? (
                  <><span style={{ display: "inline-block", animation: "spin 0.8s linear infinite", width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%" }} /> Signing in...</>
                ) : "Sign In →"}
              </button>

              <div style={{ textAlign: "center", marginTop: 16, fontSize: 11, color: C.muted, padding: "10px", background: C.surfaceMuted, borderRadius: 8, border: `1px solid ${C.border}` }}>
                💡 Demo: select a role above, then click Sign In
              </div>
            </div>
          )}

          {view === "register" && (
            <div>
              <h2 style={{ margin: "0 0 4px", color: C.text, fontSize: 26, fontWeight: 800, fontFamily: FONT.display }}>Join USIU Events</h2>
              <p style={{ color: C.muted, margin: "0 0 24px", fontSize: 13 }}>Create your account to get started</p>
              <Input label="Full Name" value={name} onChange={setName} placeholder="e.g. Amina Wanjiku" icon="👤" required />
              <Input label="Email" type="email" value={email} onChange={setEmail} placeholder="you@usiu.ac.ke" icon="✉" required />
              <Input label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" icon="🔒" required />
              <Select label="I am a" value={role} onChange={setRole} options={roles.map(r => ({ value: r.id, label: `${r.icon} ${r.label}` }))} />
              <button onClick={handleLogin} disabled={loading}
                style={{ width: "100%", padding: "13px", background: loading ? C.muted : `linear-gradient(135deg, ${C.crimson}, ${C.crimsonLight})`, color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontSize: 14, fontFamily: FONT.body, transition: "all 0.2s", boxShadow: "0 4px 16px rgba(139,26,26,0.3)" }}>
                {loading ? "Creating account..." : "Create Account →"}
              </button>
              <p style={{ textAlign: "center", fontSize: 11, color: C.muted, marginTop: 16 }}>
                By registering you agree to our <span style={{ color: C.crimson, cursor: "pointer" }}>Terms of Service</span> and <span style={{ color: C.crimson, cursor: "pointer" }}>Privacy Policy</span>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ setPage, onBook, onViewEvent }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState("grid");

  const filtered = EVENTS.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) || e.organizer.toLowerCase().includes(search.toLowerCase()) || e.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchCat = cat === "All" || e.category === cat;
    const matchFilter = filter === "all" || (filter === "free" && e.price === 0) || (filter === "paid" && e.price > 0);
    return matchSearch && matchCat && matchFilter;
  });

  return (
    <div style={{ padding: "1.5rem" }}>
      {/* Hero */}
      <div className="fade-in" style={{ background: `linear-gradient(135deg, ${C.crimsonDark} 0%, ${C.dark} 60%, #1A2540 100%)`, borderRadius: 20, padding: "2.5rem", marginBottom: "1.5rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -60, right: -60, width: 280, height: 280, borderRadius: "50%", border: "1px solid rgba(201,168,76,0.12)" }} />
        <div style={{ position: "absolute", top: -20, right: -20, width: 160, height: 160, borderRadius: "50%", border: "1px solid rgba(201,168,76,0.18)" }} />
        <div style={{ position: "absolute", bottom: -40, left: 40, width: 200, height: 200, borderRadius: "50%", background: "rgba(139,26,26,0.3)", filter: "blur(60px)" }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", letterSpacing: 3, textTransform: "uppercase", marginBottom: 10, fontFamily: FONT.body }}>USIU-Africa Campus</div>
          <h2 style={{ color: "#fff", fontSize: 30, fontWeight: 900, margin: "0 0 8px", fontFamily: FONT.display, lineHeight: 1.1 }}>What's happening<br /><span style={{ color: C.gold }}>on campus?</span></h2>
          <p style={{ color: "rgba(255,255,255,0.6)", margin: "0 0 24px", fontSize: 14, fontFamily: FONT.body }}>Discover events, book your spot, and connect with your university community.</p>

          <div style={{ display: "flex", gap: 10, maxWidth: 520 }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.95)", borderRadius: 12, padding: "10px 16px", backdropFilter: "blur(8px)" }}>
              <span style={{ color: C.muted, fontSize: 16 }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events, tags, organizers..."
                style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, color: C.text, outline: "none", fontFamily: FONT.body }} />
              {search && <button onClick={() => setSearch("")} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 16 }}>×</button>}
            </div>
            <button style={{ background: C.gold, border: "none", borderRadius: 12, padding: "10px 20px", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 13, fontFamily: FONT.body, boxShadow: "0 4px 12px rgba(201,168,76,0.3)", transition: "all 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.filter = "brightness(1.1)"}
              onMouseLeave={e => e.currentTarget.style.filter = ""}>
              Search
            </button>
          </div>

          {/* Quick stats */}
          <div style={{ display: "flex", gap: 24, marginTop: 24 }}>
            {[["6", "Events"], ["2.4K", "Booked"], ["3", "Free Today"]].map(([n, l]) => (
              <div key={l} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.gold }} />
                <span style={{ color: "rgba(255,255,255,0.9)", fontWeight: 700, fontSize: 13, fontFamily: FONT.body }}>{n}</span>
                <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, fontFamily: FONT.body }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured */}
      <section className="fade-in stagger-1" style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: C.text, fontFamily: FONT.display }}>✦ Featured Events</h3>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: C.muted, fontFamily: FONT.body }}>Handpicked highlights from campus</p>
          </div>
          <button style={{ background: "none", border: "none", color: C.crimson, fontWeight: 600, cursor: "pointer", fontSize: 13, fontFamily: FONT.body }}>View all →</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 16 }}>
          {EVENTS.filter(e => e.featured).map((e, i) => (
            <EventCard key={e.id} event={e} onBook={onBook} onView={onViewEvent} index={i} />
          ))}
        </div>
      </section>

      {/* AI Rec */}
      <div className="fade-in stagger-2" style={{ background: `linear-gradient(135deg, ${C.blueLight}, #F0F7FF)`, border: `1px solid #C5D9F0`, borderRadius: 16, padding: "1.25rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: C.blue + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🤖</div>
          <div>
            <div style={{ fontWeight: 700, color: C.blue, fontSize: 14, fontFamily: FONT.body }}>Recommended For You</div>
            <div style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>Based on your interests: Technology, Business</div>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <Badge color="blue">AI-Powered</Badge>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {EVENTS.filter(e => ["Technology", "Business"].includes(e.category)).slice(0, 2).map(e => (
            <div key={e.id} onClick={() => onViewEvent(e)} style={{ display: "flex", gap: 10, padding: "10px 12px", background: "rgba(255,255,255,0.7)", borderRadius: 12, cursor: "pointer", border: `1px solid rgba(255,255,255,0.8)`, transition: "all 0.15s" }}
              onMouseEnter={el => { el.currentTarget.style.background = "rgba(255,255,255,0.95)"; el.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={el => { el.currentTarget.style.background = "rgba(255,255,255,0.7)"; el.currentTarget.style.transform = ""; }}>
              <div style={{ fontSize: 26 }}>{e.image}</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.text, fontFamily: FONT.body }}>{e.title.slice(0, 28)}...</div>
                <div style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>{formatDate(e.date)} · {formatKES(e.price)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="fade-in stagger-3" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: "1.25rem", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6, padding: "4px", background: C.surfaceMuted, borderRadius: 10, border: `1px solid ${C.border}` }}>
          {["all", "free", "paid"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: "5px 12px", borderRadius: 7, border: "none", background: filter === f ? C.surface : "transparent", color: filter === f ? C.text : C.muted, fontSize: 12, fontWeight: filter === f ? 600 : 400, cursor: "pointer", boxShadow: filter === f ? "0 1px 3px rgba(0,0,0,0.08)" : "none", transition: "all 0.15s", fontFamily: FONT.body }}>
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCat(c)}
              style={{ padding: "5px 12px", borderRadius: 20, border: `1.5px solid ${cat === c ? C.goldDark : C.border}`, background: cat === c ? "#FBF3DF" : C.surface, color: cat === c ? C.goldDark : C.muted, fontSize: 12, fontWeight: cat === c ? 600 : 400, cursor: "pointer", transition: "all 0.15s", fontFamily: FONT.body }}>
              {CAT_ICONS[c]} {c}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {["grid", "list"].map(v => (
            <button key={v} onClick={() => setView(v)}
              style={{ padding: "6px 10px", borderRadius: 8, border: `1px solid ${view === v ? C.crimson : C.border}`, background: view === v ? "#FBE8E8" : C.surface, color: view === v ? C.crimson : C.muted, fontSize: 14, cursor: "pointer", transition: "all 0.15s" }}>
              {v === "grid" ? "⊞" : "☰"}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      <section className="fade-in stagger-4">
        <h3 style={{ margin: "0 0 1rem", fontSize: 16, fontWeight: 700, color: C.text, fontFamily: FONT.body }}>All Events <span style={{ color: C.muted, fontWeight: 400 }}>({filtered.length})</span></h3>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: C.muted, background: C.surfaceMuted, borderRadius: 16, border: `1px dashed ${C.border}` }}>
            <div style={{ fontSize: 52, marginBottom: 12 }}>🔍</div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6, fontFamily: FONT.body, color: C.text }}>No events found</div>
            <div style={{ fontSize: 13, fontFamily: FONT.body }}>Try adjusting your search or filters</div>
            <button onClick={() => { setSearch(""); setCat("All"); setFilter("all"); }}
              style={{ marginTop: 16, padding: "8px 20px", background: C.crimson, color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontSize: 13, fontFamily: FONT.body }}>Clear filters</button>
          </div>
        ) : view === "grid" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 16 }}>
            {filtered.map((e, i) => <EventCard key={e.id} event={e} onBook={onBook} onView={onViewEvent} index={i} />)}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {filtered.map((e, i) => (
              <div key={e.id} className="fade-in card-hover" style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}>
                <div onClick={() => onViewEvent(e)} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 16px", display: "flex", gap: 14, alignItems: "center", cursor: "pointer" }}>
                  <div style={{ width: 50, height: 50, background: `${e.color}15`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{e.image}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: C.text, fontSize: 14, fontFamily: FONT.body, marginBottom: 3 }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>📅 {formatDate(e.date)} · 📍 {e.venue}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                    <Badge color={e.price === 0 ? "green" : "gold"}>{formatKES(e.price)}</Badge>
                    <Button variant="primary" size="sm" onClick={ev => { ev.stopPropagation(); onBook(e); }}>Book</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ─── EVENT DETAIL PAGE ────────────────────────────────────────────────────────
function EventDetailPage({ event, onBack, onBook }) {
  const spotsLeft = event.capacity - event.booked;
  const [saved, setSaved] = useState(false);
  return (
    <div style={{ padding: "1.5rem", maxWidth: 800, margin: "0 auto" }}>
      <button onClick={onBack} className="btn-hover" style={{ background: "none", border: `1px solid ${C.border}`, color: C.textLight, fontWeight: 600, cursor: "pointer", fontSize: 13, marginBottom: 20, display: "flex", alignItems: "center", gap: 6, borderRadius: 10, padding: "7px 14px", fontFamily: FONT.body }}>
        ← Back to Events
      </button>

      {/* Hero Banner */}
      <div className="fade-in" style={{ background: `linear-gradient(135deg, ${event.color}25, ${event.color}08)`, borderRadius: 20, padding: "3rem", textAlign: "center", marginBottom: "1.5rem", border: `1px solid ${event.color}25`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 200, height: 200, borderRadius: "50%", background: `${event.color}10` }} />
        <div style={{ fontSize: 80, marginBottom: 16 }}>{event.image}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <Badge color={event.price === 0 ? "green" : "gold"} size="lg">{formatKES(event.price)}</Badge>
          <Badge size="lg">{event.category}</Badge>
          {event.featured && <Badge color="gold" size="lg">★ Featured</Badge>}
          <CountdownChip date={event.date} />
        </div>
        <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 900, color: C.text, fontFamily: FONT.display, lineHeight: 1.15 }}>{event.title}</h1>
        <p style={{ margin: 0, color: C.muted, fontSize: 14, fontFamily: FONT.body }}>Organized by <strong style={{ color: C.text }}>{event.organizer}</strong></p>
        <button onClick={() => setSaved(!saved)}
          style={{ marginTop: 16, background: "none", border: `1.5px solid ${saved ? C.gold : C.border}`, color: saved ? C.goldDark : C.muted, cursor: "pointer", borderRadius: 10, padding: "7px 18px", fontSize: 13, fontFamily: FONT.body, fontWeight: 600, transition: "all 0.2s" }}>
          {saved ? "★ Saved" : "☆ Save Event"}
        </button>
      </div>

      {/* Info Grid */}
      <div className="fade-in stagger-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginBottom: "1.5rem" }}>
        {[["📅 Date", formatDate(event.date)], ["🕐 Time", event.time], ["📍 Venue", event.venue], ["👥 Capacity", `${event.capacity.toLocaleString()} seats`]].map(([l, v]) => (
          <Card key={l} style={{ padding: "1rem" }}>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 4, fontFamily: FONT.body }}>{l}</div>
            <div style={{ fontWeight: 700, color: C.text, fontSize: 14, fontFamily: FONT.body }}>{v}</div>
          </Card>
        ))}
      </div>

      {/* Description */}
      <Card style={{ marginBottom: "1.5rem" }} className="fade-in stagger-2">
        <h3 style={{ margin: "0 0 10px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>About This Event</h3>
        <p style={{ color: C.textLight, lineHeight: 1.8, margin: 0, fontSize: 14, fontFamily: FONT.body }}>{event.description}</p>
        <div style={{ display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap" }}>
          {event.tags.map(t => <Badge key={t} color="blue">{t}</Badge>)}
        </div>
      </Card>

      {/* Venue Map Placeholder */}
      <Card style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ margin: "0 0 12px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Venue</h3>
        <div style={{ background: `linear-gradient(135deg, ${C.surfaceMuted}, ${C.blueLight})`, borderRadius: 14, height: 160, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 14, border: `1px dashed ${C.border}` }}>
          <span style={{ fontSize: 32, marginBottom: 8 }}>🗺️</span>
          <span style={{ fontWeight: 600, color: C.text, fontFamily: FONT.body }}>{event.venue}</span>
          <span style={{ fontSize: 12, fontFamily: FONT.body }}>USIU-Africa Campus, Nairobi</span>
        </div>
      </Card>

      {/* Ticket Availability */}
      <Card style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <h3 style={{ margin: 0, color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Ticket Availability</h3>
          <span style={{ fontSize: 15, fontWeight: 700, color: spotsLeft < 20 ? "#DC2626" : C.green, fontFamily: FONT.body }}>{spotsLeft} spots left</span>
        </div>
        <ProgressBar value={event.booked} max={event.capacity} animated color={event.color} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>{event.booked.toLocaleString()} registered</span>
          <span style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>{pct(event.booked, event.capacity)}% full</span>
        </div>
      </Card>

      <Button variant="primary" full size="lg" onClick={() => onBook(event)}>
        🎫 {event.price === 0 ? "Register — It's Free!" : `Book Ticket — ${formatKES(event.price)}`}
      </Button>
    </div>
  );
}

// ─── BOOKING MODAL ────────────────────────────────────────────────────────────
function BookingModal({ event, onClose, onConfirm, onToast }) {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState(1);
  const [ticketType, setTicketType] = useState("general");
  const [payMethod, setPayMethod] = useState("mpesa");

  const types = [
    { id: "general", label: "General Admission", price: event.price, desc: "Standard entry to the event", icon: "🎟️" },
    { id: "vip", label: "VIP Access", price: Math.round(event.price * 2.5), desc: "Priority access + refreshments + gift bag", icon: "⭐" },
  ];
  const selected = types.find(t => t.id === ticketType);
  const total = selected.price * qty;

  const steps = ["Tickets", "Payment", "Confirmed"];

  return (
    <Modal title="" onClose={onClose} wide>
      {/* Step Indicator */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: 24, padding: "0 4px" }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: step > i + 1 ? C.green : step === i + 1 ? C.crimson : C.surfaceMuted, color: step >= i + 1 ? "#fff" : C.muted, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, transition: "all 0.3s", fontFamily: FONT.body }}>
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 10, color: step === i + 1 ? C.crimson : C.muted, fontWeight: step === i + 1 ? 700 : 400, fontFamily: FONT.body, whiteSpace: "nowrap" }}>{s}</span>
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, background: step > i + 1 ? C.green : C.border, margin: "0 8px", marginBottom: 18, transition: "all 0.3s" }} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="fade-in">
          <div style={{ background: C.surfaceMuted, borderRadius: 14, padding: "12px 16px", marginBottom: 20, border: `1px solid ${C.border}` }}>
            <div style={{ fontWeight: 700, color: C.text, marginBottom: 2, fontFamily: FONT.body }}>{event.title}</div>
            <div style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>📅 {formatDate(event.date)} · 📍 {event.venue}</div>
          </div>

          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            {types.map(t => (
              <div key={t.id} onClick={() => setTicketType(t.id)}
                style={{ padding: "14px 16px", border: `2px solid ${ticketType === t.id ? C.crimson : C.border}`, borderRadius: 14, cursor: "pointer", background: ticketType === t.id ? "#FBE8E8" : C.surface, transition: "all 0.2s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 22 }}>{t.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: ticketType === t.id ? C.crimson : C.text, fontFamily: FONT.body, fontSize: 14 }}>{t.label}</div>
                      <div style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>{t.desc}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, color: C.gold, fontSize: 15, fontFamily: FONT.display }}>{formatKES(t.price)}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quantity */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: C.text, fontFamily: FONT.body }}>Quantity</span>
            <div style={{ display: "flex", alignItems: "center", gap: 12, background: C.surfaceMuted, borderRadius: 12, padding: "4px 4px" }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 32, height: 32, borderRadius: 8, border: "none", background: qty === 1 ? C.border : C.surface, cursor: qty === 1 ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 16, transition: "all 0.15s", color: C.text }}>−</button>
              <span style={{ fontSize: 17, fontWeight: 700, minWidth: 20, textAlign: "center", fontFamily: FONT.display, color: C.text }}>{qty}</span>
              <button onClick={() => setQty(Math.min(5, qty + 1))} style={{ width: 32, height: 32, borderRadius: 8, border: "none", background: C.surface, cursor: "pointer", fontWeight: 700, fontSize: 16, transition: "all 0.15s", color: C.text }}>+</button>
            </div>
            <span style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>Max 5 per person</span>
          </div>

          {/* Summary */}
          <div style={{ background: C.surfaceMuted, borderRadius: 14, padding: "14px 16px", marginBottom: 20, border: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ color: C.muted, fontSize: 13, fontFamily: FONT.body }}>{selected.label} × {qty}</span>
              <span style={{ fontWeight: 600, fontFamily: FONT.body }}>{formatKES(selected.price * qty)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ color: C.muted, fontSize: 13, fontFamily: FONT.body }}>Service fee</span>
              <span style={{ fontWeight: 600, fontFamily: FONT.body, color: C.green }}>Free</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid ${C.border}`, paddingTop: 10, fontWeight: 800 }}>
              <span style={{ fontFamily: FONT.body }}>Total</span>
              <span style={{ color: C.crimson, fontFamily: FONT.display, fontSize: 17 }}>{formatKES(total)}</span>
            </div>
          </div>
          <Button variant="primary" full size="lg" onClick={() => setStep(2)}>Continue to Payment →</Button>
        </div>
      )}

      {step === 2 && (
        <div className="fade-in">
          <div style={{ background: C.surfaceMuted, borderRadius: 12, padding: "10px 14px", marginBottom: 20, display: "flex", justifyContent: "space-between", border: `1px solid ${C.border}` }}>
            <span style={{ fontFamily: FONT.body, color: C.muted, fontSize: 13 }}>Order total</span>
            <span style={{ fontFamily: FONT.display, fontWeight: 800, color: C.crimson, fontSize: 16 }}>{formatKES(total)}</span>
          </div>

          {total === 0 ? (
            <div style={{ textAlign: "center", padding: "1.5rem" }}>
              <div style={{ fontSize: 52, marginBottom: 12 }}>🎟️</div>
              <p style={{ color: C.muted, fontSize: 14, fontFamily: FONT.body, lineHeight: 1.6 }}>This is a free event — no payment required!<br />Your spot will be reserved instantly.</p>
            </div>
          ) : (
            <>
              {/* Payment methods */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.textLight, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.6px", fontFamily: FONT.body }}>Payment Method</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[{ id: "mpesa", label: "M-Pesa", icon: "📱" }, { id: "card", label: "Card", icon: "💳" }].map(m => (
                    <div key={m.id} onClick={() => setPayMethod(m.id)}
                      style={{ padding: "10px 14px", border: `2px solid ${payMethod === m.id ? C.crimson : C.border}`, borderRadius: 12, cursor: "pointer", background: payMethod === m.id ? "#FBE8E8" : C.surface, display: "flex", alignItems: "center", gap: 8, transition: "all 0.15s" }}>
                      <span style={{ fontSize: 20 }}>{m.icon}</span>
                      <span style={{ fontWeight: 600, color: payMethod === m.id ? C.crimson : C.text, fontFamily: FONT.body, fontSize: 13 }}>{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              {payMethod === "mpesa" ? (
                <div>
                  <Input label="M-Pesa Number" value="+254 712 345 678" onChange={() => {}} icon="📱" />
                  <div style={{ background: "#E8F5EE", borderRadius: 10, padding: "10px 14px", fontSize: 12, color: C.green, display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
                    🔒 You'll receive an M-Pesa prompt on your phone to confirm
                  </div>
                </div>
              ) : (
                <div>
                  <Input label="Cardholder Name" value="Amina Wanjiku" onChange={() => {}} icon="👤" />
                  <Input label="Card Number" value="4242 4242 4242 4242" onChange={() => {}} icon="💳" />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <Input label="Expiry" value="12/27" onChange={() => {}} />
                    <Input label="CVV" value="123" onChange={() => {}} />
                  </div>
                </div>
              )}
              <div style={{ background: C.greenLight, borderRadius: 10, padding: "10px 14px", fontSize: 12, color: C.green, marginBottom: 16, display: "flex", gap: 8 }}>
                🔒 Secured by SSL encryption. Your payment info is safe.
              </div>
            </>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 10 }}>
            <Button variant="ghost" onClick={() => setStep(1)}>← Back</Button>
            <Button variant="primary" size="lg" onClick={() => { setStep(3); onConfirm && onConfirm(); }}>
              {total === 0 ? "Confirm Free Booking ✓" : "Pay & Confirm ✓"}
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="scale-in" style={{ textAlign: "center", padding: "1rem 0" }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: C.greenLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, margin: "0 auto 16px", border: `3px solid ${C.green}`, animation: "bounce 1s ease 0.3s" }}>✅</div>
          <h3 style={{ color: C.green, marginBottom: 6, fontFamily: FONT.display, fontSize: 22 }}>Booking Confirmed!</h3>
          <p style={{ color: C.muted, fontSize: 13, marginBottom: 24, fontFamily: FONT.body, lineHeight: 1.6 }}>Your ticket has been sent to your email. See you at the event!</p>

          {/* QR Code */}
          <div style={{ display: "inline-block", padding: "20px", border: `2px solid ${C.border}`, borderRadius: 18, marginBottom: 20, background: C.surface }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(8,18px)", gap: 2, margin: "0 auto" }}>
              {Array.from({ length: 64 }, (_, i) => (
                <div key={i} style={{ width: 18, height: 18, background: [0,1,2,3,4,5,6,8,14,16,22,24,30,32,38,40,46,48,54,56,57,58,59,60,61,62,63,7,15,23,31,39,47,55].includes(i) || (Math.random() > 0.45 && ![9,10,11,12,13,17,18,19,20,21].includes(i)) ? C.dark : C.surface, borderRadius: 2 }} />
              ))}
            </div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 10, fontFamily: FONT.mono }}>BK-{Date.now().toString().slice(-6)}</div>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <Button variant="primary" full onClick={onClose}>View My Tickets →</Button>
            <Button variant="ghost" full onClick={onClose}>Download PDF Ticket</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ─── BOOKINGS PAGE ────────────────────────────────────────────────────────────
function BookingsPage() {
  const [tab, setTab] = useState("upcoming");
  const tabs = [{ id: "upcoming", label: "Upcoming" }, { id: "pending", label: "Pending" }, { id: "past", label: "Past" }];
  const filtered = BOOKINGS.filter(b => tab === "pending" ? b.status === "pending" : b.status === "confirmed");

  return (
    <div style={{ padding: "1.5rem" }}>
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem", color: C.muted, background: C.surfaceMuted, borderRadius: 16, border: `1px dashed ${C.border}` }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🎫</div>
          <div style={{ fontWeight: 700, fontSize: 16, color: C.text, fontFamily: FONT.body, marginBottom: 6 }}>No bookings here</div>
          <div style={{ fontSize: 13, fontFamily: FONT.body }}>Your {tab} bookings will appear here</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {filtered.map((b, i) => (
            <div key={b.id} className="fade-in card-hover" style={{ animationDelay: `${i * 0.07}s`, opacity: 0 }}>
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", display: "flex", gap: 16, alignItems: "center" }}>
                <div style={{ width: 54, height: 54, background: `${b.event.color || C.blueLight}22`, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>{b.event.image}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: C.text, marginBottom: 4, fontFamily: FONT.body }}>{b.event.title}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginBottom: 8, fontFamily: FONT.body }}>📅 {formatDate(b.date)} · 📍 {b.event.venue}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Badge color={b.status === "confirmed" ? "green" : "amber"}>{b.status}</Badge>
                    <Badge color="default">{b.ticket}</Badge>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 10, fontFamily: FONT.mono }}>{b.id}</div>
                  <Button variant="ghost" size="sm">View Ticket</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── PROFILE PAGE ─────────────────────────────────────────────────────────────
function ProfilePage() {
  const [name, setName] = useState("Amina Wanjiku");
  const [email, setEmail] = useState("amina.wanjiku@usiu.ac.ke");
  const [phone, setPhone] = useState("+254 712 345 678");
  const [bio, setBio] = useState("Computer Science student. Passionate about AI and entrepreneurship.");
  const interests = ["Technology", "Business", "Culture", "Sports", "Arts", "Wellness", "Academic"];
  const [selected, setSelected] = useState(["Technology", "Business"]);
  const [saved, setSaved] = useState(false);

  return (
    <div style={{ padding: "1.5rem", maxWidth: 660, margin: "0 auto" }}>
      {/* Profile Header */}
      <Card style={{ textAlign: "center", marginBottom: "1.5rem", padding: "2.5rem 2rem", background: `linear-gradient(135deg, #FBE8E8, ${C.surface})`, border: `1px solid #F5D5D5` }}>
        <Avatar name={name} size={80} ring />
        <h2 style={{ margin: "16px 0 4px", color: C.text, fontFamily: FONT.display, fontSize: 22 }}>{name}</h2>
        <p style={{ color: C.muted, margin: "0 0 20px", fontSize: 13, fontFamily: FONT.body }}>Computer Science · Year 3 · USIU-Africa</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 32 }}>
          {[["7", "Attended"], ["3", "Upcoming"], ["2", "Interests Selected"]].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.crimson, fontFamily: FONT.display }}>{n}</div>
              <div style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>{l}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Info */}
      <Card style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ margin: "0 0 18px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Personal Information</h3>
        <Input label="Full Name" value={name} onChange={setName} icon="👤" required />
        <Input label="Email" type="email" value={email} onChange={setEmail} icon="✉" required />
        <Input label="Phone" value={phone} onChange={setPhone} icon="📱" />
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textLight, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: FONT.body }}>Bio</label>
          <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
            style={{ width: "100%", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 14, color: C.text, resize: "vertical", fontFamily: FONT.body, transition: "all 0.2s" }} />
        </div>
      </Card>

      {/* Interests */}
      <Card style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ margin: "0 0 8px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>My Interests</h3>
        <p style={{ color: C.muted, fontSize: 13, marginBottom: 16, fontFamily: FONT.body }}>Select topics to get personalized event recommendations</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {interests.map(i => (
            <button key={i} onClick={() => setSelected(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i])}
              style={{ padding: "8px 16px", borderRadius: 20, border: `1.5px solid ${selected.includes(i) ? C.crimson : C.border}`, background: selected.includes(i) ? "#FBE8E8" : C.surface, color: selected.includes(i) ? C.crimson : C.muted, fontWeight: selected.includes(i) ? 700 : 500, cursor: "pointer", fontSize: 13, transition: "all 0.15s", fontFamily: FONT.body }}>
              {selected.includes(i) ? `✓ ` : `${CAT_ICONS[i] || ""} `}{i}
            </button>
          ))}
        </div>
      </Card>

      <Button variant="primary" full size="lg" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 3000); }}>
        {saved ? "✓ Profile Saved!" : "Save Changes"}
      </Button>
    </div>
  );
}

// ─── NOTIFICATIONS PAGE ───────────────────────────────────────────────────────
function NotificationsPage() {
  const [notifs, setNotifs] = useState([
    { id: 1, type: "booking", icon: "🎫", title: "Booking Confirmed", msg: "Your ticket for USIU Annual Tech Summit 2025 is confirmed.", time: "2 hours ago", read: false },
    { id: 2, type: "event", icon: "📅", title: "Event Reminder", msg: "Cultural Night: Africa Uncut starts tomorrow at 6:00 PM.", time: "1 day ago", read: false },
    { id: 3, type: "announce", icon: "📢", title: "New Announcement", msg: "Registration for Business Plan Competition is now open!", time: "2 days ago", read: true },
    { id: 4, type: "event", icon: "✅", title: "Event Approved", msg: "Inter-University Sports Day has been approved and is now live.", time: "3 days ago", read: true },
    { id: 5, type: "promo", icon: "🎉", title: "Early Bird Offer", msg: "Get 20% off VIP tickets for Photography Masterclass — today only!", time: "4 days ago", read: true },
  ]);
  const markAllRead = () => setNotifs(n => n.map(x => ({ ...x, read: true })));
  const markRead = (id) => setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x));
  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div style={{ padding: "1.5rem", maxWidth: 660, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontFamily: FONT.body, color: C.text, fontWeight: 600 }}>{unreadCount} unread</span>
          {unreadCount > 0 && <Badge color="crimson">{unreadCount}</Badge>}
        </div>
        <button onClick={markAllRead} style={{ background: "none", border: "none", color: C.crimson, fontWeight: 600, cursor: "pointer", fontSize: 13, fontFamily: FONT.body }}>Mark all read</button>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {notifs.map((n, i) => (
          <div key={n.id} className="fade-in card-hover" onClick={() => markRead(n.id)} style={{ animationDelay: `${i * 0.06}s`, opacity: 0 }}>
            <div style={{ background: n.read ? C.surface : "#FFFCF4", border: `1px solid ${n.read ? C.border : C.gold + "50"}`, borderRadius: 14, padding: "14px 16px", display: "flex", gap: 14, cursor: "pointer", transition: "all 0.15s" }}>
              <div style={{ width: 44, height: 44, background: n.read ? C.surfaceMuted : C.amberLight, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{n.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: n.read ? 500 : 700, color: C.text, marginBottom: 3, fontFamily: FONT.body }}>{n.title}</div>
                <div style={{ fontSize: 13, color: C.muted, marginBottom: 4, lineHeight: 1.5, fontFamily: FONT.body }}>{n.msg}</div>
                <div style={{ fontSize: 11, color: C.border === C.border ? C.muted : "", fontFamily: FONT.body }}>{n.time}</div>
              </div>
              {!n.read && <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.gold, marginTop: 4, flexShrink: 0, animation: "glow 2s infinite" }} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ORGANIZER OVERVIEW ───────────────────────────────────────────────────────
function OrgOverview() {
  const stats = [
    { label: "Tickets Sold", value: "1,284", sub: "This semester", icon: "🎫", color: C.crimson, trend: 12 },
    { label: "Avg Attendance", value: "87%", sub: "5 active events", icon: "📊", color: C.blue, trend: 5 },
    { label: "Revenue", value: "KES 192K", sub: "After fees", icon: "💰", color: C.green, trend: 18 },
    { label: "Total Events", value: "5", sub: "3 upcoming", icon: "📅", color: C.amber, trend: null },
  ];
  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14, marginBottom: "1.5rem" }}>
        {stats.map((s, i) => (
          <div key={s.label} className="fade-in" style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}>
            <StatCard {...s} animate />
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: "1.5rem" }}>
        <Card>
          <h3 style={{ margin: "0 0 16px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Event Performance</h3>
          <div style={{ display: "grid", gap: 14 }}>
            {EVENTS.slice(0, 3).map(e => (
              <div key={e.id} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: `${e.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{e.image}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.text, fontFamily: FONT.body, marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.title}</div>
                  <ProgressBar value={e.booked} max={e.capacity} color={e.color} />
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 3, fontFamily: FONT.body }}>{e.booked}/{e.capacity} · {pct(e.booked, e.capacity)}%</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h3 style={{ margin: "0 0 16px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Categories</h3>
          {[["Technology", 42, C.blue], ["Culture", 31, C.crimson], ["Sports", 18, C.green], ["Other", 9, C.amber]].map(([l, p, c]) => (
            <div key={l} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: C.text, fontWeight: 600, fontFamily: FONT.body }}>{l}</span>
                <span style={{ color: C.muted, fontFamily: FONT.body }}>{p}%</span>
              </div>
              <ProgressBar value={p} max={100} color={c} />
            </div>
          ))}
        </Card>
      </div>
      <Card>
        <h3 style={{ margin: "0 0 14px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Quick Actions</h3>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[["📅", "Create Event"], ["📢", "Announcement"], ["✅", "Validate"], ["📊", "Analytics"]].map(([icon, label]) => (
            <button key={label} style={{ display: "flex", align: "center", gap: 6, padding: "9px 16px", background: C.surfaceMuted, border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer", fontFamily: FONT.body, fontSize: 13, color: C.text, fontWeight: 500, transition: "all 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#FBE8E8"; e.currentTarget.style.borderColor = C.crimson; e.currentTarget.style.color = C.crimson; }}
              onMouseLeave={e => { e.currentTarget.style.background = C.surfaceMuted; e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.text; }}>
              {icon} {label}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── ORG EVENTS ───────────────────────────────────────────────────────────────
function OrgEvents({ setPage }) {
  const [search, setSearch] = useState("");
  const filtered = EVENTS.filter(e => e.title.toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", gap: 12, marginBottom: "1.25rem", alignItems: "center" }}>
        <div style={{ flex: 1, display: "flex", gap: 8, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "8px 14px", alignItems: "center" }}>
          <span style={{ color: C.muted }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your events..." style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, fontFamily: FONT.body, outline: "none", color: C.text }} />
        </div>
        <Button variant="primary" onClick={() => setPage("org-create")} icon="✦">Create Event</Button>
      </div>
      <div style={{ overflowX: "auto", borderRadius: 16, border: `1px solid ${C.border}` }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: FONT.body }}>
          <thead>
            <tr style={{ background: C.surfaceMuted }}>
              {["Event", "Date", "Venue", "Capacity", "Price", "Status", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 14px", textAlign: "left", color: C.muted, fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((e, i) => (
              <tr key={e.id} style={{ borderBottom: `1px solid ${C.border}` }}
                onMouseEnter={el => el.currentTarget.style.background = C.surfaceMuted}
                onMouseLeave={el => el.currentTarget.style.background = ""}>
                <td style={{ padding: "12px 14px" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 20 }}>{e.image}</span>
                    <span style={{ fontWeight: 600, color: C.text, maxWidth: 180, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.title}</span>
                  </div>
                </td>
                <td style={{ padding: "12px 14px", color: C.muted }}>{formatDate(e.date)}</td>
                <td style={{ padding: "12px 14px", color: C.muted, maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.venue}</td>
                <td style={{ padding: "12px 14px" }}>
                  <div style={{ fontSize: 11, marginBottom: 3, color: C.text }}>{e.booked}/{e.capacity}</div>
                  <ProgressBar value={e.booked} max={e.capacity} color={e.color} />
                </td>
                <td style={{ padding: "12px 14px" }}><Badge color={e.price === 0 ? "green" : "gold"}>{formatKES(e.price)}</Badge></td>
                <td style={{ padding: "12px 14px" }}><Badge color="green">Active</Badge></td>
                <td style={{ padding: "12px 14px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Button variant="ghost" size="sm">Edit</Button>
                    <Button variant="danger" size="sm">Delete</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── CREATE EVENT ─────────────────────────────────────────────────────────────
function CreateEventForm() {
  const [form, setForm] = useState({ title: "", category: "Technology", venue: "", date: "", time: "", capacity: "", price: "0", description: "" });
  const [saved, setSaved] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const completedFields = Object.values(form).filter(v => v !== "").length;
  const totalFields = Object.keys(form).length;

  return (
    <div style={{ padding: "1.5rem", maxWidth: 720, margin: "0 auto" }}>
      {/* Progress */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.text, fontFamily: FONT.body }}>Form completion</span>
          <span style={{ fontSize: 13, color: C.muted, fontFamily: FONT.body }}>{completedFields}/{totalFields} fields</span>
        </div>
        <ProgressBar value={completedFields} max={totalFields} color={C.green} />
      </div>

      <Card style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ margin: "0 0 20px", color: C.text, fontFamily: FONT.display, fontSize: 18 }}>Event Details</h3>
        <Input label="Event Title" value={form.title} onChange={v => set("title", v)} placeholder="e.g. Annual Tech Summit 2025" icon="✦" required />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Select label="Category" value={form.category} onChange={v => set("category", v)} options={CATEGORIES.filter(c => c !== "All").map(c => ({ value: c, label: `${CAT_ICONS[c] || ""} ${c}` }))} />
          <Input label="Venue" value={form.venue} onChange={v => set("venue", v)} placeholder="e.g. Main Auditorium" icon="📍" required />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Date" type="date" value={form.date} onChange={v => set("date", v)} required />
          <Input label="Time" type="time" value={form.time} onChange={v => set("time", v)} required />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Capacity" type="number" value={form.capacity} onChange={v => set("capacity", v)} placeholder="e.g. 500" icon="👥" required />
          <Input label="Ticket Price (KES)" type="number" value={form.price} onChange={v => set("price", v)} placeholder="0 for free" icon="💰" />
        </div>
        <div style={{ marginBottom: 4 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textLight, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: FONT.body }}>Description <span style={{ color: C.crimson }}>*</span></label>
          <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={5} placeholder="Describe your event, what attendees can expect, speakers, schedule..."
            style={{ width: "100%", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 14, color: C.text, resize: "vertical", fontFamily: FONT.body, transition: "all 0.2s" }} />
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4, fontFamily: FONT.body }}>{form.description.length}/500 characters</div>
        </div>
      </Card>

      <Card style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ margin: "0 0 14px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Event Banner</h3>
        <div onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={() => setDragOver(false)}
          style={{ border: `2px dashed ${dragOver ? C.crimson : C.border}`, borderRadius: 14, padding: "2.5rem", textAlign: "center", color: C.muted, background: dragOver ? "#FBE8E8" : C.surfaceMuted, cursor: "pointer", transition: "all 0.2s" }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>📸</div>
          <div style={{ fontWeight: 700, marginBottom: 4, color: dragOver ? C.crimson : C.textLight, fontFamily: FONT.body }}>
            {dragOver ? "Drop to upload!" : "Upload Banner Image"}
          </div>
          <div style={{ fontSize: 12, fontFamily: FONT.body }}>Drag & drop or click to browse · Recommended: 1200×400px · Max 5MB</div>
        </div>
      </Card>

      <div style={{ display: "flex", gap: 12 }}>
        <Button variant="ghost" full>Save as Draft</Button>
        <Button variant="primary" full size="lg" onClick={() => setSaved(true)}>
          {saved ? "✓ Submitted for Review!" : "Submit Event →"}
        </Button>
      </div>
    </div>
  );
}

// ─── ATTENDEES PAGE ───────────────────────────────────────────────────────────
function AttendeesPage() {
  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", gap: 12, marginBottom: "1.25rem" }}>
        <Select label="" value="all" onChange={() => {}} options={[{ value: "all", label: "All Events" }, ...EVENTS.map(e => ({ value: e.id, label: e.title }))]} />
        <Button variant="ghost">⬇ Export CSV</Button>
      </div>
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: FONT.body }}>
          <thead>
            <tr style={{ background: C.surfaceMuted }}>
              {["Attendee", "Email", "Event", "Ticket", "Status"].map(h => (
                <th key={h} style={{ padding: "11px 14px", textAlign: "left", color: C.muted, fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BOOKINGS.map((b, i) => (
              <tr key={b.id} style={{ borderBottom: `1px solid ${C.border}` }}
                onMouseEnter={el => el.currentTarget.style.background = C.surfaceMuted}
                onMouseLeave={el => el.currentTarget.style.background = ""}>
                <td style={{ padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Avatar name="Amina Wanjiku" size={28} />
                    <span style={{ fontWeight: 600, color: C.text }}>Amina Wanjiku</span>
                  </div>
                </td>
                <td style={{ padding: "12px 14px", color: C.muted }}>amina@usiu.ac.ke</td>
                <td style={{ padding: "12px 14px", color: C.text, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.event.title}</td>
                <td style={{ padding: "12px 14px" }}><Badge>{b.ticket}</Badge></td>
                <td style={{ padding: "12px 14px" }}><Badge color={b.status === "confirmed" ? "green" : "amber"}>{b.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── TICKET VALIDATION ────────────────────────────────────────────────────────
function TicketValidation() {
  const [scanned, setScanned] = useState(null);
  const [input, setInput] = useState("");
  const [scanning, setScanning] = useState(false);

  const validate = () => {
    setScanning(true);
    setTimeout(() => {
      const booking = BOOKINGS.find(b => b.ticket.toLowerCase() === input.toLowerCase() || b.id.toLowerCase() === input.toLowerCase());
      setScanned(booking ? { ...booking, valid: true } : { valid: false });
      setInput("");
      setScanning(false);
    }, 600);
  };

  return (
    <div style={{ padding: "1.5rem", maxWidth: 560, margin: "0 auto" }}>
      <Card style={{ marginBottom: "1.5rem", padding: "2rem" }}>
        <h3 style={{ color: C.text, margin: "0 0 6px", fontFamily: FONT.display, fontSize: 19 }}>QR Ticket Scanner</h3>
        <p style={{ color: C.muted, fontSize: 13, marginBottom: 20, fontFamily: FONT.body }}>Scan QR codes or enter a ticket ID to validate entry</p>

        {/* Scanner Preview */}
        <div style={{ background: C.dark, borderRadius: 18, height: 220, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, position: "relative", overflow: "hidden" }}>
          {/* Scanline */}
          <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, animation: "scanline 2s linear infinite", top: "30%" }} />
          {/* Corner markers */}
          <div style={{ width: 150, height: 150, position: "relative" }}>
            {[
              { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
              { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
              { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
              { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
            ].map((s, i) => (
              <div key={i} style={{ position: "absolute", width: 28, height: 28, borderColor: C.gold, borderStyle: "solid", borderWidth: 0, ...s }} />
            ))}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.2)", fontSize: 11, fontFamily: FONT.body }}>Scan area</div>
          </div>
          {/* Camera label */}
          <div style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", background: "rgba(255,255,255,0.1)", borderRadius: 20, padding: "4px 12px", fontSize: 10, color: "rgba(255,255,255,0.5)", fontFamily: FONT.body, display: "flex", gap: 6, alignItems: "center" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.green, animation: "pulse 1.5s infinite" }} />
            Camera Active
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1, display: "flex", gap: 8, background: C.surfaceMuted, border: `1px solid ${C.border}`, borderRadius: 10, padding: "8px 14px", alignItems: "center" }}>
            <span style={{ color: C.muted }}>🔑</span>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && validate()}
              placeholder="GA-001 or BK-2024-001"
              style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, fontFamily: FONT.body, outline: "none", color: C.text }} />
          </div>
          <Button variant="primary" onClick={validate} disabled={!input || scanning}>
            {scanning ? "Checking..." : "Validate"}
          </Button>
        </div>
        <div style={{ fontSize: 11, color: C.muted, marginTop: 8, fontFamily: FONT.body }}>Try: GA-001, GA-045, VIP-012, BK-2024-001</div>
      </Card>

      {scanned && (
        <div className="scale-in" style={{ background: scanned.valid ? C.greenLight : "#FEE8E8", border: `2px solid ${scanned.valid ? C.green : "#DC2626"}`, borderRadius: 16, padding: "20px" }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ fontSize: 44 }}>{scanned.valid ? "✅" : "❌"}</div>
            <div>
              <div style={{ fontWeight: 700, color: scanned.valid ? C.green : "#9B1C1C", fontSize: 18, fontFamily: FONT.display }}>{scanned.valid ? "Valid Ticket" : "Invalid Ticket"}</div>
              {scanned.valid && (
                <>
                  <div style={{ fontSize: 14, color: C.text, marginTop: 2, fontFamily: FONT.body }}>{scanned.event?.title}</div>
                  <div style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>Ref: {scanned.id} · {scanned.ticket} · {formatDate(scanned.date)}</div>
                </>
              )}
              {!scanned.valid && <div style={{ fontSize: 13, color: "#9B1C1C", fontFamily: FONT.body }}>Ticket not found. Please verify with attendee.</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── FEEDBACK PAGE ────────────────────────────────────────────────────────────
function FeedbackPage() {
  const reviews = [
    { name: "David M.", event: "Tech Summit 2025", rating: 5, comment: "Absolutely amazing! The keynotes were inspiring and the networking opportunities were fantastic. Would attend again.", date: "Aug 16" },
    { name: "Faith K.", event: "Tech Summit 2025", rating: 4, comment: "Great event overall. Could have had more interactive workshops, but the content was excellent.", date: "Aug 16" },
    { name: "James O.", event: "Business Plan", rating: 5, comment: "The judges were incredibly insightful. Won 3rd place and got valuable mentorship!", date: "Sep 6" },
  ];
  const avgRating = (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1);
  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 14, marginBottom: "1.5rem" }}>
        <StatCard label="Avg Rating" value={`${avgRating}★`} icon="⭐" color={C.amber} animate />
        <StatCard label="Total Reviews" value={reviews.length} icon="💬" color={C.blue} animate />
        <StatCard label="Satisfaction" value="94%" icon="😊" color={C.green} animate />
      </div>
      <Card>
        <h3 style={{ margin: "0 0 18px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Recent Feedback</h3>
        <div style={{ display: "grid", gap: 14 }}>
          {reviews.map((r, i) => (
            <div key={i} className="fade-in" style={{ padding: "16px", background: C.surfaceMuted, borderRadius: 14, borderLeft: `4px solid ${C.gold}`, animationDelay: `${i * 0.08}s`, opacity: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, alignItems: "flex-start" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Avatar name={r.name} size={32} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: C.text, fontFamily: FONT.body }}>{r.name}</div>
                    <div style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>{r.event} · {r.date}</div>
                  </div>
                </div>
                <div style={{ color: C.amber, fontSize: 15, letterSpacing: 1 }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: C.textLight, lineHeight: 1.7, fontFamily: FONT.body }}>{r.comment}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── ANNOUNCE PAGE ────────────────────────────────────────────────────────────
function AnnouncePage() {
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [audience, setAudience] = useState("all");
  const [sent, setSent] = useState(false);
  const prev = [
    { title: "Registration Now Open!", audience: "All attendees", date: "Jul 28", reach: 342 },
    { title: "Venue Change Notice", audience: "Tech Summit attendees", date: "Jul 15", reach: 128 },
  ];
  return (
    <div style={{ padding: "1.5rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
      <Card>
        <h3 style={{ margin: "0 0 18px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Send Announcement</h3>
        <Input label="Subject" value={title} onChange={setTitle} placeholder="e.g. Important Event Update" icon="📢" required />
        <Select label="Audience" value={audience} onChange={setAudience} options={[{ value: "all", label: "All My Attendees" }, { value: "confirmed", label: "Confirmed Bookings Only" }, { value: "specific", label: "Specific Event" }]} />
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textLight, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: FONT.body }}>Message <span style={{ color: C.crimson }}>*</span></label>
          <textarea value={msg} onChange={e => setMsg(e.target.value)} rows={5} placeholder="Write your announcement..."
            style={{ width: "100%", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 14, color: C.text, resize: "vertical", fontFamily: FONT.body, transition: "all 0.2s" }} />
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4, fontFamily: FONT.body }}>{msg.length}/300 characters</div>
        </div>
        <Button variant="primary" full size="lg" onClick={() => { setSent(true); setTitle(""); setMsg(""); setTimeout(() => setSent(false), 4000); }}>
          {sent ? "✓ Sent Successfully!" : "📢 Send Announcement"}
        </Button>
      </Card>
      <Card>
        <h3 style={{ margin: "0 0 16px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Previous Announcements</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {prev.map((p, i) => (
            <div key={i} style={{ padding: "12px 14px", background: C.surfaceMuted, borderRadius: 12, border: `1px solid ${C.border}` }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: C.text, marginBottom: 4, fontFamily: FONT.body }}>{p.title}</div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>{p.date} · {p.reach} reached</span>
                <Badge color="blue">{p.audience}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── ADMIN OVERVIEW ───────────────────────────────────────────────────────────
function AdminOverview() {
  const stats = [
    { label: "Total Users", value: "8,432", sub: "+142 this week", icon: "👥", color: C.blue, trend: 8 },
    { label: "Active Events", value: "24", sub: "6 pending review", icon: "📅", color: C.crimson, trend: 15 },
    { label: "Platform Revenue", value: "KES 4.8M", sub: "This semester", icon: "💰", color: C.green, trend: 22 },
    { label: "Booking Rate", value: "91%", sub: "vs 84% last term", icon: "🎫", color: C.amber, trend: 7 },
  ];
  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14, marginBottom: "1.5rem" }}>
        {stats.map((s, i) => (
          <div key={s.label} className="fade-in" style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}>
            <StatCard {...s} animate />
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: "1.5rem" }}>
        <Card>
          <h3 style={{ margin: "0 0 16px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Category Distribution</h3>
          {[["Technology", 35, C.blue], ["Culture", 25, C.crimson], ["Sports", 20, C.green], ["Business", 12, C.amber], ["Other", 8, C.purple]].map(([l, p, c]) => (
            <div key={l} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
                  <span style={{ fontSize: 13, color: C.text, fontFamily: FONT.body, fontWeight: 500 }}>{l}</span>
                </div>
                <span style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>{p}%</span>
              </div>
              <ProgressBar value={p} max={100} color={c} />
            </div>
          ))}
        </Card>
        <Card>
          <h3 style={{ margin: "0 0 16px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Recent Activity</h3>
          <div style={{ display: "grid", gap: 12 }}>
            {[
              { icon: "🎫", msg: "Tech Summit hit 342 bookings", time: "2h ago", color: C.blue },
              { icon: "👥", msg: "Drama Society applied to organize", time: "4h ago", color: C.purple },
              { icon: "📅", msg: "Photography Masterclass approved", time: "1d ago", color: C.green },
              { icon: "⚠️", msg: "Sports Day near capacity (67%)", time: "2d ago", color: C.amber },
            ].map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: `${a.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{a.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: C.text, fontFamily: FONT.body, fontWeight: 500 }}>{a.msg}</div>
                  <div style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── ADMIN ORGANIZERS ─────────────────────────────────────────────────────────
function AdminOrganizers() {
  const [tab, setTab] = useState("pending");
  return (
    <div style={{ padding: "1.5rem" }}>
      <Tabs tabs={[{ id: "pending", label: `Pending (${ORGANIZERS_PENDING.length})` }, { id: "active", label: "Active (2)" }]} active={tab} onChange={setTab} />
      {tab === "pending" ? (
        <div style={{ display: "grid", gap: 12 }}>
          {ORGANIZERS_PENDING.map((o, i) => (
            <div key={o.id} className="fade-in card-hover" style={{ animationDelay: `${i * 0.07}s`, opacity: 0 }}>
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: "16px 18px", display: "flex", gap: 16, alignItems: "center" }}>
                <Avatar name={o.name} size={48} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: C.text, marginBottom: 2, fontFamily: FONT.body, fontSize: 15 }}>{o.name}</div>
                  <div style={{ fontSize: 13, color: C.muted, fontFamily: FONT.body }}>{o.email}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 4, fontFamily: FONT.body }}>Submitted {formatDate(o.submitted)} · {o.members} members · {o.events} events planned</div>
                </div>
                <Badge color="amber">Pending</Badge>
                <div style={{ display: "flex", gap: 8 }}>
                  <Button variant="success" size="sm">✓ Approve</Button>
                  <Button variant="danger" size="sm">✕ Reject</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {[{ name: "CS Department", events: 12, members: 180 }, { name: "Student Council", events: 8, members: 45 }].map((o, i) => (
            <div key={o.name} className="fade-in card-hover" style={{ animationDelay: `${i * 0.07}s`, opacity: 0 }}>
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: "14px 18px", display: "flex", gap: 14, alignItems: "center" }}>
                <Avatar name={o.name} size={40} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: C.text, fontFamily: FONT.body }}>{o.name}</div>
                  <div style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>{o.events} events · {o.members} members</div>
                </div>
                <Badge color="green">Active</Badge>
                <Button variant="ghost" size="sm">Manage</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── ADMIN USERS ──────────────────────────────────────────────────────────────
function AdminUsers() {
  const [search, setSearch] = useState("");
  const filtered = USERS.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", gap: 12, marginBottom: "1.25rem" }}>
        <div style={{ flex: 1, display: "flex", gap: 8, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: "8px 14px", alignItems: "center" }}>
          <span style={{ color: C.muted }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users by name or email..." style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, fontFamily: FONT.body, outline: "none", color: C.text }} />
        </div>
        <Button variant="ghost">⬇ Export</Button>
      </div>
      <div style={{ borderRadius: 16, border: `1px solid ${C.border}`, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: FONT.body }}>
          <thead>
            <tr style={{ background: C.surfaceMuted }}>
              {["User", "Email", "Role", "Joined", "Bookings", "Status", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 14px", textAlign: "left", color: C.muted, fontWeight: 700, fontSize: 10, textTransform: "uppercase", letterSpacing: 1, borderBottom: `1px solid ${C.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr key={u.id} style={{ borderBottom: `1px solid ${C.border}` }}
                onMouseEnter={el => el.currentTarget.style.background = C.surfaceMuted}
                onMouseLeave={el => el.currentTarget.style.background = ""}>
                <td style={{ padding: "12px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Avatar name={u.name} size={30} />
                    <span style={{ fontWeight: 600, color: C.text }}>{u.name}</span>
                  </div>
                </td>
                <td style={{ padding: "12px 14px", color: C.muted }}>{u.email}</td>
                <td style={{ padding: "12px 14px" }}><Badge color={u.role === "organizer" ? "blue" : "default"}>{u.role}</Badge></td>
                <td style={{ padding: "12px 14px", color: C.muted }}>{formatDate(u.joined)}</td>
                <td style={{ padding: "12px 14px", textAlign: "center", fontWeight: 700, color: C.text }}>{u.bookings}</td>
                <td style={{ padding: "12px 14px" }}><Badge color="green">{u.status}</Badge></td>
                <td style={{ padding: "12px 14px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Button variant="ghost" size="sm">View</Button>
                    <Button variant="danger" size="sm">Suspend</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── ADMIN EVENTS ─────────────────────────────────────────────────────────────
function AdminEvents() {
  const [tab, setTab] = useState("pending");
  return (
    <div style={{ padding: "1.5rem" }}>
      <Tabs tabs={[{ id: "pending", label: "Pending Review (12)" }, { id: "active", label: "Active" }, { id: "rejected", label: "Rejected" }]} active={tab} onChange={setTab} />
      <div style={{ display: "grid", gap: 12 }}>
        {EVENTS.slice(0, tab === "pending" ? 3 : EVENTS.length).map((e, i) => (
          <div key={e.id} className="fade-in card-hover" style={{ animationDelay: `${i * 0.06}s`, opacity: 0 }}>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: "14px 18px", display: "flex", gap: 14, alignItems: "center" }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: `${e.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{e.image}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, color: C.text, marginBottom: 2, fontFamily: FONT.body }}>{e.title}</div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 6, fontFamily: FONT.body }}>{e.organizer} · {formatDate(e.date)} · {e.venue}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <Badge>{e.category}</Badge>
                  <Badge color={e.price === 0 ? "green" : "gold"}>{formatKES(e.price)}</Badge>
                  <Badge color="default">Cap: {e.capacity}</Badge>
                </div>
              </div>
              {tab === "pending" ? (
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <Button variant="success" size="sm">✓ Approve</Button>
                  <Button variant="danger" size="sm">✕ Reject</Button>
                  <Button variant="ghost" size="sm">Review</Button>
                </div>
              ) : (
                <Badge color={tab === "active" ? "green" : "red"}>{tab}</Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ADMIN CATEGORIES ─────────────────────────────────────────────────────────
function AdminCategories() {
  const cats = ["Technology", "Culture", "Business", "Wellness", "Sports", "Arts", "Academic"];
  const venues = ["Main Auditorium (500)", "Outdoor Amphitheater (800)", "Business School Rm 201 (150)", "Student Center Hall (200)", "Sports Complex (1000)", "Media Lab (30)"];
  return (
    <div style={{ padding: "1.5rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ margin: 0, color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Event Categories</h3>
          <Button variant="primary" size="sm">+ Add</Button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {cats.map(c => (
            <div key={c} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: C.surfaceMuted, borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 16 }}>{CAT_ICONS[c]}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.text, fontFamily: FONT.body }}>{c}</span>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <Button variant="ghost" size="sm">Edit</Button>
                <Button variant="danger" size="sm">×</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h3 style={{ margin: 0, color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Venues</h3>
          <Button variant="primary" size="sm">+ Add</Button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {venues.map(v => (
            <div key={v} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: C.surfaceMuted, borderRadius: 10, border: `1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, fontFamily: FONT.body }}>{v.split(" (")[0]}</div>
                <div style={{ fontSize: 11, color: C.muted, fontFamily: FONT.body }}>Capacity: {v.split("(")[1]?.replace(")", "")}</div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <Button variant="ghost" size="sm">Edit</Button>
                <Button variant="danger" size="sm">×</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── ADMIN ANNOUNCEMENTS ──────────────────────────────────────────────────────
function AdminAnnouncements() {
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <div style={{ padding: "1.5rem", maxWidth: 700, margin: "0 auto" }}>
      <Card style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ margin: "0 0 18px", color: C.text, fontFamily: FONT.display, fontSize: 18 }}>📢 Platform-Wide Announcement</h3>
        <Input label="Announcement Title" value={title} onChange={setTitle} placeholder="e.g. Platform Maintenance Notice" icon="📝" required />
        <Select label="Target Audience" value="all" onChange={() => {}} options={[{ value: "all", label: "All Users (8,432)" }, { value: "students", label: "Students Only (8,390)" }, { value: "organizers", label: "Organizers Only (42)" }]} />
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textLight, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: FONT.body }}>Message</label>
          <textarea value={msg} onChange={e => setMsg(e.target.value)} rows={5} placeholder="Write your platform-wide message..."
            style={{ width: "100%", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 14, color: C.text, resize: "vertical", fontFamily: FONT.body, transition: "all 0.2s" }} />
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Button variant="ghost" full>📅 Schedule</Button>
          <Button variant="primary" full size="lg" onClick={() => setSent(true)}>{sent ? "✓ Sent to 8,432 users!" : "📢 Send Now"}</Button>
        </div>
      </Card>
      <Card>
        <h3 style={{ margin: "0 0 16px", color: C.text, fontFamily: FONT.display, fontSize: 17 }}>Recent Announcements</h3>
        {[{ title: "Semester 2 Event Registration Open", date: "Jul 20", reach: 8432, type: "All Users" }, { title: "New AI Event Recommendations", date: "Jul 10", reach: 8432, type: "All Users" }, { title: "Organizer Guidelines Updated", date: "Jun 28", reach: 42, type: "Organizers" }].map((a, i) => (
          <div key={i} style={{ padding: "12px 0", borderBottom: i < 2 ? `1px solid ${C.border}` : "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, alignItems: "center" }}>
              <span style={{ fontWeight: 700, color: C.text, fontFamily: FONT.body, fontSize: 14 }}>{a.title}</span>
              <Badge color="blue">{a.type}</Badge>
            </div>
            <div style={{ fontSize: 12, color: C.muted, fontFamily: FONT.body }}>{a.date} · Reached {a.reach.toLocaleString()} users</div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── ERROR PAGE ───────────────────────────────────────────────────────────────
function ErrorPage({ code }) {
  const msgs = {
    403: ["🚫", "Access Denied", "You don't have permission to view this page."],
    404: ["🔍", "Page Not Found", "The page you're looking for doesn't exist."]
  };
  const [icon, title, desc] = msgs[code] || msgs[404];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", textAlign: "center", padding: "2rem" }}>
      <div style={{ fontSize: 60, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 80, fontWeight: 900, color: C.border, fontFamily: FONT.display, lineHeight: 1 }}>{code}</div>
      <h2 style={{ color: C.text, marginBottom: 8, fontFamily: FONT.display }}>{title}</h2>
      <p style={{ color: C.muted, maxWidth: 360, marginBottom: 24, fontFamily: FONT.body }}>{desc}</p>
      <Button variant="primary">← Go Home</Button>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [auth, setAuth] = useState(null);
  const [page, setPage] = useState("home");
  const [collapsed, setCollapsed] = useState(false);
  const [bookingEvent, setBookingEvent] = useState(null);
  const [detailEvent, setDetailEvent] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const login = (role) => {
    const users = {
      student: { name: "Amina Wanjiku", role: "Student", email: "amina@usiu.ac.ke" },
      organizer: { name: "David Ochieng", role: "Organizer", email: "david@usiu.ac.ke" },
      admin: { name: "Prof. Sarah Kamau", role: "Administrator", email: "admin@usiu.ac.ke" },
    };
    setAuth({ ...users[role], type: role });
    setPage(role === "student" ? "home" : role === "organizer" ? "org-overview" : "admin-overview");
    showToast(`Welcome back, ${users[role].name.split(" ")[0]}!`);
  };

  const logout = () => { setAuth(null); setPage("home"); };

  if (!auth) return (<><StyleInject /><AuthScreen onLogin={login} /></>);

  const renderPage = () => {
    if (detailEvent) return <EventDetailPage event={detailEvent} onBack={() => setDetailEvent(null)} onBook={e => { setDetailEvent(null); setBookingEvent(e); }} />;
    const pages = {
      home: <HomePage setPage={setPage} onBook={setBookingEvent} onViewEvent={setDetailEvent} />,
      bookings: <BookingsPage />,
      profile: <ProfilePage />,
      notifications: <NotificationsPage />,
      "org-overview": <OrgOverview />,
      "org-events": <OrgEvents setPage={setPage} />,
      "org-create": <CreateEventForm />,
      "org-attendees": <AttendeesPage />,
      "org-validate": <TicketValidation />,
      "org-feedback": <FeedbackPage />,
      "org-announce": <AnnouncePage />,
      "admin-overview": <AdminOverview />,
      "admin-organizers": <AdminOrganizers />,
      "admin-users": <AdminUsers />,
      "admin-events": <AdminEvents />,
      "admin-categories": <AdminCategories />,
      "admin-announcements": <AdminAnnouncements />,
    };
    return pages[page] || <ErrorPage code={404} />;
  };

  return (
    <>
      <StyleInject />
      <div style={{ display: "flex", minHeight: "100vh", background: "#F3F1EB", fontFamily: FONT.body, color: C.text }}>
        <Sidebar role={auth.type} page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <TopBar user={auth} page={page} setPage={setPage} onLogout={logout} />
          <div style={{ flex: 1, overflowY: "auto" }}>
            {renderPage()}
          </div>
        </div>
        {bookingEvent && (
          <BookingModal
            event={bookingEvent}
            onClose={() => setBookingEvent(null)}
            onConfirm={() => showToast("Booking confirmed! Check your email.")}
            onToast={showToast}
          />
        )}
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </>
  );
}