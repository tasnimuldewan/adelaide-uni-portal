import React, { useState, useEffect } from 'react';
import {
  GraduationCap, Users, Home, CheckCircle2, ShieldCheck, Send,
  Search, MapPin, Bus, Sparkles, Lock, Building2, Plus, X,
  MessageSquare, Calendar, Award, ArrowRight, LogOut, Database,
  SlidersHorizontal, Check, ExternalLink
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './supabase';

const DEMO_USERS = {
  student: {
    email: 'araf.rahman@student.adelaide.edu.au',
    full_name: 'Araf Rahman',
    role: 'incoming_student',
    degree_code: 'BIT',
    intake: 'Semester 1, 2027',
    home_city: 'Dhaka',
    home_country: 'Bangladesh',
    target_suburb: 'Tranmere',
    arrival_date: 'Feb 12, 2027',
    bio: 'Incoming BIT (Data Analytics). Looking for housemates near Magill Rd bus routes and tennis hitting partners.',
    avatar_initials: 'AR',
    managed_club_slug: null,
  },
  club_exec: {
    email: 'kevin.chen@student.adelaide.edu.au',
    full_name: 'Kevin Chen',
    role: 'club_exec',
    degree_code: 'MDS',
    intake: 'Senior Mentor',
    home_city: 'Shanghai',
    home_country: 'China',
    target_suburb: 'Adelaide CBD',
    arrival_date: 'Onshore',
    bio: 'President at AIML Club & final-year Data Science mentor. Ask me anything about Python/R units or hackathons.',
    avatar_initials: 'KC',
    managed_club_slug: 'aiml-club',
  },
};

const ARRIVAL_STEPS = [
  { id: 'coe', title: 'Accept Offer & Download CoE', desc: 'Confirm your Confirmation of Enrolment in the Adelaide University portal.', tag: 'Required' },
  { id: 'pickup', title: 'Book Free Adelaide Airport Welcome Pickup', desc: 'Register your flight arrival at ADL for complimentary transfer to your accommodation.', tag: 'Free Uni Service' },
  { id: 'metro', title: 'Activate Student Adelaide MetroCARD', desc: 'Get 50% concession fares on all Adelaide buses, trains, and trams.', tag: 'Transport' },
  { id: 'bank', title: 'Set Up Australian Bank Account & TFN', desc: 'Open a student zero-fee account and apply for your Tax File Number once onshore.', tag: 'Essentials' },
  { id: 'oshc', title: 'Download OSHC Digital Membership Card', desc: 'Keep your Overseas Student Health Cover active before boarding your flight.', tag: 'Health' },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('au_portal_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Auth screen state
  const [loginEmail, setLoginEmail] = useState('');
  const [authStatus, setAuthStatus] = useState({ type: '', msg: '' });
  const [authLoading, setAuthLoading] = useState(false);

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState('cohort');
  const [selectedDegree, setSelectedDegree] = useState('BIT');
  const [housingSubTab, setHousingSubTab] = useState('rentals');
  const [countryFilter, setCountryFilter] = useState('All');
  const [suburbFilter, setSuburbFilter] = useState('All');
  const [maxRent, setMaxRent] = useState(400);

  // Data state from Supabase
  const [degrees, setDegrees] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [posts, setPosts] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [joinedClubs, setJoinedClubs] = useState([]);
  const [housing, setHousing] = useState([]);
  const [roommates, setRoommates] = useState([]);
  const [messages, setMessages] = useState([]);

  // Interactive modals / drawers
  const [dmTarget, setDmTarget] = useState(null);
  const [dmInput, setDmInput] = useState('');
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [clubEventTitle, setClubEventTitle] = useState('');
  const [clubEventDate, setClubEventDate] = useState('');
  const [completedSteps, setCompletedSteps] = useState(() => {
    const saved = localStorage.getItem('au_arrival_steps');
    return saved ? JSON.parse(saved) : ['coe'];
  });
  const [groupRequests, setGroupRequests] = useState([]);

  // Persist user & arrival steps
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('au_portal_user', JSON.stringify(currentUser));
      if (currentUser.degree_code) setSelectedDegree(currentUser.degree_code);
    } else {
      localStorage.removeItem('au_portal_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('au_arrival_steps', JSON.stringify(completedSteps));
  }, [completedSteps]);

  // Fetch all university tenant data from Supabase
  const loadPortalData = async (userEmail) => {
    if (!isSupabaseConfigured) return;
    const [degRes, profRes, postRes, clubRes, houseRes, roomRes] = await Promise.all([
      supabase.from('degree_rooms').select('*').order('student_count', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: true }),
      supabase.from('degree_posts').select('*').order('created_at', { ascending: false }),
      supabase.from('clubs').select('*').order('member_count', { ascending: false }),
      supabase.from('housing_listings').select('*').order('weekly_rent', { ascending: true }),
      supabase.from('roommate_profiles').select('*'),
    ]);

    if (degRes.data) setDegrees(degRes.data);
    if (profRes.data) setProfiles(profRes.data);
    if (postRes.data) setPosts(postRes.data);
    if (clubRes.data) setClubs(clubRes.data);
    if (houseRes.data) setHousing(houseRes.data);
    if (roomRes.data) setRoommates(roomRes.data);

    if (userEmail) {
      const { data: memData } = await supabase
        .from('club_members')
        .select('club_slug')
        .eq('student_email', userEmail);
      if (memData) setJoinedClubs(memData.map((m) => m.club_slug));

      const { data: msgData } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`sender_email.eq.${userEmail},recipient_email.eq.${userEmail}`)
        .order('created_at', { ascending: true });
      if (msgData) setMessages(msgData);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadPortalData(currentUser.email);
    }
  }, [currentUser]);

  // Check Supabase Magic Link callback session
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user?.email) {
        await resolveProfileByEmail(session.user.email);
      }
    });
  }, []);

  const resolveProfileByEmail = async (email) => {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured) {
      const { data: existing } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (existing) {
        setCurrentUser(existing);
        return;
      }

      const isClubAccount = cleanEmail.includes('@club.');
      const namePart = cleanEmail.split('@')[0].replace('.', ' ');
      const formattedName = namePart.replace(/\b\w/g, (l) => l.toUpperCase());
      const newProfile = {
        email: cleanEmail,
        full_name: formattedName,
        role: isClubAccount ? 'club_exec' : 'incoming_student',
        degree_code: 'BIT',
        intake: 'Semester 1, 2027',
        home_city: 'Adelaide',
        home_country: 'Australia',
        target_suburb: 'Adelaide CBD',
        arrival_date: 'Feb 2027',
        bio: 'Verified Adelaide University portal member.',
        avatar_initials: formattedName.slice(0, 2).toUpperCase(),
        managed_club_slug: isClubAccount ? 'aiml-club' : null,
      };
      await supabase.from('profiles').insert(newProfile);
      setCurrentUser(newProfile);
    }
  };

  // Invite-only University Email Magic Link Login
  const handleMagicLinkLogin = async (e) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    if (!email.endsWith('@student.adelaide.edu.au') && !email.endsWith('@adelaide.edu.au') && !email.endsWith('@club.adelaide.edu.au')) {
      setAuthStatus({
        type: 'error',
        msg: 'Access restricted to official @student.adelaide.edu.au or @adelaide.edu.au emails.',
      });
      return;
    }

    setAuthLoading(true);
    setAuthStatus({ type: '', msg: '' });

    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      setAuthLoading(false);
      if (error) {
        setAuthStatus({ type: 'error', msg: error.message });
      } else {
        setAuthStatus({
          type: 'success',
          msg: `Official magic sign-in link sent to ${email}. Check your university inbox to enter.`,
        });
      }
    } else {
      setAuthLoading(false);
      setAuthStatus({ type: 'error', msg: 'Connect Supabase environment variables to send live emails, or use 1-Click Pitch Login below.' });
    }
  };

  // Create Degree Room Post
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostBody.trim()) return;
    const payload = {
      degree_code: selectedDegree,
      author_name: currentUser.full_name,
      author_badge: currentUser.role === 'club_exec' ? 'Club Executive' : currentUser.intake,
      author_country: currentUser.home_country,
      title: newPostTitle.trim(),
      body: newPostBody.trim(),
      replies: [],
    };
    if (isSupabaseConfigured) {
      const { data } = await supabase.from('degree_posts').insert(payload).select().single();
      if (data) setPosts([data, ...posts]);
    }
    setNewPostTitle('');
    setNewPostBody('');
    setShowNewPost(false);
  };

  // Add Reply to Degree Post
  const handleAddReply = async (post) => {
    const text = (replyDrafts[post.id] || '').trim();
    if (!text) return;
    const updatedReplies = [
      ...(post.replies || []),
      {
        author: currentUser.full_name,
        badge: currentUser.role === 'club_exec' ? 'Club Exec' : currentUser.intake,
        text,
      },
    ];
    setPosts(posts.map((p) => (p.id === post.id ? { ...p, replies: updatedReplies } : p)));
    setReplyDrafts({ ...replyDrafts, [post.id]: '' });
    if (isSupabaseConfigured) {
      await supabase.from('degree_posts').update({ replies: updatedReplies }).eq('id', post.id);
    }
  };

  // Join / Leave Club
  const handleToggleClub = async (club) => {
    const isJoined = joinedClubs.includes(club.slug);
    if (isJoined) {
      setJoinedClubs(joinedClubs.filter((s) => s !== club.slug));
      setClubs(clubs.map((c) => (c.slug === club.slug ? { ...c, member_count: c.member_count - 1 } : c)));
      if (isSupabaseConfigured) {
        await supabase.from('club_members').delete().match({ club_slug: club.slug, student_email: currentUser.email });
        await supabase.from('clubs').update({ member_count: club.member_count - 1 }).eq('slug', club.slug);
      }
    } else {
      setJoinedClubs([...joinedClubs, club.slug]);
      setClubs(clubs.map((c) => (c.slug === club.slug ? { ...c, member_count: c.member_count + 1 } : c)));
      if (isSupabaseConfigured) {
        await supabase.from('club_members').insert({ club_slug: club.slug, student_email: currentUser.email });
        await supabase.from('clubs').update({ member_count: club.member_count + 1 }).eq('slug', club.slug);
      }
    }
  };

  // Club Executive: Update Next O-Week Event Live
  const handleUpdateClubEvent = async (e) => {
    e.preventDefault();
    if (!clubEventTitle.trim() || !currentUser.managed_club_slug) return;
    const nextDate = clubEventDate.trim() || 'O-Week · Feb 2027';
    setClubs(
      clubs.map((c) =>
        c.slug === currentUser.managed_club_slug
          ? { ...c, next_event_title: clubEventTitle.trim(), next_event_date: nextDate }
          : c
      )
    );
    if (isSupabaseConfigured) {
      await supabase
        .from('clubs')
        .update({ next_event_title: clubEventTitle.trim(), next_event_date: nextDate })
        .eq('slug', currentUser.managed_club_slug);
    }
    setClubEventTitle('');
    setClubEventDate('');
  };

  // Send Direct Message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!dmInput.trim() || !dmTarget) return;
    const msgPayload = {
      sender_email: currentUser.email,
      sender_name: currentUser.full_name,
      recipient_email: dmTarget.email,
      recipient_name: dmTarget.name,
      content: dmInput.trim(),
    };
    setMessages([...messages, { ...msgPayload, id: Date.now().toString() }]);
    setDmInput('');
    if (isSupabaseConfigured) {
      await supabase.from('direct_messages').insert(msgPayload);
    }
  };

  // ============================================================================
  // VIEW 1: INVITE-ONLY UNIVERSITY LOGIN SCREEN (NO PUBLIC SIGN-UP)
  // ============================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] flex flex-col justify-between p-6 md:p-12">
        <header className="max-w-6xl w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#002B5C] flex items-center justify-center text-white font-bold shadow-sm">
              AU
            </div>
            <div>
              <div className="font-semibold text-[#1D1D1F] tracking-tight">Adelaide University</div>
              <div className="text-xs text-[#6E6E73]">Official Pre-Arrival & Campus Ecosystem</div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#002B5C] bg-white px-3.5 py-1.5 rounded-full border border-black/5 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            University-Hosted · Zero External Data Retention
          </div>
        </header>

        <main className="max-w-5xl w-full mx-auto my-auto py-10 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#002B5C]/8 text-[#002B5C] text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              Invite-Only Cohort Portal · Semester 1, 2027
            </div>
            <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#1D1D1F] leading-[1.1]">
              Meet your cohort before you land in Adelaide.
            </h1>
            <p className="text-base text-[#6E6E73] leading-relaxed">
              Verified degree rooms, campus clubs, and pre-vetted student housing—exclusively for offer-holders, current mentors, and registered student societies.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="bg-white p-4 rounded-2xl border border-black/5">
                <div className="text-2xl font-semibold text-[#002B5C]">100%</div>
                <div className="text-xs text-[#6E6E73] mt-0.5">Verified Uni Emails</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-black/5">
                <div className="text-2xl font-semibold text-[#002B5C]">40+</div>
                <div className="text-xs text-[#6E6E73] mt-0.5">Degree Cohort Rooms</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-black/5">
                <div className="text-2xl font-semibold text-[#002B5C]">Zero</div>
                <div className="text-xs text-[#6E6E73] mt-0.5">Third-Party Data Storage</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-xl shadow-black/[0.03] space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[#1D1D1F]">Sign in with University Email</h2>
              <p className="text-sm text-[#6E6E73] mt-1">
                No public registration. Use the email address that received your university offer or club executive credentials.
              </p>
            </div>

            <form onSubmit={handleMagicLinkLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6E6E73] mb-1.5">
                  Official University Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="firstname.lastname@student.adelaide.edu.au"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F5F7] border border-transparent focus:border-[#002B5C] focus:bg-white outline-none text-sm transition"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-[#002B5C] hover:bg-[#001F42] text-white font-medium text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {authLoading ? 'Sending Magic Link...' : 'Send Instant Access Link'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {authStatus.msg && (
              <div
                className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                  authStatus.type === 'error'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                }`}
              >
                {authStatus.msg}
              </div>
            )}

            <div className="pt-4 border-t border-black/5 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Live Pitch Demo — Instant Role Preview
              </div>
              <button
                type="button"
                onClick={() => setCurrentUser(DEMO_USERS.student)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F5F5F7] hover:bg-[#EBEBF0] text-[#1D1D1F] text-xs font-medium flex items-center justify-between transition cursor-pointer"
              >
                <span>Enter as Incoming BIT Student (Araf Rahman)</span>
                <span className="text-[#002B5C] font-semibold">Launch →</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentUser(DEMO_USERS.club_exec)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F5F5F7] hover:bg-[#EBEBF0] text-[#1D1D1F] text-xs font-medium flex items-center justify-between transition cursor-pointer"
              >
                <span>Enter as Club Executive (AIML Club Admin)</span>
                <span className="text-[#D4002A] font-semibold">Launch →</span>
              </button>
            </div>
          </div>
        </main>

        <footer className="max-w-6xl w-full mx-auto text-center text-xs text-[#6E6E73]">
          White-Label Campus Infrastructure · Isolated Tenant Instance (`ap-southeast-2` Sydney)
        </footer>
      </div>
    );
  }

  // Filtered data for active views
  const activeDegreeObj = degrees.find((d) => d.code === selectedDegree) || {
    code: selectedDegree,
    name: 'Bachelor of Information Technology',
    faculty: 'Sciences, Engineering & Technology',
    campus: 'North Terrace',
    student_count: 342,
  };

  const filteredPeers = profiles.filter((p) => {
    const matchesDegree = p.degree_code === selectedDegree;
    const matchesCountry = countryFilter === 'All' || p.home_country === countryFilter;
    return matchesDegree && matchesCountry;
  });

  const degreePosts = posts.filter((p) => p.degree_code === selectedDegree);

  const filteredHousing = housing.filter((h) => {
    const matchesSuburb = suburbFilter === 'All' || h.suburb === suburbFilter;
    const matchesRent = h.weekly_rent <= maxRent;
    return matchesSuburb && matchesRent;
  });

  const activeThread = messages.filter(
    (m) =>
      dmTarget &&
      ((m.sender_email === currentUser.email && m.recipient_email === dmTarget.email) ||
        (m.sender_email === dmTarget.email && m.recipient_email === currentUser.email))
  );

  // ============================================================================
  // VIEW 2: AUTHENTICATED UNIVERSITY ECOSYSTEM
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] flex flex-col">
      {/* Top Apple-Clean Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#002B5C] text-white font-bold text-sm flex items-center justify-center">
              AU
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight leading-none">Adelaide University</div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">Pre-Arrival & Campus Portal</div>
            </div>
          </div>

          {/* Primary Navigation Pills */}
          <nav className="hidden md:flex items-center bg-[#F5F5F7] p-1 rounded-full border border-black/5">
            {[
              { id: 'cohort', label: 'Degree Rooms', icon: GraduationCap },
              { id: 'clubs', label: 'Campus Clubs', icon: Users },
              { id: 'housing', label: 'Housing & Roommates', icon: Home },
              { id: 'arrival', label: 'Arrival Prep', icon: CheckCircle2 },
              { id: 'custody', label: 'Uni Admin & Custody', icon: ShieldCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-white text-[#002B5C] shadow-xs'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Active User & Role Switcher */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() =>
                setCurrentUser(
                  currentUser.role === 'club_exec' ? DEMO_USERS.student : DEMO_USERS.club_exec
                )
              }
              title="Switch Demo Role"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-full bg-[#002B5C]/8 text-[#002B5C] hover:bg-[#002B5C]/15 transition cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3" />
              {currentUser.role === 'club_exec' ? 'Role: Club Exec' : 'Role: Student'}
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-black/10">
              <div className="w-8 h-8 rounded-full bg-[#002B5C] text-white text-xs font-semibold flex items-center justify-center">
                {currentUser.avatar_initials}
              </div>
              <button
                onClick={() => setCurrentUser(null)}
                title="Sign Out"
                className="p-1.5 text-[#6E6E73] hover:text-[#D4002A] transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="flex md:hidden overflow-x-auto px-4 py-2 gap-1.5 border-t border-black/5 bg-white">
          {[
            { id: 'cohort', label: 'Degrees' },
            { id: 'clubs', label: 'Clubs' },
            { id: 'housing', label: 'Housing' },
            { id: 'arrival', label: 'Arrival' },
            { id: 'custody', label: 'Uni Custody' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                activeTab === t.id ? 'bg-[#002B5C] text-white' : 'bg-[#F5F5F7] text-[#6E6E73]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex-1">
        {/* ====================================================================
            TAB 1: DEGREE COHORT ROOMS
           ==================================================================== */}
        {activeTab === 'cohort' && (
          <div className="grid lg:grid-cols-12 gap-8">
            {/* Left Column: All University Degrees */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl p-5 border border-black/5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73] mb-3">
                  Adelaide University Degree Rooms
                </div>
                <div className="space-y-1.5">
                  {degrees.map((deg) => {
                    const isSelected = deg.code === selectedDegree;
                    const isMyDegree = deg.code === currentUser.degree_code;
                    return (
                      <button
                        key={deg.code}
                        onClick={() => setSelectedDegree(deg.code)}
                        className={`w-full text-left p-3 rounded-2xl transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#002B5C] text-white shadow-sm'
                            : 'hover:bg-[#F5F5F7] text-[#1D1D1F]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold flex items-center gap-2">
                            <span>{deg.name}</span>
                            {isMyDegree && (
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full ${
                                  isSelected ? 'bg-white/20 text-white' : 'bg-[#002B5C]/10 text-[#002B5C]'
                                }`}
                              >
                                Your Cohort
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              isSelected ? 'text-white/75' : 'text-[#6E6E73]'
                            }`}
                          >
                            {deg.campus} · {deg.student_count} verified members
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filter Peers by Country */}
              <div className="bg-white rounded-3xl p-5 border border-black/5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  Filter Peers by Origin
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['All', 'Bangladesh', 'India', 'China', 'Malaysia', 'Australia'].map((country) => (
                    <button
                      key={country}
                      onClick={() => setCountryFilter(country)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        countryFilter === country
                          ? 'bg-[#002B5C] text-white'
                          : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {country}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Right Column: Cohort Roster + Pre-Arrival Q&A Feed */}
            <div className="lg:col-span-8 space-y-6">
              {/* Degree Header Banner */}
              <div className="bg-white rounded-3xl p-6 border border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#D4002A] uppercase tracking-wider">
                    {activeDegreeObj.faculty}
                  </div>
                  <h1 className="text-2xl font-semibold tracking-tight mt-1">{activeDegreeObj.name}</h1>
                  <p className="text-xs text-[#6E6E73] mt-1">
                    {activeDegreeObj.campus} Campus · {activeDegreeObj.student_count} Verified Offer-Holders & Mentors
                  </p>
                </div>
                <button
                  onClick={() => setShowNewPost(!showNewPost)}
                  className="px-4 py-2.5 rounded-full bg-[#002B5C] hover:bg-[#001F42] text-white text-xs font-medium flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Ask Cohort / Post
                </button>
              </div>

              {/* New Post Composer */}
              {showNewPost && (
                <form onSubmit={handleCreatePost} className="bg-white rounded-3xl p-6 border border-[#002B5C]/20 space-y-3">
                  <div className="text-sm font-semibold">Post to {activeDegreeObj.name}</div>
                  <input
                    type="text"
                    required
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    placeholder="Question or topic (e.g., Anyone on SQ279 arriving Feb 12?)"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F7] text-sm outline-none"
                  />
                  <textarea
                    rows={3}
                    required
                    value={newPostBody}
                    onChange={(e) => setNewPostBody(e.target.value)}
                    placeholder="Share details, arrival flight, or course prep questions..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F7] text-sm outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewPost(false)}
                      className="px-4 py-2 rounded-full text-xs text-[#6E6E73] hover:bg-[#F5F5F7]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-[#002B5C] text-white text-xs font-medium cursor-pointer"
                    >
                      Publish to Room
                    </button>
                  </div>
                </form>
              )}

              {/* Verified Students in this Degree */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#1D1D1F]">
                    Verified Cohort Members ({filteredPeers.length})
                  </h2>
                  <span className="text-xs text-[#6E6E73]">Tap Message to connect before O-Week</span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {filteredPeers.map((peer) => (
                    <div
                      key={peer.email}
                      className="bg-white rounded-3xl p-5 border border-black/5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#002B5C]/10 text-[#002B5C] font-semibold text-xs flex items-center justify-center">
                              {peer.avatar_initials}
                            </div>
                            <div>
                              <div className="text-sm font-semibold flex items-center gap-1.5">
                                <span>{peer.full_name}</span>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              </div>
                              <div className="text-xs text-[#6E6E73]">
                                {peer.home_city}, {peer.home_country} · {peer.intake}
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-[#424245] leading-relaxed">{peer.bio}</p>
                      </div>

                      <div className="pt-3 border-t border-black/5 flex items-center justify-between">
                        <div className="text-[11px] text-[#6E6E73] flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#002B5C]" />
                          Target: <strong className="text-[#1D1D1F]">{peer.target_suburb}</strong>
                        </div>
                        {peer.email !== currentUser.email && (
                          <button
                            onClick={() => setDmTarget({ name: peer.full_name, email: peer.email })}
                            className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#002B5C] hover:text-white text-[#002B5C] text-xs font-medium transition cursor-pointer"
                          >
                            Message
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Degree Cohort Q&A Discussions */}
              <div className="space-y-3 pt-2">
                <h2 className="text-sm font-semibold text-[#1D1D1F]">
                  Pre-Arrival Course & Travel Discussions
                </h2>
                {degreePosts.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 text-center text-xs text-[#6E6E73] border border-black/5">
                    No threads in this degree room yet—start the first pre-arrival question above.
                  </div>
                ) : (
                  degreePosts.map((post) => (
                    <div key={post.id} className="bg-white rounded-3xl p-6 border border-black/5 space-y-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#6E6E73]">
                          <span className="font-semibold text-[#1D1D1F]">{post.author_name}</span>
                          <span className="px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[11px]">
                            {post.author_badge}
                          </span>
                          {post.author_country && <span>· From {post.author_country}</span>}
                        </div>
                        <h3 className="text-base font-semibold mt-2">{post.title}</h3>
                        <p className="text-sm text-[#424245] mt-1 leading-relaxed">{post.body}</p>
                      </div>

                      {/* Replies */}
                      {post.replies && post.replies.length > 0 && (
                        <div className="space-y-2 pl-4 border-l-2 border-[#002B5C]/15">
                          {post.replies.map((rep, idx) => (
                            <div key={idx} className="bg-[#F5F5F7] rounded-2xl p-3 text-xs">
                              <div className="font-semibold text-[#002B5C]">
                                {rep.author}{' '}
                                <span className="font-normal text-[#6E6E73]">({rep.badge})</span>
                              </div>
                              <p className="text-[#1D1D1F] mt-1">{rep.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply Input */}
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          value={replyDrafts[post.id] || ''}
                          onChange={(e) => setReplyDrafts({ ...replyDrafts, [post.id]: e.target.value })}
                          placeholder="Write a helpful reply..."
                          className="flex-1 px-3.5 py-2 rounded-full bg-[#F5F5F7] text-xs outline-none"
                        />
                        <button
                          onClick={() => handleAddReply(post)}
                          className="px-4 py-2 rounded-full bg-[#002B5C] text-white text-xs font-medium cursor-pointer"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 2: CAMPUS CLUBS & SOCIETIES (+ LIVE CLUB EXEC ADMIN PANEL)
           ==================================================================== */}
        {activeTab === 'clubs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-black/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Campus Clubs & Societies</h1>
                <p className="text-xs text-[#6E6E73] mt-1">
                  Join official student clubs before O-Week and RSVP to pre-arrival online mixers.
                </p>
              </div>
              <div className="text-xs bg-[#F5F5F7] px-4 py-2 rounded-full text-[#6E6E73]">
                Joined <strong className="text-[#002B5C]">{joinedClubs.length}</strong> clubs before arrival
              </div>
            </div>

            {/* Club Executive Live Admin Console (Visible when signed in with Club Exec credentials) */}
            {currentUser.role === 'club_exec' && (
              <form
                onSubmit={handleUpdateClubEvent}
                className="bg-[#002B5C] text-white rounded-3xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-end justify-between gap-4"
              >
                <div className="space-y-2 flex-1 w-full">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
                    <Award className="w-3.5 h-3.5" />
                    Club Executive Console · AIML Club
                  </div>
                  <div className="text-sm font-medium">
                    Publish a new Pre-Arrival Mixer or O-Week Event directly to incoming students:
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    <input
                      type="text"
                      required
                      value={clubEventTitle}
                      onChange={(e) => setClubEventTitle(e.target.value)}
                      placeholder="New Event Title (e.g., O-Week Pizza & AI Demo Night)"
                      className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/60 text-xs outline-none"
                    />
                    <input
                      type="text"
                      value={clubEventDate}
                      onChange={(e) => setClubEventDate(e.target.value)}
                      placeholder="Date & Time (e.g., Feb 27, 2027 · 5:00 PM)"
                      className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/60 text-xs outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-white text-[#002B5C] font-semibold text-xs hover:bg-white/90 transition whitespace-nowrap cursor-pointer"
                >
                  Update Club Event Live
                </button>
              </form>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {clubs.map((club) => {
                const isJoined = joinedClubs.includes(club.slug);
                return (
                  <div
                    key={club.slug}
                    className="bg-white rounded-3xl p-6 border border-black/5 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#F5F5F7] text-[#002B5C]">
                          {club.category}
                        </span>
                        <span className="text-xs text-[#6E6E73] font-medium">
                          {club.member_count} members
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{club.name}</h3>
                        <p className="text-xs font-medium text-[#002B5C] mt-0.5">{club.tagline}</p>
                        <p className="text-xs text-[#6E6E73] mt-2 leading-relaxed">{club.description}</p>
                      </div>

                      <div className="bg-[#F5F5F7] rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <div className="font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#D4002A]" />
                          {club.next_event_title}
                        </div>
                        <div className="text-[11px] text-[#6E6E73]">{club.next_event_date}</div>
                        <div className="text-[11px] text-[#6E6E73]">O-Week Stall: {club.oweek_booth}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-black/5">
                      <button
                        onClick={() => handleToggleClub(club)}
                        className={`flex-1 py-2.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                          isJoined
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-[#002B5C] text-white hover:bg-[#001F42]'
                        }`}
                      >
                        {isJoined ? '✓ Joined for O-Week' : 'Join Before O-Week'}
                      </button>
                      <button
                        onClick={() => setDmTarget({ name: `${club.name} Exec`, email: club.exec_contact_email })}
                        className="px-3.5 py-2.5 rounded-full bg-[#F5F5F7] hover:bg-[#EBEBF0] text-xs font-medium text-[#1D1D1F] cursor-pointer"
                      >
                        Ask Exec
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 3: VERIFIED HOUSING & ROOMMATE HUB
           ==================================================================== */}
        {activeTab === 'housing' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-black/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">Verified Student Housing & Roommates</h1>
                <p className="text-xs text-[#6E6E73] mt-1">
                  Scam-free accommodation near North Terrace and verified incoming students teaming up on leases.
                </p>
              </div>

              {/* Apple Segmented Control */}
              <div className="inline-flex bg-[#F5F5F7] p-1 rounded-full border border-black/5 self-start">
                <button
                  onClick={() => setHousingSubTab('rentals')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    housingSubTab === 'rentals' ? 'bg-white text-[#002B5C] shadow-xs' : 'text-[#6E6E73]'
                  }`}
                >
                  Verified Rentals ({filteredHousing.length})
                </button>
                <button
                  onClick={() => setHousingSubTab('roommates')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    housingSubTab === 'roommates' ? 'bg-white text-[#002B5C] shadow-xs' : 'text-[#6E6E73]'
                  }`}
                >
                  Find a Roommate ({roommates.length})
                </button>
              </div>
            </div>

            {housingSubTab === 'rentals' ? (
              <>
                {/* Suburb & Budget Filter Bar */}
                <div className="bg-white rounded-2xl p-4 border border-black/5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['All', 'Adelaide CBD', 'North Adelaide', 'Tranmere', 'Kilburn'].map((sub) => (
                      <button
                        key={sub}
                        onClick={() => setSuburbFilter(sub)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                          suburbFilter === sub ? 'bg-[#002B5C] text-white' : 'bg-[#F5F5F7] text-[#6E6E73]'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-[#6E6E73]">Max Weekly Rent:</span>
                    <input
                      type="range"
                      min="200"
                      max="420"
                      step="10"
                      value={maxRent}
                      onChange={(e) => setMaxRent(Number(e.target.value))}
                      className="accent-[#002B5C]"
                    />
                    <span className="font-semibold text-[#002B5C] w-14">${maxRent}/wk</span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  {filteredHousing.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-3xl p-6 border border-black/5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-semibold px-3 py-1 rounded-full ${
                              item.verification_type === 'Uni-Approved Provider'
                                ? 'bg-[#002B5C]/10 text-[#002B5C]'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            ✓ {item.verification_type}
                          </span>
                          <div className="text-right">
                            <span className="text-lg font-bold text-[#1D1D1F]">${item.weekly_rent}</span>
                            <span className="text-xs text-[#6E6E73]">/wk</span>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-base font-semibold">{item.title}</h3>
                          <div className="text-xs text-[#6E6E73] mt-0.5">
                            {item.suburb} · {item.room_type} · {item.bills_included ? 'Bills Included' : 'Bills Split'}
                          </div>
                        </div>

                        <div className="bg-[#F5F5F7] rounded-2xl p-3 text-xs flex items-center justify-between">
                          <span className="flex items-center gap-1.5 font-medium text-[#1D1D1F]">
                            <Bus className="w-4 h-4 text-[#002B5C]" />
                            {item.commute_route}
                          </span>
                          <span className="font-semibold text-[#002B5C]">{item.commute_mins} min to uni</span>
                        </div>

                        <p className="text-xs text-[#424245] leading-relaxed">{item.notes}</p>
                      </div>

                      <div className="pt-3 border-t border-black/5 flex items-center justify-between">
                        <span className="text-[11px] text-[#6E6E73]">Available: {item.available_from}</span>
                        <button
                          onClick={() => setDmTarget({ name: item.lister_name, email: item.lister_email })}
                          className="px-4 py-2 rounded-full bg-[#002B5C] text-white text-xs font-medium hover:bg-[#001F42] cursor-pointer"
                        >
                          Message Lister
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="grid md:grid-cols-3 gap-5">
                {roommates.map((rm) => {
                  const requested = groupRequests.includes(rm.id);
                  return (
                    <div
                      key={rm.id}
                      className="bg-white rounded-3xl p-6 border border-black/5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-base font-semibold">{rm.student_name}</h3>
                            <div className="text-xs text-[#6E6E73]">{rm.degree_name}</div>
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#002B5C]/10 text-[#002B5C]">
                            ${rm.budget_min}–${rm.budget_max}/wk
                          </span>
                        </div>
                        <div className="text-xs text-[#6E6E73]">
                          From <strong className="text-[#1D1D1F]">{rm.home_origin}</strong> · Move-in {rm.move_in_month}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {rm.preferred_suburbs.map((s) => (
                            <span key={s} className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F5F5F7] font-medium">
                              {s}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-[#424245] leading-relaxed">{rm.bio}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {rm.lifestyle_tags.map((tag) => (
                            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2 pt-3 border-t border-black/5">
                        <button
                          onClick={() => setGroupRequests([...groupRequests, rm.id])}
                          className={`flex-1 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                            requested ? 'bg-emerald-50 text-emerald-700' : 'bg-[#002B5C] text-white'
                          }`}
                        >
                          {requested ? '✓ House Group Sent' : 'Team Up for Lease'}
                        </button>
                        <button
                          onClick={() => setDmTarget({ name: rm.student_name, email: rm.student_email })}
                          className="px-3.5 py-2 rounded-full bg-[#F5F5F7] text-xs font-medium cursor-pointer"
                        >
                          Chat
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            TAB 4: ARRIVAL CHECKLIST & STUDENT AMBASSADORS
           ==================================================================== */}
        {activeTab === 'arrival' && (
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-black/5 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Adelaide Pre-Landing Checklist</h2>
                  <p className="text-xs text-[#6E6E73] mt-0.5">
                    Complete essential arrival tasks before O-Week begins.
                  </p>
                </div>
                <div className="text-sm font-bold text-[#002B5C]">
                  {Math.round((completedSteps.length / ARRIVAL_STEPS.length) * 100)}% Ready
                </div>
              </div>

              <div className="w-full h-2 bg-[#F5F5F7] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#002B5C] transition-all duration-300"
                  style={{ width: `${(completedSteps.length / ARRIVAL_STEPS.length) * 100}%` }}
                />
              </div>

              <div className="space-y-3">
                {ARRIVAL_STEPS.map((step) => {
                  const done = completedSteps.includes(step.id);
                  return (
                    <div
                      key={step.id}
                      onClick={() =>
                        setCompletedSteps(
                          done ? completedSteps.filter((i) => i !== step.id) : [...completedSteps, step.id]
                        )
                      }
                      className={`p-4 rounded-2xl border transition cursor-pointer flex items-start gap-3.5 ${
                        done ? 'bg-[#F5F5F7]/70 border-black/5' : 'bg-white border-black/10 hover:border-[#002B5C]'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${
                          done ? 'bg-emerald-600 text-white' : 'border border-black/25'
                        }`}
                      >
                        {done && <Check className="w-3 h-3" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-semibold ${done ? 'line-through text-[#6E6E73]' : ''}`}>
                            {step.title}
                          </span>
                          <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#002B5C]/10 text-[#002B5C]">
                            {step.tag}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E6E73] mt-1">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-black/5 space-y-4">
                <h2 className="text-lg font-semibold">Verified Senior Student Ambassadors</h2>
                <p className="text-xs text-[#6E6E73]">
                  Current Adelaide University students trained to help incoming students with flights, suburbs, and enrolment.
                </p>
                <div className="space-y-3">
                  {profiles
                    .filter((p) => p.role === 'senior_mentor' || p.role === 'club_exec')
                    .map((mentor) => (
                      <div key={mentor.email} className="p-4 rounded-2xl bg-[#F5F5F7] space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-semibold">{mentor.full_name}</div>
                            <div className="text-[11px] text-[#6E6E73]">
                              From {mentor.home_city}, {mentor.home_country} · {mentor.degree_code}
                            </div>
                          </div>
                          <button
                            onClick={() => setDmTarget({ name: mentor.full_name, email: mentor.email })}
                            className="px-3.5 py-1.5 rounded-full bg-[#002B5C] text-white text-xs font-medium cursor-pointer"
                          >
                            Ask Mentor
                          </button>
                        </div>
                        <p className="text-xs text-[#424245]">{mentor.bio}</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            TAB 5: UNIVERSITY EXECUTIVE & DATA CUSTODY PITCH VIEW
           ==================================================================== */}
        {activeTab === 'custody' && (
          <div className="space-y-6">
            <div className="bg-[#002B5C] text-white rounded-3xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
                  <Database className="w-3.5 h-3.5" />
                  B2B White-Label Infrastructure · Zero Vendor Data Retention
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  Adelaide University — Cohort Engagement & Data Sovereignty
                </h1>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  All student records, degree discussions, and direct messages reside exclusively inside the university&apos;s isolated Sydney (`ap-southeast-2`) database instance. The software vendor cannot read, export, or retain student PII.
                </p>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-4 text-xs space-y-1.5 min-w-[230px]">
                <div className="font-semibold text-emerald-300">● Tenant Boundary Active</div>
                <div className="text-white/80">Region: AWS Sydney (ap-southeast-2)</div>
                <div className="text-white/80">Compliance: Australian Privacy Act 1988</div>
                <div className="text-white/80">Auth: University Email Domain Lock</div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Pre-Arrival Offer-Holder Activation', val: '81.4%', sub: 'Onboarded 3+ weeks before O-Week' },
                { label: 'Roommate & Housing Matches', val: '1,420', sub: 'Verified students placed pre-landing' },
                { label: 'Pre-O-Week Club Sign-Ups', val: '3,890', sub: '+44% lift in society retention' },
                { label: 'International Support Ticket Drop', val: '-34%', sub: 'Answered via peer & mentor rooms' },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white rounded-3xl p-6 border border-black/5">
                  <div className="text-xs text-[#6E6E73]">{kpi.label}</div>
                  <div className="text-3xl font-bold text-[#002B5C] mt-2">{kpi.val}</div>
                  <div className="text-[11px] text-emerald-700 font-medium mt-1">{kpi.sub}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Slide-Over Direct Message Drawer */}
      {dmTarget && (
        <div className="fixed inset-0 z-50 bg-black/25 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
            <div className="p-5 border-b border-black/5 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">{dmTarget.name}</div>
                <div className="text-[11px] text-[#6E6E73]">{dmTarget.email} · Verified Uni Member</div>
              </div>
              <button
                onClick={() => setDmTarget(null)}
                className="p-2 rounded-full hover:bg-[#F5F5F7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F5F5F7]">
              {activeThread.length === 0 ? (
                <div className="text-center text-xs text-[#6E6E73] py-10">
                  Start a direct conversation with {dmTarget.name} before arriving in Adelaide.
                </div>
              ) : (
                activeThread.map((m) => {
                  const isMe = m.sender_email === currentUser.email;
                  return (
                    <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                          isMe ? 'bg-[#002B5C] text-white' : 'bg-white text-[#1D1D1F] border border-black/5'
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-black/5 flex gap-2">
              <input
                type="text"
                value={dmInput}
                onChange={(e) => setDmInput(e.target.value)}
                placeholder={`Message ${dmTarget.name}...`}
                className="flex-1 px-4 py-2.5 rounded-full bg-[#F5F5F7] text-xs outline-none"
              />
              <button
                type="submit"
                className="p-2.5 rounded-full bg-[#002B5C] text-white hover:bg-[#001F42] cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
