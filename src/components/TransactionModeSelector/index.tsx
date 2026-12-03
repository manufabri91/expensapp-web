'use client';
import { useTranslations } from 'next-intl';
import { ButtonSelector } from '@/components/ButtonSelector';

export const TransactionMode = {
  ONE_TIME: 'oneTime',
  RECURRING: 'recurring',
} as const;

export type TransactionMode = (typeof TransactionMode)[keyof typeof TransactionMode];

interface Props {
  initialValue?: TransactionMode;
  onSelect: (mode: TransactionMode) => void;
}

export const TransactionModeSelector = ({ initialValue, onSelect }: Props) => {
  const t = useTranslations('TransactionForm.mode');
  const options = [
    { id: TransactionMode.ONE_TIME, label: t(TransactionMode.ONE_TIME), colorClass: 'before:bg-slate-500' },
    { id: TransactionMode.RECURRING, label: t(TransactionMode.RECURRING), colorClass: 'before:bg-purple-500' },
  ];

  return (
    <ButtonSelector
      options={options}
      onChange={(id: string) => onSelect(id as TransactionMode)}
      value={initialValue}
      fieldName="mode"
    />
  );
};
