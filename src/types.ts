export type EventCategory =
  | 'olympiad'
  | 'hackathon'
  | 'volunteering'
  | 'summer'
  | 'research'
  | 'internship';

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
  value: number;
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

export type Criterion = 'level' | 'role' | 'duration' | 'result' | 'selectivity';

export type CriteriaValues = Record<Criterion, number>;

export type ActivityInput = {
  title: string;
  role: string;
  hours_per_week: number | null;
  weeks: number | null;
  result: string;
  description: string;
};

// Response of the score-activity Edge Function.
export type ActivityScore = CriteriaValues & {
  reasons: Record<Criterion, string>;
  tips: { title: string; why: string }[];
  total: number;
};

export type NewActivity = {
  title: string;
  category: EventCategory | null;
  role: string | null;
  hours_per_week: number | null;
  weeks: number | null;
  result: string | null;
  score?: ActivityScore;
  total?: number;
};

export type Activity = Omit<NewActivity, 'score' | 'total'> & {
  id: string;
  score: ActivityScore | null;
  total: number | null;
  common_app_text: string | null;
  created_at: string;
};
