export const RecurrenceStatus = {
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  CANCELLED: 'CANCELLED',
} as const;

export type RecurrenceStatus = (typeof RecurrenceStatus)[keyof typeof RecurrenceStatus];
