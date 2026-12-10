export const demoUser = {
  email: "araf@example.test",
  full_name: "Araf Rahman",
  role: "incoming_student",
  degree_code: "BIT",
  intake: "Semester 1, 2027",
  home_city: "Dhaka",
  home_country: "Bangladesh",
  arrival_date: "2027-02-12",
  avatar_initials: "AR",
};
export const initialData = {
  degrees: [
    { code: "BIT", name: "Information Technology" },
    { code: "MDS", name: "Data Science" },
    { code: "BUS", name: "Business" },
  ],
  profiles: [
    {
      full_name: "Nadia Islam",
      email: "nadia@example.test",
      degree_code: "BIT",
      home_city: "Dhaka",
      home_country: "Bangladesh",
      role: "incoming_student",
      bio: "Moving in February. Always up for a coffee, a bookshop, or a walk around the city.",
      avatar_initials: "NI",
    },
    {
      full_name: "Kevin Chen",
      email: "kevin@example.test",
      degree_code: "MDS",
      home_city: "Adelaide",
      home_country: "Australia",
      role: "senior_mentor",
      bio: "Second-year student. Happy to help you find your feet, and the best cheap eats.",
      avatar_initials: "KC",
    },
    {
      full_name: "Priya Sharma",
      email: "priya@example.test",
      degree_code: "BIT",
      home_city: "Mumbai",
      home_country: "India",
      role: "incoming_student",
      bio: "Looking for a housemate and friends to explore Adelaide with. I love cooking.",
      avatar_initials: "PS",
    },
    {
      full_name: "Sam Taylor",
      email: "sam@example.test",
      degree_code: "BUS",
      home_city: "Adelaide",
      home_country: "Australia",
      role: "incoming_student",
      bio: "Local to Adelaide, new to uni. Into photography, weekend hikes, and live music.",
      avatar_initials: "ST",
    },
  ],
  clubs: [
    {
      slug: "outdoors",
      name: "The Outdoors Club",
      category: "Outdoors",
      tagline: "Fresh air. New friends.",
      description:
        "Easy walks, weekend adventures, and a reason to step away from your desk. Beginners welcome.",
      member_count: 128,
      next_event_title: "A little walk, a lot of coffee",
      next_event_date: "20 February 2027 · 9:00 AM",
      exec_contact_email: "outdoors@example.test",
      colour: "sage",
    },
    {
      slug: "global-table",
      name: "The Global Table",
      category: "Culture",
      tagline: "There’s always room for one more.",
      description:
        "Share a meal, swap a recipe, and meet people from around the world. Bring your curiosity.",
      member_count: 86,
      next_event_title: "Meet your future neighbours",
      next_event_date: "6 February 2027 · Online",
      exec_contact_email: "table@example.test",
      colour: "peach",
    },
    {
      slug: "aiml-club",
      name: "AI & Makers Society",
      category: "Technology",
      tagline: "Make something together.",
      description:
        "Small projects, big questions, and friendly people to figure things out with. No experience needed.",
      member_count: 204,
      next_event_title: "Hello world: welcome meetup",
      next_event_date: "24 February 2027 · 4:00 PM",
      exec_contact_email: "makers@example.test",
      colour: "lilac",
    },
  ],
  housing: [
    {
      id: "h1",
      title: "A sunny room in a shared home",
      suburb: "North Adelaide",
      weekly_rent: 260,
      bills_included: true,
      room_type: "Private room",
      commute_mins: 18,
      available_from: "February 2027",
      notes:
        "Furnished room, shared kitchen and a little garden. Two student housemates. Sample listing only.",
      lister_name: "Alex",
      lister_email: "alex@example.test",
      image:
        "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "h2",
      title: "Your own corner of the city",
      suburb: "Adelaide CBD",
      weekly_rent: 320,
      bills_included: false,
      room_type: "Private room",
      commute_mins: 12,
      available_from: "January 2027",
      notes:
        "A furnished room in a shared apartment near public transport. Bills are additional. Sample listing only.",
      lister_name: "Jamie",
      lister_email: "jamie@example.test",
      image:
        "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "h3",
      title: "Room to settle in, room to breathe",
      suburb: "Tranmere",
      weekly_rent: 225,
      bills_included: false,
      room_type: "Private room",
      commute_mins: 35,
      available_from: "February 2027",
      notes:
        "Quiet shared house with a study nook and outdoor space. Check transport for your campus. Sample listing only.",
      lister_name: "Morgan",
      lister_email: "morgan@example.test",
      image:
        "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=900&q=80",
    },
  ],
  roommates: [
    {
      id: "r1",
      student_name: "Priya Sharma",
      student_email: "priya@example.test",
      degree_name: "Information Technology",
      budget_min: 220,
      budget_max: 300,
      home_origin: "Mumbai, India",
      move_in_month: "February",
      bio: "Looking for a friendly home with people who enjoy a shared dinner now and then.",
      lifestyle_tags: ["Non-smoker", "Enjoys cooking", "Early riser"],
      preferred_suburbs: ["Adelaide CBD", "North Adelaide"],
    },
  ],
  posts: [
    {
      id: "p1",
      degree_code: "BIT",
      author_name: "Nadia Islam",
      author_badge: "Incoming student",
      title: "Anyone else arriving from Dhaka in February?",
      body: "Would love to meet a few people before we land. Maybe we could figure out the first week together?",
      replies: [],
    },
    {
      id: "p2",
      degree_code: "BIT",
      author_name: "Kevin Chen",
      author_badge: "Student mentor",
      title: "The little things I wish I’d known",
      body: "Walk your route to campus before your first class, try a club even if you know nobody, and ask questions. We’ve all been new here.",
      replies: [],
    },
  ],
  messages: [],
  joinedClubs: [],
};
export const steps = [
  {
    id: "offer",
    title: "Keep your offer and enrolment details handy",
    description:
      "Check your university portal for the documents and next steps relevant to you.",
    phase: "Before you leave",
    url: "https://adelaideuni.edu.au/",
  },
  {
    id: "home",
    title: "Find your first place to call home",
    description:
      "Compare total costs, move-in dates, and transport to your campus.",
    phase: "Before you leave",
    tab: "housing",
  },
  {
    id: "people",
    title: "Say hello to someone in your intake",
    description:
      "A familiar face can make your first day feel a little easier.",
    phase: "Before you leave",
    tab: "people",
  },
  {
    id: "arrival",
    title: "Plan your journey from the airport",
    description:
      "Check current transport options and any arrival support your university offers.",
    phase: "Before you leave",
    url: "https://www.studyaustralia.gov.au/en/plan-your-move",
  },
  {
    id: "essentials",
    title: "Sort out your everyday essentials",
    description:
      "Make a plan for your phone, banking, transport, and healthcare access.",
    phase: "Your first week",
    url: "https://www.studyaustralia.gov.au/en/plan-your-move",
  },
  {
    id: "club",
    title: "Find a club that feels like you",
    description:
      "Try a welcome event. You don’t have to be an expert to join in.",
    phase: "Your first week",
    tab: "clubs",
  },
];
export function readSaved(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
