export type EventCategory =
  | 'olympiad'
  | 'hackathon'
  | 'volunteering'
  | 'summer'
  | 'research'
  | 'internship'
  | 'competition'
  | 'program';

export type EventLevel = 'school' | 'city' | 'national' | 'international';

export type QadamEvent = {
  id: string;
  title: string;
  organizer: string;
  description: string | null;
  category: EventCategory;
  level: EventLevel;
  participation: string[];
  city: string | null;
  is_online: boolean;
  grades: number[];
  deadline: string | null;
  event_date: string | null;
  date_tbd: boolean;
  registration_url: string;
  has_selection: boolean | null;
  value: number; // internal sorting priority, never shown
  highlights: string[];
  is_featured: boolean;
  verified_at: string;
  created_at: string;
};

export type SignupStatus = 'interested' | 'registered' | 'attended';

export type Signup = {
  id: string;
  user_id: string;
  event_id: string;
  status: SignupStatus;
  created_at: string;
};

// Journal categories are wider than event categories.
export type ActivityCategory =
  | 'academics'
  | 'technology'
  | 'volunteering'
  | 'leadership'
  | 'debate'
  | 'entrepreneurship'
  | 'art'
  | 'sport'
  | 'media'
  | 'work'
  | 'family'
  | 'other';

export type NewActivity = {
  title: string;
  category: ActivityCategory | null;
  role: string | null;
  hours_per_week: number | null;
  weeks: number | null;
  result: string | null;
  strengths?: string[];
  common_app_text?: string | null;
};

export type Activity = Required<NewActivity> & { id: string; created_at: string };

// Replies of the reveal-activity Edge Function.
export type RevealQuestion = { type: 'question'; text: string; suggestions: string[] };

export type RevealStory = {
  type: 'story';
  title: string;
  category: ActivityCategory;
  role: string;
  hours_per_week: number | null;
  weeks: number | null;
  result: string | null;
  strengths: string[];
  common_app_text: string;
};

export type RevealReply = RevealQuestion | RevealStory;

export type ChatMessage = { role: 'user'; text: string } | { role: 'assistant'; reply: RevealReply };

export type Target = 'usa' | 'europe' | 'asia' | 'unknown';

export type Profile = {
  grade: number | null;
  target: Target | null;
  interests: ActivityCategory[];
  parent_consent: boolean;
  city: string | null;
  survey: Survey | null;
  plan: Plan | null;
};

// Onboarding answers as shown to the student (own answers included), sent to build-plan.
export type Survey = {
  grade: 9 | 10 | 11;
  city: string | null;
  target: string;
  major: string;
  interests: string[];
  experience: string[];
  english: string;
  hours: string;
  goal: string;
  change?: string[]; // what the student wants to change around them (added later)
};

export type PlanStep = { text: string; event_id: string | null };

export type Plan = {
  summary: string;
  periods: { title: string; steps: PlanStep[] }[];
  source: 'ai' | 'template';
  created_at: string;
};

export type PathStep = {
  id: string;
  grade: 9 | 10 | 11;
  text: string;
  event_id: string | null;
  order_index: number;
  events: { title: string } | null; // linked event, if any
};

export type AdmissionPath = {
  id: string;
  display_name: string;
  city: string | null;
  university: string;
  major: string | null;
  admission_year: number | null;
  direction: string | null;
  advice: string | null;
};

export type AdmissionPathWithSteps = AdmissionPath & { path_steps: PathStep[] };

export type NewMeetingRequest = {
  path_id: string;
  topic: string;
  preferred_times: string;
  contact: string;
  parent_aware: true;
};

export type ProjectIdea = {
  title: string;
  problem: string;
  actions: string;
  result: string;
  weeks: number;
  why_valued: string;
  difficulty: 'лёгкий' | 'средний' | 'сложный';
  done_criteria?: string[];
  note?: string;
};

export type WeekStatus = 'todo' | 'submitted' | 'accepted' | 'needs_work';

export type WeekFeedback = { status: 'accepted' | 'needs_work'; good: string; improve: string; next: string };

export type ProjectWeek = {
  id: string;
  week: number;
  task: string;
  deliverable: string;
  tip: string | null;
  status: WeekStatus;
  report_text: string | null;
  report_url: string | null;
  feedback: WeekFeedback | null;
  submitted_at: string | null;
};

export type PersonalProject = {
  id: string;
  status: 'drafting' | 'active' | 'done' | 'paused';
  idea: ProjectIdea;
  plan: { event_ids: string[] } | null;
  created_at: string;
  completed_at: string | null;
  project_weeks: ProjectWeek[];
};

// Any project-ai answer can be this when the student wrote about danger.
export type DangerReply = { type: 'danger'; text: string };
