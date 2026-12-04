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
