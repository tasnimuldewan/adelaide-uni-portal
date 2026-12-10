import React, { useEffect, useRef, useState } from "react";
import {
  Home,
  Users,
  House,
  Compass,
  Check,
  CheckCircle2,
  MessageCircle,
  Search,
  MapPin,
  CalendarDays,
  Heart,
  Bookmark,
  X,
  Plus,
  Leaf,
  LogOut,
  Menu,
  SlidersHorizontal,
  Coffee,
  Mountain,
  Globe2,
  Code2,
  Send,
  ExternalLink,
  ChevronRight,
  CircleHelp,
  ShieldCheck,
  LoaderCircle,
  BookOpen,
  Bus,
  Sparkles,
} from "lucide-react";
import usePortal from "./usePortal";
import { steps, readSaved } from "./data";
import { supabase, isSupabaseConfigured } from "./supabase";

const tabs = [
  { id: "home", name: "My home", icon: Home },
  { id: "housing", name: "Find a home", icon: House },
  { id: "people", name: "Your people", icon: Users },
  { id: "clubs", name: "Clubs & events", icon: Compass },
  { id: "arrival", name: "Getting settled", icon: CheckCircle2 },
  { id: "help", name: "Help & guidance", icon: CircleHelp },
];
function Avatar({ name = "", index = 0, small = false }) {
  return (
    <span className={`avatar avatar-${index % 4} ${small ? "small" : ""}`}>
      {name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}
function Empty({ title, children }) {
  return (
    <div className="empty">
      <Leaf size={30} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
function Heading({ eyebrow, title, children, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {action}
    </div>
  );
}
function Modal({ title, children, close, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panel = ref.current;
    panel?.focus();
    const handler = (e) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const items = panel.querySelectorAll(
        'button:not(:disabled), input, textarea, select, a[href], [tabindex="0"]',
      );
      const first = items[0],
        last = items[items.length - 1];
      if (
        e.shiftKey &&
        (document.activeElement === first || document.activeElement === panel)
      ) {
        e.preventDefault();
        last?.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || document.activeElement === panel)
      ) {
        e.preventDefault();
        first?.focus();
      }
    };
    panel?.addEventListener("keydown", handler);
    return () => {
      document.body.style.overflow = old;
      panel?.removeEventListener("keydown", handler);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        ref={ref}
        tabIndex={-1}
        className={`modal ${wide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header>
          <h2>{title}</h2>
          <button
            className="icon-button"
            aria-label="Close dialog"
            onClick={close}
          >
            <X />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}
function Landing({ portal }) {
  const [email, setEmail] = useState(""),
    [status, setStatus] = useState(""),
    [sending, setSending] = useState(false);
  async function login(e) {
    e.preventDefault();
    if (!supabase) {
      setStatus(
        "Live sign-in is not configured in this preview. Explore the student demo below.",
      );
      return;
    }
    setSending(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: window.location.origin,
          shouldCreateUser: false,
        },
      });
      setStatus(
        error ? error.message : "Check your inbox for your sign-in link.",
      );
    } catch {
      setStatus("Could not send your sign-in link. Please try again.");
    } finally {
      setSending(false);
    }
  }
  return (
    <div className="landing">
      <header className="landing-nav">
        <a className="brand" href="#">
          <span className="brand-mark">
            <Leaf />
          </span>
          settle<span className="brand-dot">.</span>
        </a>
        <span className="muted">A little closer to feeling at home.</span>
      </header>
      <main className="landing-main">
        <section>
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS WITH PEOPLE</span>
          <h1>
            New city.
            <br />
            New faces.
            <br />
            <em>Your place.</em>
          </h1>
          <p className="landing-lede">
            Find a home, meet your people, and figure out university life
            together. You belong here, even before you arrive.
          </p>
          <div className="landing-chips">
            <span>
              <House size={18} /> A place to live
            </span>
            <span>
              <Users size={18} /> People to know
            </span>
            <span>
              <Compass size={18} /> Things to try
            </span>
          </div>
          <div className="landing-photo">
            <img
              src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1100&q=85"
              alt="Friends spending time together outdoors"
            />
            <div>
              <span className="tag">A new beginning</span>
              <p>
                Make your first connection
                <br />
                before your first class.
              </p>
            </div>
          </div>
        </section>
        <aside className="signin-card">
          <span className="round-icon">
            <Leaf />
          </span>
          <h2>Come on in.</h2>
          <p>Your university community, in one friendly place.</p>
          <form onSubmit={login}>
            <label htmlFor="email">Your invited email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <button
              className="button primary full"
              disabled={sending || portal.loading}
            >
              {sending ? "Sending link…" : "Email me a sign-in link"}
            </button>
          </form>
          <p className="fine">
            Use the email linked to your existing university portal account.
          </p>
          {status && (
            <p className="notice" role="status">
              {status}
            </p>
          )}
          {portal.error && (
            <p className="error" role="alert">
              {portal.error}
            </p>
          )}
          <div className="divider">
            <span>TAKE A LOOK AROUND</span>
          </div>
          <button
            className="button soft full"
            onClick={() => portal.enterDemo()}
          >
            Explore the student demo
          </button>
          <button
            className="text-button full"
            onClick={() => portal.enterDemo("club_exec")}
          >
            Preview as a club organiser
          </button>
          <p className="fine center">
            Demo people, rooms, and events are fictional.
            <br />
            Demo actions stay in this browser.
          </p>
        </aside>
      </main>
      <footer>
        Independent product prototype · Adelaide community preview
      </footer>
    </div>
  );
}
export default function App() {
  const portal = usePortal();
  const { user, data, demo, busy, mutate } = portal;
  const [tab, setTab] = useState("home"),
    [mobile, setMobile] = useState(false),
    [query, setQuery] = useState("");
  const [maxRent, setMaxRent] = useState(400),
    [suburb, setSuburb] = useState("All"),
    [housingMode, setHousingMode] = useState("rooms");
  const [category, setCategory] = useState("All"),
    [peopleFilter, setPeopleFilter] = useState("Everyone");
  const [dialog, setDialog] = useState(null),
    [draft, setDraft] = useState(""),
    [postTitle, setPostTitle] = useState(""),
    [postBody, setPostBody] = useState("");
  const [eventTitle, setEventTitle] = useState(""),
    [eventDate, setEventDate] = useState("");
  const [toast, setToast] = useState(""),
    [local, setLocal] = useState({ steps: [], saved: [] });
  const scope = user
    ? `settle-personal-v1-${demo ? "demo" : user.email}`
    : null;
  useEffect(() => {
    if (scope) setLocal(readSaved(scope, { steps: [], saved: [] }));
  }, [scope]);
  function updateLocal(next) {
    setLocal(next);
    if (scope) localStorage.setItem(scope, JSON.stringify(next));
  }
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  function navigate(next) {
    setTab(next);
    setQuery("");
    setMobile(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openChat(name, email) {
    if (!email) {
      setToast("This member has not provided a contact address.");
      return;
    }
    setDraft("");
    setDialog({ type: "chat", name, email });
  }
  const match = (...values) =>
    values.join(" ").toLowerCase().includes(query.toLowerCase());
  const saved = local.saved || [],
    completed = local.steps || [];
  function saveRoom(id) {
    updateLocal({
      ...local,
      saved: saved.includes(id)
        ? saved.filter((x) => x !== id)
        : [...saved, id],
    });
  }
  function toggleStep(id) {
    updateLocal({
      ...local,
      steps: completed.includes(id)
        ? completed.filter((x) => x !== id)
        : [...completed, id],
    });
  }
  async function joinClub(club) {
    const joined = data.joinedClubs.includes(club.slug);
    const ok = await mutate(
      () =>
        joined
          ? supabase
              .from("club_members")
              .delete()
              .match({ club_slug: club.slug, student_email: user.email })
          : supabase
              .from("club_members")
              .insert({ club_slug: club.slug, student_email: user.email }),
      (d) => ({
        ...d,
        joinedClubs: joined
          ? d.joinedClubs.filter((s) => s !== club.slug)
          : [...d.joinedClubs, club.slug],
      }),
    );
    if (ok)
      setToast(joined ? `You left ${club.name}.` : `You joined ${club.name}.`);
  }
  async function sendMessage(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    const payload = {
      sender_email: user.email,
      sender_name: user.full_name,
      recipient_email: dialog.email,
      recipient_name: dialog.name,
      content: draft.trim(),
    };
    const ok = await mutate(
      () => supabase.from("direct_messages").insert(payload).select().single(),
      (d, row) => ({
        ...d,
        messages: [
          ...d.messages,
          row || {
            ...payload,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
          },
        ],
      }),
    );
    if (ok) setDraft("");
  }
  async function createPost(e) {
    e.preventDefault();
    const payload = {
      title: postTitle.trim(),
      body: postBody.trim(),
      degree_code: user.degree_code || "BIT",
      author_name: user.full_name,
      author_badge: user.role === "club_exec" ? "Club organiser" : "Student",
      author_country: user.home_country,
      replies: [],
    };
    if (!payload.title || !payload.body) return;
    const ok = await mutate(
      () => supabase.from("degree_posts").insert(payload).select().single(),
      (d, row) => ({
        ...d,
        posts: [row || { ...payload, id: crypto.randomUUID() }, ...d.posts],
      }),
    );
    if (ok) {
      setDialog(null);
      setPostTitle("");
      setPostBody("");
      setToast("Your conversation is posted.");
    }
  }
  async function reply(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    const post = data.posts.find((p) => p.id === dialog.post.id);
    const replies = [
      ...(post.replies || []),
      { author: user.full_name, badge: "Student", text: draft.trim() },
    ];
    const ok = await mutate(
      () =>
        supabase
          .from("degree_posts")
          .update({ replies })
          .eq("id", post.id)
          .select()
          .single(),
      (d) => ({
        ...d,
        posts: d.posts.map((p) => (p.id === post.id ? { ...p, replies } : p)),
      }),
    );
    if (ok) setDraft("");
  }
  async function updateEvent(e) {
    e.preventDefault();
    const payload = {
      next_event_title: eventTitle.trim(),
      next_event_date: eventDate.trim(),
    };
    const ok = await mutate(
      () =>
        supabase
          .from("clubs")
          .update(payload)
          .eq("slug", user.managed_club_slug)
          .select()
          .single(),
      (d) => ({
        ...d,
        clubs: d.clubs.map((c) =>
          c.slug === user.managed_club_slug ? { ...c, ...payload } : c,
        ),
      }),
    );
    if (ok) {
      setDialog(null);
      setToast("Your club event is updated.");
    }
  }
  if (!user) return <Landing portal={portal} />;
  const rooms = data.housing.filter(
    (h) =>
      h.weekly_rent <= maxRent &&
      (suburb === "All" || h.suburb === suburb) &&
      match(h.title, h.suburb) &&
      (housingMode !== "saved" || saved.includes(h.id)),
  );
  const clubs = data.clubs.filter(
    (c) =>
      (category === "All" || c.category === category) &&
      match(c.name, c.description, c.category),
  );
  const people = data.profiles.filter(
    (p) =>
      p.email !== user.email &&
      match(p.full_name, p.home_country, p.degree_code) &&
      (peopleFilter === "Everyone" ||
        (peopleFilter === "My course"
          ? p.degree_code === user.degree_code
          : ["senior_mentor", "club_exec"].includes(p.role))),
  );
  const percent = Math.round(
    (steps.filter((s) => completed.includes(s.id)).length / steps.length) * 100,
  );
  const nextSteps = steps.filter((s) => !completed.includes(s.id)).slice(0, 3);
  const conversation =
    dialog?.type === "chat"
      ? data.messages.filter(
          (m) =>
            (m.sender_email === user.email &&
              m.recipient_email === dialog.email) ||
            (m.sender_email === dialog.email &&
              m.recipient_email === user.email),
        )
      : [];
  const thread =
    dialog?.type === "post"
      ? data.posts.find((p) => p.id === dialog.post.id)
      : null;
  function RoomCard({ room, compact = false }) {
    return (
      <article className={`room-card ${compact ? "compact" : ""}`}>
        <div className="room-image">
          {demo && room.image ? (
            <img
              src={room.image}
              alt="Illustrative interior for this sample room"
              loading="lazy"
            />
          ) : (
            <div className="room-placeholder">
              <House size={50} />
              <span>Room in {room.suburb}</span>
            </div>
          )}
          <span className="photo-tag">
            {demo ? "Sample listing" : room.room_type || "Room"}
          </span>
          <button
            className={`save-button ${saved.includes(room.id) ? "is-saved" : ""}`}
            aria-label={`${saved.includes(room.id) ? "Unsave" : "Save"} ${room.title}`}
            aria-pressed={saved.includes(room.id)}
            onClick={() => saveRoom(room.id)}
          >
            <Bookmark
              size={18}
              fill={saved.includes(room.id) ? "currentColor" : "none"}
            />
          </button>
        </div>
        <div className="room-body">
          <div className="row">
            <span className="location">
              <MapPin size={14} />
              {room.suburb}
            </span>
            <strong>
              ${room.weekly_rent}
              <small> / week</small>
            </strong>
          </div>
          <h3>
            <button
              className="title-button"
              onClick={() => setDialog({ type: "room", room })}
            >
              {room.title}
            </button>
          </h3>
          <p>
            {room.room_type} ·{" "}
            {room.bills_included ? "Bills included" : "Bills additional"}
          </p>
          {!compact && (
            <div className="room-meta">
              <span>
                <Bus size={16} />
                {room.commute_mins
                  ? `${room.commute_mins} min · listed commute`
                  : "Check campus commute"}
              </span>
              <button
                className="text-button"
                onClick={() => setDialog({ type: "room", room })}
              >
                View room
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }
  function PersonCard({ person, index }) {
    return (
      <article className="person-card">
        <div className="row">
          <Avatar name={person.full_name} index={index} />
          {["senior_mentor", "club_exec"].includes(person.role) && (
            <span className="tag">Student mentor</span>
          )}
        </div>
        <h3>{person.full_name}</h3>
        <span className="muted">
          {person.degree_code} · {person.home_city || person.home_country}
        </span>
        <p>{person.bio || "Say hello and get to know someone new."}</p>
        <button
          className="button outline full"
          onClick={() => openChat(person.full_name, person.email)}
        >
          <MessageCircle size={17} />
          Say hello
        </button>
      </article>
    );
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigate("home");
          }}
        >
          <span className="brand-mark">
            <Leaf />
          </span>
          settle<span className="brand-dot">.</span>
        </a>
        <div className="university">
          <span className="uni-monogram">AU</span>
          <div>
            <strong>Adelaide community</strong>
            <span>
              {demo ? "Student experience preview" : "University portal"}
            </span>
          </div>
        </div>
        <span className="nav-label">MAKE YOURSELF AT HOME</span>
        <nav>
          {tabs.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? "active" : ""}
              aria-current={tab === t.id ? "page" : undefined}
              onClick={() => navigate(t.id)}
            >
              <t.icon size={20} />
              {t.name}
              {tab === t.id && <span className="active-marker" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="note-icon">
            <Coffee size={24} />
          </span>
          <h3>Everyone starts somewhere.</h3>
          <p>A simple hello could be the start of something good.</p>
          <button className="text-button" onClick={() => navigate("people")}>
            Meet your community
          </button>
        </div>
        <button className="sidebar-profile" onClick={portal.logout}>
          <Avatar name={user.full_name} small />
          <span>
            <strong>{user.full_name}</strong>
            <small>{demo ? "Leave demo" : "Sign out"}</small>
          </span>
          <LogOut size={18} />
        </button>
      </aside>
      {mobile && (
        <button
          className="mobile-shade"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-toggle"
              aria-label="Open navigation"
              onClick={() => setMobile(!mobile)}
            >
              <Menu />
            </button>
            <span>YOUR UNIVERSITY, A LITTLE MORE CONNECTED</span>
          </div>
          <div className="topbar-right">
            <span className="preview-badge">
              {demo ? "Demo · sample data" : user.intake || "Your community"}
            </span>
            <button
              className="icon-button inbox-button"
              aria-label="Open messages"
              onClick={() => setDialog({ type: "inbox" })}
            >
              <MessageCircle size={21} />
              {data.messages.length > 0 && <span className="message-dot" />}
            </button>
            <Avatar name={user.full_name} small />
          </div>
        </header>
        <main id="main-content" className="main-content">
          {portal.error && (
            <div className="error error-banner" role="alert">
              {portal.error}
              <button
                className="text-button"
                onClick={() => portal.setError("")}
              >
                Dismiss
              </button>
            </div>
          )}
          {portal.loading && (
            <div className="notice" role="status">
              <LoaderCircle size={18} /> Loading your community…
            </div>
          )}
          {tab === "home" && (
            <>
              <Heading
                eyebrow="A NEW CHAPTER, TOGETHER"
                title={`Hey ${user.full_name.split(" ")[0]}, you’re in the right place.`}
              >
                A home to find. People to meet. A whole new chapter ahead.
              </Heading>
              <div className="home-grid">
                <div className="home-primary">
                  <section className="welcome-banner">
                    <div>
                      <span className="tag light">
                        {user.intake || "YOUR NEXT CHAPTER"}
                      </span>
                      <h2>
                        You don’t have to
                        <br />
                        figure it out alone.
                      </h2>
                      <p>
                        Find the people who’ll turn
                        <br />a new city into your city.
                      </p>
                      <button
                        className="button cream"
                        onClick={() => navigate("people")}
                      >
                        Find your people
                      </button>
                    </div>
                    <div className="hero-photo">
                      <img
                        src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=85"
                        alt="A group of friends enjoying time together"
                      />
                      <span className="photo-note">
                        <Heart size={16} /> A little less new. A little more
                        you.
                      </span>
                    </div>
                  </section>
                  <div className="section-title">
                    <h2>Start with what matters to you</h2>
                  </div>
                  <div className="quick-links">
                    <button onClick={() => navigate("housing")}>
                      <span className="quick-icon peach">
                        <House />
                      </span>
                      <strong>Find a place</strong>
                      <span>Rooms & housemates</span>
                      <ChevronRight size={17} />
                    </button>
                    <button onClick={() => navigate("clubs")}>
                      <span className="quick-icon lilac">
                        <Compass />
                      </span>
                      <strong>Find your thing</strong>
                      <span>Clubs & new experiences</span>
                      <ChevronRight size={17} />
                    </button>
                    <button onClick={() => navigate("arrival")}>
                      <span className="quick-icon sage">
                        <CheckCircle2 />
                      </span>
                      <strong>Feel prepared</strong>
                      <span>Your arrival checklist</span>
                      <ChevronRight size={17} />
                    </button>
                  </div>
                  <div className="section-title">
                    <div>
                      <h2>A place to call home</h2>
                      <p>Explore rooms around your university.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => navigate("housing")}
                    >
                      Explore housing
                    </button>
                  </div>
                  <div className="grid two">
                    {data.housing.slice(0, 2).map((room) => (
                      <RoomCard key={room.id} room={room} compact />
                    ))}
                  </div>
                  {!data.housing.length && (
                    <Empty title="Room to grow">
                      Housing listings will appear here when your community adds
                      them.
                    </Empty>
                  )}
                  <div className="section-title">
                    <div>
                      <h2>The conversation starts here</h2>
                      <p>
                        Small questions. Shared experiences. Familiar faces.
                      </p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => navigate("people")}
                    >
                      Join in
                    </button>
                  </div>
                  <div className="post-list">
                    {data.posts.slice(0, 2).map((post, i) => (
                      <button
                        className="post-preview"
                        key={post.id}
                        onClick={() => {
                          setDraft("");
                          setDialog({ type: "post", post });
                        }}
                      >
                        <Avatar name={post.author_name} index={i} />
                        <div>
                          <span>
                            {post.author_name}{" "}
                            <small>· {post.author_badge}</small>
                          </span>
                          <h3>{post.title}</h3>
                          <p>{post.body}</p>
                          <small>
                            <MessageCircle size={14} />
                            {post.replies?.length || 0} replies · Join the
                            conversation
                          </small>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <aside className="home-secondary">
                  <section className="checklist-card">
                    <div className="row">
                      <span className="eyebrow">ONE STEP AT A TIME</span>
                      <span
                        className="progress-ring"
                        style={{ "--progress": `${percent}%` }}
                      >
                        {percent}%
                      </span>
                    </div>
                    <h2>A softer landing.</h2>
                    <p>
                      Your next chapter, broken
                      <br />
                      into little next steps.
                    </p>
                    <div className="mini-tasks">
                      {nextSteps.map((step) => (
                        <label key={step.id}>
                          <input
                            type="checkbox"
                            checked={false}
                            onChange={() => toggleStep(step.id)}
                          />
                          <span>{step.title}</span>
                        </label>
                      ))}
                    </div>
                    {!nextSteps.length && (
                      <p className="notice">
                        You’ve checked off every step. You’re making this place
                        your own.
                      </p>
                    )}
                    <button
                      className="button outline full"
                      onClick={() => navigate("arrival")}
                    >
                      My arrival checklist
                    </button>
                    <span className="fine">Progress saved on this device</span>
                  </section>
                  <section className="meet-card">
                    <div className="section-title">
                      <h2>A few friendly faces</h2>
                    </div>
                    <p>You’ve already got something in common.</p>
                    {data.profiles
                      .filter((p) => p.email !== user.email)
                      .slice(0, 3)
                      .map((p, i) => (
                        <button
                          className="person-row"
                          key={p.email}
                          onClick={() => openChat(p.full_name, p.email)}
                        >
                          <Avatar name={p.full_name} index={i} small />
                          <span>
                            <strong>{p.full_name}</strong>
                            <small>
                              {p.degree_code} · {p.home_country}
                            </small>
                          </span>
                          <MessageCircle size={17} />
                        </button>
                      ))}
                    <button
                      className="text-button"
                      onClick={() => navigate("people")}
                    >
                      Meet more people
                    </button>
                  </section>
                  <section className="event-teaser">
                    <span className="quick-icon peach">
                      <CalendarDays />
                    </span>
                    <span className="eyebrow">MAKE YOUR FIRST MEMORY</span>
                    <h3>
                      {data.clubs[1]?.next_event_title ||
                        "Find your next experience"}
                    </h3>
                    <p>
                      {data.clubs[1]?.next_event_date ||
                        "Explore your community’s clubs and events."}
                    </p>
                    <button
                      className="text-button"
                      onClick={() => navigate("clubs")}
                    >
                      Explore events
                    </button>
                  </section>
                </aside>
              </div>
            </>
          )}
          {tab === "housing" && (
            <>
              <Heading
                eyebrow="MAKE ROOM FOR YOUR NEXT CHAPTER"
                title="Somewhere to call home."
              >
                Find a room that fits your budget, or people to share one with.
              </Heading>
              <div className="tab-row">
                {[
                  ["rooms", "Find a room"],
                  ["roommates", "Find a housemate"],
                  ["saved", `Saved rooms (${saved.length})`],
                ].map(([id, name]) => (
                  <button
                    className={housingMode === id ? "selected" : ""}
                    key={id}
                    onClick={() => setHousingMode(id)}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {housingMode !== "roommates" ? (
                <>
                  <div className="filters">
                    <label className="search-field">
                      <Search size={18} />
                      <input
                        aria-label="Search rooms"
                        placeholder="Search rooms or suburbs"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </label>
                    <label className="select-field">
                      <MapPin size={17} />
                      <select
                        aria-label="Suburb"
                        value={suburb}
                        onChange={(e) => setSuburb(e.target.value)}
                      >
                        <option value="All">All suburbs</option>
                        {[...new Set(data.housing.map((h) => h.suburb))].map(
                          (s) => (
                            <option key={s}>{s}</option>
                          ),
                        )}
                      </select>
                    </label>
                    <label className="budget">
                      <span>
                        Up to <strong>${maxRent}/week</strong>
                      </span>
                      <input
                        aria-label="Maximum weekly rent"
                        type="range"
                        min="150"
                        max="1000"
                        step="10"
                        value={maxRent}
                        onChange={(e) => setMaxRent(Number(e.target.value))}
                      />
                    </label>
                  </div>
                  <div className="results-line">
                    <span>
                      {rooms.length} {rooms.length === 1 ? "room" : "rooms"} to
                      explore
                    </span>
                    <span>Rent in AUD · check additional costs</span>
                  </div>
                  <div className="grid three">
                    {rooms.map((room) => (
                      <RoomCard key={room.id} room={room} />
                    ))}
                  </div>
                  {!rooms.length && (
                    <Empty
                      title={
                        housingMode === "saved"
                          ? "Your shortlist starts here"
                          : "No rooms match just yet"
                      }
                    >
                      {housingMode === "saved"
                        ? "Save a room with the bookmark button, then find it here."
                        : "Try a different suburb, a higher budget, or a shorter search."}
                    </Empty>
                  )}
                  <div className="guidance-strip">
                    <ShieldCheck />
                    <div>
                      <strong>A little care goes a long way.</strong>
                      <p>
                        Check the listing, the person offering it, and the total
                        cost before making a payment.
                      </p>
                    </div>
                    <a
                      href="https://www.studyaustralia.gov.au/en/life-in-australia/accommodation"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Housing guide <ExternalLink size={15} />
                    </a>
                  </div>
                </>
              ) : (
                <div className="grid three">
                  {data.roommates.map((r) => (
                    <article className="person-card" key={r.id}>
                      <Avatar name={r.student_name} index={2} />
                      <h3>{r.student_name}</h3>
                      <p>
                        {r.degree_name} · {r.home_origin}
                      </p>
                      <strong>
                        ${r.budget_min}–${r.budget_max}/week
                      </strong>
                      <p>{r.bio}</p>
                      <div className="tags">
                        {(r.lifestyle_tags || []).map((t) => (
                          <span className="tag" key={t}>
                            {t}
                          </span>
                        ))}
                      </div>
                      <p className="fine">
                        Moving in {r.move_in_month} ·{" "}
                        {(r.preferred_suburbs || []).join(", ")}
                      </p>
                      <button
                        className="button primary full"
                        onClick={() =>
                          openChat(r.student_name, r.student_email)
                        }
                      >
                        Talk about sharing a home
                      </button>
                    </article>
                  ))}
                  {!data.roommates.length && (
                    <Empty title="Meet your future housemate">
                      Housemate profiles will appear here when available.
                    </Empty>
                  )}
                </div>
              )}
            </>
          )}
          {tab === "people" && (
            <>
              <Heading
                eyebrow="FAMILIAR FACES START HERE"
                title="Find your kind of people."
                action={
                  <button
                    className="button primary"
                    onClick={() => setDialog({ type: "new-post" })}
                  >
                    <Plus size={18} />
                    Start a conversation
                  </button>
                }
              >
                Same course, shared interests, or just a friendly hello.
              </Heading>
              <div className="filters">
                <label className="search-field">
                  <Search size={18} />
                  <input
                    aria-label="Search people"
                    placeholder="Search names, countries, or courses"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div className="filter-pills">
                  {["Everyone", "My course", "Student mentors"].map((f) => (
                    <button
                      key={f}
                      className={peopleFilter === f ? "selected" : ""}
                      onClick={() => setPeopleFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid three">
                {people.map((p, i) => (
                  <PersonCard key={p.email} person={p} index={i} />
                ))}
              </div>
              {!people.length && (
                <Empty title="No matches yet">
                  Try another name or explore everyone in your community.
                </Empty>
              )}
              <div className="section-title">
                <div>
                  <h2>Your course conversations</h2>
                  <p>A place to ask the little things, and the big ones.</p>
                </div>
              </div>
              <div className="post-list">
                {data.posts
                  .filter(
                    (p) =>
                      p.degree_code === user.degree_code &&
                      match(p.title, p.body, p.author_name),
                  )
                  .map((p, i) => (
                    <button
                      className="post-preview"
                      key={p.id}
                      onClick={() => {
                        setDraft("");
                        setDialog({ type: "post", post: p });
                      }}
                    >
                      <Avatar name={p.author_name} index={i} />
                      <div>
                        <span>
                          {p.author_name} <small>· {p.author_badge}</small>
                        </span>
                        <h3>{p.title}</h3>
                        <p>{p.body}</p>
                        <small>
                          <MessageCircle size={14} />
                          {p.replies?.length || 0} replies
                        </small>
                      </div>
                    </button>
                  ))}
              </div>
            </>
          )}
          {tab === "clubs" && (
            <>
              <Heading
                eyebrow="MORE THAN YOUR TIMETABLE"
                title="Find something that feels like you."
              >
                Try a new thing. Find an old favourite. Come as you are.
              </Heading>
              {user.role === "club_exec" && user.managed_club_slug && (
                <div className="organiser-banner">
                  <div>
                    <strong>Your club, your community.</strong>
                    <p>
                      Keep your next event up to date for incoming students.
                    </p>
                  </div>
                  <button
                    className="button cream"
                    onClick={() => {
                      const c = data.clubs.find(
                        (c) => c.slug === user.managed_club_slug,
                      );
                      setEventTitle(c?.next_event_title || "");
                      setEventDate(c?.next_event_date || "");
                      setDialog({ type: "event" });
                    }}
                  >
                    Manage my club event
                  </button>
                </div>
              )}
              <div className="filters">
                <label className="search-field">
                  <Search size={18} />
                  <input
                    aria-label="Search clubs"
                    placeholder="Find a club or interest"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div className="filter-pills">
                  {[
                    "All",
                    ...new Set(
                      data.clubs.map((c) => c.category).filter(Boolean),
                    ),
                  ].map((c) => (
                    <button
                      key={c}
                      className={category === c ? "selected" : ""}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid three">
                {clubs.map((c, i) => {
                  const Icon = [Mountain, Globe2, Code2][i % 3];
                  return (
                    <article className="club-card" key={c.slug}>
                      <div
                        className={`club-cover ${c.colour || ["sage", "peach", "lilac"][i % 3]}`}
                      >
                        <Icon size={66} strokeWidth={1.2} />
                        <span className="tag">{c.category}</span>
                        <span className="club-doodle" />
                      </div>
                      <div className="club-body">
                        <span className="fine">
                          {c.member_count || 0} members
                        </span>
                        <h2>{c.name}</h2>
                        <p>{c.description || c.tagline}</p>
                        <div className="club-event">
                          <CalendarDays size={20} />
                          <div>
                            <strong>
                              {c.next_event_title ||
                                "Next event to be announced"}
                            </strong>
                            <span>
                              {c.next_event_date || "Check back soon"}
                            </span>
                          </div>
                        </div>
                        <button
                          className={`button ${data.joinedClubs.includes(c.slug) ? "outline" : "primary"} full`}
                          disabled={busy}
                          onClick={() => joinClub(c)}
                        >
                          {data.joinedClubs.includes(c.slug) ? (
                            <>
                              <Check size={17} />
                              Joined · leave club
                            </>
                          ) : (
                            "Join this community"
                          )}
                        </button>
                        <button
                          className="text-button full"
                          onClick={() =>
                            openChat(
                              `${c.name} organiser`,
                              c.exec_contact_email,
                            )
                          }
                        >
                          Ask the organiser
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
              {!clubs.length && (
                <Empty title="Your interests belong here">
                  Try a different search or category.
                </Empty>
              )}
            </>
          )}
          {tab === "arrival" && (
            <>
              <Heading
                eyebrow="LITTLE STEPS. A BIG NEW BEGINNING."
                title="Let’s get you settled."
              >
                A practical plan for the journey ahead, at your own pace.
              </Heading>
              <div className="arrival-summary">
                <div>
                  <h2>
                    {percent === 100
                      ? "Look how far you’ve come."
                      : "You’re making progress."}
                  </h2>
                  <p>
                    {steps.filter((s) => completed.includes(s.id)).length} of{" "}
                    {steps.length} steps complete · saved on this device
                  </p>
                </div>
                <span
                  className="progress-ring large"
                  style={{ "--progress": `${percent}%` }}
                >
                  {percent}%
                </span>
              </div>
              {["Before you leave", "Your first week"].map((phase) => (
                <section className="arrival-section" key={phase}>
                  <h2>{phase}</h2>
                  {steps
                    .filter((s) => s.phase === phase)
                    .map((s) => (
                      <article
                        className={`arrival-task ${completed.includes(s.id) ? "done" : ""}`}
                        key={s.id}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Mark ${s.title} complete`}
                          checked={completed.includes(s.id)}
                          onChange={() => toggleStep(s.id)}
                        />
                        <div>
                          <h3>{s.title}</h3>
                          <p>{s.description}</p>
                        </div>
                        {s.tab ? (
                          <button
                            className="button outline"
                            onClick={() => navigate(s.tab)}
                          >
                            Explore
                          </button>
                        ) : (
                          <a
                            className="button outline"
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View guidance <ExternalLink size={15} />
                          </a>
                        )}
                      </article>
                    ))}
                </section>
              ))}
            </>
          )}
          {tab === "help" && (
            <>
              <Heading
                eyebrow="IT’S ALWAYS OKAY TO ASK"
                title="A little guidance goes a long way."
              >
                Find a useful starting point, or ask someone who’s been there.
              </Heading>
              <div className="grid two">
                {[
                  {
                    icon: House,
                    title: "Finding a home",
                    text: "Compare accommodation options, costs, and the questions to ask before moving in.",
                    url: "https://www.studyaustralia.gov.au/en/life-in-australia/accommodation",
                    source: "Study Australia",
                  },
                  {
                    icon: Compass,
                    title: "Preparing for your move",
                    text: "Practical information to help you prepare for arrival and everyday life in Australia.",
                    url: "https://www.studyaustralia.gov.au/en/plan-your-move",
                    source: "Study Australia",
                  },
                  {
                    icon: BookOpen,
                    title: "Your university information",
                    text: "Check official information about your course, enrolment, and university support.",
                    url: "https://adelaideuni.edu.au/",
                    source: "Adelaide University",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Spotting scams",
                    text: "Learn what to look out for when an unexpected message or offer comes your way.",
                    url: "https://www.scamwatch.gov.au/",
                    source: "Scamwatch",
                  },
                ].map((g) => (
                  <article className="guide-card" key={g.title}>
                    <span className="quick-icon sage">
                      <g.icon />
                    </span>
                    <span className="fine">External guidance · {g.source}</span>
                    <h2>{g.title}</h2>
                    <p>{g.text}</p>
                    <a
                      className="text-button"
                      href={g.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Read the guide <ExternalLink size={16} />
                    </a>
                  </article>
                ))}
              </div>
              <div className="guidance-strip">
                <Users />
                <div>
                  <strong>Prefer a human conversation?</strong>
                  <p>
                    Student mentors can share their experiences and help you
                    find your next step.
                  </p>
                </div>
                <button
                  className="button primary"
                  onClick={() => {
                    navigate("people");
                    setPeopleFilter("Student mentors");
                  }}
                >
                  Meet a mentor
                </button>
              </div>
            </>
          )}
          <footer className="app-footer">
            <span>
              <Leaf size={15} /> A little closer to home.
            </span>
            <span>
              {demo
                ? "Independent prototype · fictional sample content"
                : "Your university community"}{" "}
              · settle
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
        </div>
      )}
      {dialog && (
        <Modal
          title={
            dialog.type === "room"
              ? "A closer look"
              : dialog.type === "chat"
                ? dialog.name
                : dialog.type === "inbox"
                  ? "Your conversations"
                  : dialog.type === "new-post"
                    ? "Start a conversation"
                    : dialog.type === "event"
                      ? "Your next club event"
                      : "In the conversation"
          }
          close={() => setDialog(null)}
          wide={dialog.type === "room"}
        >
          {portal.error && (
            <p className="error" role="alert">
              {portal.error}
            </p>
          )}
          {dialog.type === "room" && (
            <div className="room-detail">
              {demo && dialog.room.image && (
                <img
                  src={dialog.room.image}
                  alt="Illustrative sample room interior"
                />
              )}
              <span className="tag">
                {demo
                  ? "Fictional sample listing"
                  : dialog.room.verification_type ||
                    "Verification not supplied"}
              </span>
              <h2>{dialog.room.title}</h2>
              <p>
                <MapPin size={16} />
                {dialog.room.suburb} · {dialog.room.room_type}
              </p>
              <h3>${dialog.room.weekly_rent} per week</h3>
              <p>
                {dialog.room.bills_included
                  ? "Bills included in the listed rent."
                  : "Bills are additional. Ask the lister about total costs."}
              </p>
              <p>{dialog.room.notes}</p>
              <p>Available: {dialog.room.available_from || "Ask the lister"}</p>
              <p className="fine">
                Confirm the deposit, lease terms, and commute to your specific
                campus with the lister.
              </p>
              <button
                className="button primary"
                onClick={() =>
                  openChat(
                    dialog.room.lister_name || "Room lister",
                    dialog.room.lister_email,
                  )
                }
              >
                Message the lister
              </button>
            </div>
          )}
          {dialog.type === "chat" && (
            <>
              <p className="fine">
                {demo
                  ? "Demo conversation · messages are saved here only; nobody receives them."
                  : "A private conversation with this member."}
              </p>
              <div className="message-list">
                {!conversation.length && (
                  <Empty title="Every friendship starts with hello">
                    Introduce yourself or ask a question to get the conversation
                    going.
                  </Empty>
                )}
                {conversation.map((m) => (
                  <div
                    className={`message ${m.sender_email === user.email ? "mine" : ""}`}
                    key={m.id}
                  >
                    <small>
                      {m.sender_email === user.email ? "You" : m.sender_name}
                    </small>
                    <p>{m.content}</p>
                  </div>
                ))}
              </div>
              <form className="message-form" onSubmit={sendMessage}>
                <label className="sr-only" htmlFor="message">
                  Your message
                </label>
                <input
                  id="message"
                  placeholder="Say hello…"
                  value={draft}
                  maxLength={4000}
                  onChange={(e) => setDraft(e.target.value)}
                  required
                />
                <button
                  className="button primary"
                  disabled={busy || !draft.trim()}
                  aria-label="Send message"
                >
                  <Send size={19} />
                </button>
              </form>
            </>
          )}
          {dialog.type === "inbox" && (
            <div className="inbox-list">
              {!data.messages.length ? (
                <Empty title="A new connection is a hello away">
                  Visit Your people to start your first conversation.
                </Empty>
              ) : (
                [
                  ...new Map(
                    [...data.messages]
                      .reverse()
                      .map((m) => [
                        m.sender_email === user.email
                          ? m.recipient_email
                          : m.sender_email,
                        m,
                      ]),
                  ).values(),
                ].map((m) => {
                  const name =
                    m.sender_email === user.email
                      ? m.recipient_name
                      : m.sender_name;
                  const email =
                    m.sender_email === user.email
                      ? m.recipient_email
                      : m.sender_email;
                  return (
                    <button
                      className="person-row"
                      key={email}
                      onClick={() => openChat(name, email)}
                    >
                      <Avatar name={name} small />
                      <span>
                        <strong>{name}</strong>
                        <small>{m.content}</small>
                      </span>
                      <MessageCircle size={18} />
                    </button>
                  );
                })
              )}
            </div>
          )}
          {dialog.type === "new-post" && (
            <form className="stack-form" onSubmit={createPost}>
              <p>Share with your {user.degree_code} course community.</p>
              <label htmlFor="post-title">What’s on your mind?</label>
              <input
                id="post-title"
                required
                maxLength={150}
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Give your conversation a title"
              />
              <label htmlFor="post-body">Tell us a little more</label>
              <textarea
                id="post-body"
                required
                maxLength={5000}
                rows={5}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder="Ask a question or share an experience…"
              />
              <button className="button primary" disabled={busy}>
                Post conversation
              </button>
            </form>
          )}
          {dialog.type === "post" && thread && (
            <>
              <span className="fine">
                {thread.author_name} · {thread.author_badge}
              </span>
              <h2 className="thread-title">{thread.title}</h2>
              <p className="thread-body">{thread.body}</p>
              <div className="replies">
                {(thread.replies || []).map((r, i) => (
                  <article key={i}>
                    <Avatar name={r.author} index={i} small />
                    <div>
                      <strong>{r.author}</strong>
                      <p>{r.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <form className="message-form" onSubmit={reply}>
                <input
                  aria-label="Your reply"
                  required
                  value={draft}
                  maxLength={4000}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Add to the conversation…"
                />
                <button
                  className="button primary"
                  disabled={busy || !draft.trim()}
                >
                  Reply
                </button>
              </form>
            </>
          )}
          {dialog.type === "event" && (
            <form className="stack-form" onSubmit={updateEvent}>
              <label htmlFor="event-title">Event title</label>
              <input
                id="event-title"
                required
                maxLength={150}
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
              />
              <label htmlFor="event-date">Date, time, and location</label>
              <input
                id="event-date"
                required
                maxLength={200}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                placeholder="20 February 2027 · 4 PM · Online"
              />
              <button className="button primary" disabled={busy}>
                Save event
              </button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
