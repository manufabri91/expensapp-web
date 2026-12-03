export const RecurrenceFrequency = {
  INTERVAL_DAYS: 'INTERVAL_DAYS',
  MONTHLY_DAYS: 'MONTHLY_DAYS',
} as const;

export type RecurrenceFrequency = (typeof RecurrenceFrequency)[keyof typeof RecurrenceFrequency];
