export type InteractionType = 'CALL' | 'EMAIL' | 'MEETING' | 'OFFER' | 'COMPLAINT' | 'OTHER';
export type InteractionOutcome = 'INTERESTED' | 'NOT_INTERESTED' | 'FOLLOW_UP' | 'RESOLVED' | 'NO_ANSWER';

export interface InteractionNote {
  id: number;
  customerId: number;
  customerName: string;
  simCardId?: number;
  simIccid?: string;
  type: InteractionType;
  subject: string;
  note: string;
  outcome?: InteractionOutcome;
  followUpAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
}

export interface InteractionNoteRequest {
  customerId: number;
  simCardId?: number | null;
  type: InteractionType;
  subject: string;
  note: string;
  outcome?: InteractionOutcome | null;
  followUpAt?: string | null;
}
