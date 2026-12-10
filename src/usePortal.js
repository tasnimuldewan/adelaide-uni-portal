import { useEffect, useRef, useState } from "react";
import { supabase, isSupabaseConfigured } from "./supabase";
import { initialData, demoUser, readSaved } from "./data";
const emptyData = {
  degrees: [],
  profiles: [],
  clubs: [],
  housing: [],
  roommates: [],
  posts: [],
  messages: [],
  joinedClubs: [],
};
export default function usePortal() {
  const [demo, setDemo] = useState(false);
  const [user, setUser] = useState(null);
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const generation = useRef(0);
  useEffect(() => {
    if (!supabase || demo) return;
    let active = true;
    async function restore(session) {
      const version = ++generation.current;
      if (!session?.user?.email) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      const result = await supabase
        .from("profiles")
        .select("*")
        .eq("email", session.user.email)
        .maybeSingle();
      if (!active || version !== generation.current) return;
      if (result.error || !result.data) {
        setError(
          "Your sign-in succeeded, but we could not load an existing university profile. Please contact your portal administrator.",
        );
        setUser(null);
      } else {
        setUser(result.data);
        setError("");
      }
      setLoading(false);
    }
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setError(error.message);
        setLoading(false);
      } else restore(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setTimeout(() => {
          if (active) restore(session);
        }, 0);
      },
    );
    return () => {
      active = false;
      generation.current++;
      listener.subscription.unsubscribe();
    };
  }, [demo]);
  useEffect(() => {
    if (!user || demo || !supabase) return;
    let active = true;
    setLoading(true);
    const queries = [
      ["degrees", "degree_rooms"],
      ["profiles", "profiles"],
      ["posts", "degree_posts"],
      ["clubs", "clubs"],
      ["housing", "housing_listings"],
      ["roommates", "roommate_profiles"],
    ];
    Promise.all(
      queries.map(async ([key, table]) => ({
        key,
        ...(await supabase.from(table).select("*")),
      })),
    )
      .then(async (results) => {
        const memberships = await supabase
          .from("club_members")
          .select("club_slug")
          .eq("student_email", user.email);
        // Database RLS must restrict message visibility to the authenticated participant.
        const [sent, received] = await Promise.all([
          supabase
            .from("direct_messages")
            .select("*")
            .eq("sender_email", user.email)
            .order("created_at"),
          supabase
            .from("direct_messages")
            .select("*")
            .eq("recipient_email", user.email)
            .order("created_at"),
        ]);
        const messages = {
          error: sent.error || received.error,
          data: [
            ...new Map(
              [...(sent.data || []), ...(received.data || [])].map((m) => [
                m.id,
                m,
              ]),
            ).values(),
          ].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
        };
        if (!active) return;
        const next = { ...emptyData };
        results.forEach((r) => {
          if (r.data) next[r.key] = r.data;
        });
        next.joinedClubs = (memberships.data || []).map((m) => m.club_slug);
        next.messages = (messages.data || []).filter(
          (m) =>
            m.sender_email === user.email || m.recipient_email === user.email,
        );
        setData(next);
        if (results.some((r) => r.error) || memberships.error || messages.error)
          setError(
            "Some university data could not be loaded. Check your connection or contact the portal administrator.",
          );
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError(
            "Could not connect to your university data. Please try signing in again.",
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [user, demo]);
  useEffect(() => {
    if (demo) localStorage.setItem("settle-demo-data-v1", JSON.stringify(data));
  }, [data, demo]);
  function enterDemo(role = "incoming_student") {
    generation.current++;
    setData(readSaved("settle-demo-data-v1", initialData));
    setDemo(true);
    setUser({
      ...demoUser,
      role,
      managed_club_slug: role === "club_exec" ? "aiml-club" : null,
    });
    setLoading(false);
    setError("");
  }
  async function logout() {
    if (!demo && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setError(error.message);
        return;
      }
    }
    setUser(null);
    setData(emptyData);
    setDemo(false);
    setError("");
  }
  async function mutate(action, apply) {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const result = demo ? null : await action();
      if (result?.error) throw result.error;
      setData((d) => apply(d, result?.data));
      return true;
    } catch (e) {
      setError(
        e.message || "This change could not be saved. Please try again.",
      );
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  return {
    user,
    data,
    demo,
    loading,
    error,
    setError,
    busy,
    enterDemo,
    logout,
    mutate,
  };
}
