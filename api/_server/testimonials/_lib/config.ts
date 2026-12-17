export const ROLES = [
  'donor', 'volunteer', 'school_partner', 'parent', 'community_member', 'visitor', 'other',
] as const;
export type Role = (typeof ROLES)[number];

export const LANGS = ['en', 'sw', 'mixed'] as const;
export type Lang = (typeof LANGS)[number];

export const QUESTION_IDS = ['q_interaction', 'q_moment', 'q_impact', 'q_followup'] as const;
export type QuestionId = (typeof QUESTION_IDS)[number];

export const BADGES = [
  'School Feeding Partner', 'Tree-Planting Volunteer', 'Donor', 'Volunteer',
  'School Partner', 'Parent', 'Community Member', 'Visitor', 'Supporter',
] as const;
export type Badge = (typeof BADGES)[number];

/** Used when the AI returns a badge outside the allowed list. */
export const ROLE_BADGE: Record<Role, Badge> = {
  donor: 'Donor', volunteer: 'Volunteer', school_partner: 'School Partner', parent: 'Parent',
  community_member: 'Community Member', visitor: 'Visitor', other: 'Supporter',
};

/** Public label for anonymous submissions. */
export const ROLE_PHRASE: Record<Role, string> = {
  donor: 'A donor', volunteer: 'A volunteer', school_partner: 'A school partner', parent: 'A parent',
  community_member: 'A community member', visitor: 'A visitor', other: 'A supporter',
};

export const LIMITS = {
  maxFollowUps: 2,
  sessionsPerHour: 5,
  sessionTtlMinutes: 30,
  answerMax: 600,
  questionMax: 200,
} as const;

export const DEFAULT_FOLLOWUP =
  'Could you tell us a little more about how you came across Green Impact Innovators, and one thing that stood out to you?';

/** Keep this short and true. The model checks answers against it. Expand it as programs grow. */
export const KNOWLEDGE_BASE = `
Green Impact Innovators (GII) is a community-based organization based in Kisumu, Kenya.
Core programs:
1. School Feeding & Nutrition: daily school lunches to fight hunger and improve attendance.
2. Tree Growing & Environmental Conservation: community tree planting, school greening, seedling nurseries, climate resilience.
3. Youth & Community Empowerment: grassroots sustainability innovation, including clean energy.
`.trim();