export type PerspectiveId = 'systems-engineer' | 'product-designer' | 'data-analyst';

export interface SimulateRequestBody {
  perspectiveId?: PerspectiveId;
  activeInterventions?: string[];
}

export interface ProfilePayloadInput {
  studentName?: string;
  educationStage?: string;
  level?: string;
  skills?: string[];
  interests?: string[];
  careerGoal?: string;
  weeklyHours?: string;
}

export interface NormalizedProfileInput {
  educationStage: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  weeklyHours: '3–5 hrs' | '5–10 hrs' | '10+ hrs';
  skills: string[];
  interests: string[];
  careerGoal: string;
}

export interface CareerFutureRequestBody {
  careerId?: PerspectiveId;
  profile?: ProfilePayloadInput;
}

export interface DashboardInsightRequestBody {
  profile?: ProfilePayloadInput;
  activeCareerId?: string;
  simulatedCareerIds?: string[];
}

export interface CareerMentorRequestBody {
  question?: string;
  history?: Array<{role?: string; text?: string}>;
  profile?: ProfilePayloadInput;
  activeCareerId?: string;
  workspaceContext?: {
    selectedProjectTitle?: string;
    headline?: string;
  };
  simulatedSummary?: Array<{
    careerTitle?: string;
    topGap?: string;
    firstProject?: string;
    nextAction?: string;
  }>;
}

export interface ExtractedMentorPayload {
  reply?: string;
  actionItems?: string[];
  followUpQuestions?: string[];
}
