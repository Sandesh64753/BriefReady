export const EXAMPLE_CLIENT_MESSAGE =
  "Hi, I need a modern website for my bakery where customers can order products online. I need it soon, but my budget is limited. We definitely need a menu page with prices and an online order form, though I am not sure yet if we want delivery or just store pickup. No mobile app needed right now.";

export const MAX_CLIENT_MESSAGE_LENGTH = 15000;

export const WORKSPACE_NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "New Analysis", href: "/analyze", icon: "FileSearch" },
  { label: "Chat History", href: "/history", icon: "History" },
  { label: "Project Briefs", href: "/briefs", icon: "FileText" },
  { label: "How It Works", href: "/how-it-works", icon: "GitBranch" },
  { label: "Settings", href: "/settings", icon: "Settings" },
];

export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Submit client request",
    description:
      "Paste an unstructured email, chat message, or discovery note from your client.",
  },
  {
    step: "02",
    title: "Analyse requirements",
    description:
      "Structured extraction identifies candidate scope items, constraints, and goals.",
  },
  {
    step: "03",
    title: "Verify supporting evidence",
    description:
      "Deterministic checks match every requirement back to exact quotes and detect negations.",
  },
  {
    step: "04",
    title: "Identify missing information",
    description:
      "Essential gaps such as timeline, budget, payment flow, and acceptance criteria are flagged.",
  },
  {
    step: "05",
    title: "Generate a structured brief",
    description:
      "Confirmed scope, deliverables, and prioritized clarification questions are assembled.",
  },
  {
    step: "06",
    title: "Review and approve",
    description:
      "A human reviews, edits, and approves the brief before any quotation is sent.",
  },
];

export const CLASSIFICATION_META = {
  CONFIRMED: {
    label: "CONFIRMED",
    description: "Explicitly supported by an exact quote in the client message.",
  },
  UNCLEAR: {
    label: "UNCLEAR",
    description: "Mentioned by the client, but ambiguous, negated, or needs clarification.",
  },
  MISSING: {
    label: "MISSING",
    description: "Essential project information that has not been provided.",
  },
};

export const PREVIEW_ANALYSIS_DATA = {
  projectTitle: "Bakery Website & Online Ordering (Static Preview)",
  projectSummary:
    "Illustrative Phase 1 interface preview showing how Phase 2/3 will structure extracted requirements, evidence quotes, and open decisions.",
  readyToQuote: {
    status: "NOT_READY",
    reason: "3 unresolved clarifications and 3 missing essentials block accurate estimation.",
  },
  confirmed: [
    {
      id: "req-1",
      category: "Core Feature",
      statement: "Menu page displaying bakery products with prices",
      evidence: "We definitely need a menu page with prices",
    },
    {
      id: "req-2",
      category: "Core Feature",
      statement: "Online order form for customers",
      evidence: "customers can order products online",
    },
    {
      id: "req-3",
      category: "Scope Exclusion",
      statement: "Native mobile application is explicitly excluded",
      evidence: "No mobile app needed right now.",
      negated: true,
    },
  ],
  unclear: [
    {
      id: "req-4",
      category: "Fulfillment",
      statement: "Delivery vs. in-store pickup workflow is undecided",
      evidence: "not sure yet if we want delivery or just store pickup",
    },
    {
      id: "req-5",
      category: "Timeline",
      statement: "Launch deadline described vaguely as 'soon'",
      evidence: "I need it soon",
    },
    {
      id: "req-6",
      category: "Budget",
      statement: "Budget constraint mentioned without a numeric range",
      evidence: "my budget is limited",
    },
  ],
  missing: [
    {
      id: "req-7",
      category: "Payments",
      statement: "Online payment gateway requirement (e.g., Stripe, cash on pickup)",
    },
    {
      id: "req-8",
      category: "Operations",
      statement: "Admin order notification and inventory update workflow",
    },
    {
      id: "req-9",
      category: "Assets",
      statement: "Branding, product photography, and domain/hosting ownership",
    },
  ],
  clarificationQuestions: [
    {
      priority: "High",
      question: "Will customers pay online at checkout or pay in person upon pickup?",
    },
    {
      priority: "High",
      question: "Should Phase 1 support store pickup only, or local delivery zones as well?",
    },
    {
      priority: "Medium",
      question: "What target launch date and budget range are you working within?",
    },
  ],
  deliverables: [
    "Responsive product catalog / menu page with pricing",
    "Customer online order submission form",
    "Order confirmation email or dashboard notification (pending clarification)",
  ],
};
