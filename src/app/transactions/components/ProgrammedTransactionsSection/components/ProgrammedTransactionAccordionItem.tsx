'use client';

import { Accordion, Chip } from '@heroui/react';
import { isToday, parseISO } from 'date-fns';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { Icon, Money, TypeBadge } from '@/components';
import { RecurringTransactionResponse, UpcomingTransactionItem, UpcomingTransactionSourceType } from '@/types/dto';
import { RecurrenceStatus } from '@/types/enums/recurrenceStatus';
import { formatScheduleDescription } from '@/utils/recurrenceSchedule';
import { PendingTransactionActions } from './PendingTransactionActions';
import { adaptProgrammedTransaction, ProgrammedTransactionRowKind } from './programmedTransactionAdapter';
import { RecurringTransactionActions } from './RecurringTransactionActions';
import { useProgrammedTransactionLookups } from '../ProgrammedTransactionsLookupsContext';

const DATE_FORMAT_OPTIONS = { year: '2-digit', month: '2-digit', day: '2-digit' } as const;

interface ProgrammedTransactionAccordionItemProps {
  item: UpcomingTransactionItem;
  onChanged: () => void;
}

const getStatusChipColor = (status: RecurrenceStatus): 'success' | 'warning' | 'default' => {
  if (status === RecurrenceStatus.ACTIVE) {
    return 'success';
  }

  if (status === RecurrenceStatus.PAUSED) {
    return 'warning';
  }

  return 'default';
};

export const ProgrammedTransactionAccordionItem = ({ item, onChanged }: ProgrammedTransactionAccordionItemProps) => {
  const translate = useTranslations('RecurringTransactions');
  const formatter = useFormatter();
  const locale = useLocale();
  const { accountsById, recurrencesById } = useProgrammedTransactionLookups();
  const matchingRecurrence =
    item.sourceType === UpcomingTransactionSourceType.RECURRING ? recurrencesById.get(item.sourceId) : undefined;

  const rowData = adaptProgrammedTransaction(item, matchingRecurrence);
  const currency = accountsById.get(item.accountId)?.currency;
  const hasActions =
    rowData.kind === ProgrammedTransactionRowKind.PENDING || rowData.kind === ProgrammedTransactionRowKind.RECURRENCE;

  const getDueDateLabel = (dueDate: string | null): string => {
    if (dueDate === null) {
      return translate('ended');
    }

    const parsedDueDate = parseISO(dueDate);

    if (isToday(parsedDueDate)) {
      return translate('dueToday');
    }

    return translate('dueOn', {
      date: formatter.dateTime(parsedDueDate, { month: 'short', day: 'numeric' }),
    });
  };

  const getEndDateLabel = (recurrence: RecurringTransactionResponse): string => {
    if (recurrence.endDate) {
      return translate('endsOn', { date: formatter.dateTime(parseISO(recurrence.endDate), DATE_FORMAT_OPTIONS) });
    }

    return translate('noEndDate');
  };

  return (
    <Accordion.Item id={rowData.id}>
      <Accordion.Heading>
        <Accordion.Trigger aria-label={rowData.description}>
          <div className="flex w-full items-center justify-between gap-3 px-2">
            <div className="flex items-center gap-2">
              <Icon iconName={rowData.categoryIconName} color={rowData.categoryColor} className="size-6" />
              <div className="flex flex-col">
                <span className="font-medium">{rowData.description}</span>
                {rowData.schedule && (
                  <span className="text-muted text-xs">
                    {formatScheduleDescription(rowData.schedule, translate, locale)}
                  </span>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end">
              {rowData.kind === ProgrammedTransactionRowKind.RECURRENCE && (
                <div className="flex flex-row justify-end gap-2">
                  <TypeBadge size="sm" type={rowData.recurrence.type} />
                  <Chip size="sm" color={getStatusChipColor(rowData.recurrence.status)}>
                    <Chip.Label>{translate(`status.${rowData.recurrence.status}`)}</Chip.Label>
                  </Chip>
                </div>
              )}
              <Money amount={rowData.signedAmount} currency={currency} locale={locale} className="text-md font-bold" />
              <span className="text-muted text-sm">{getDueDateLabel(rowData.dueDate)}</span>
              {rowData.kind === ProgrammedTransactionRowKind.RECURRENCE && (
                <span className="text-muted text-sm">{getEndDateLabel(rowData.recurrence)}</span>
              )}
            </div>
          </div>
        </Accordion.Trigger>
      </Accordion.Heading>
      {hasActions && (
        <Accordion.Panel>
          <Accordion.Body>
            <div className="flex flex-wrap items-center gap-2">
              {rowData.kind === ProgrammedTransactionRowKind.RECURRENCE ? (
                <RecurringTransactionActions recurrence={rowData.recurrence} onChanged={onChanged} />
              ) : (
                <PendingTransactionActions transactionId={rowData.transactionId} onChanged={onChanged} />
              )}
            </div>
          </Accordion.Body>
        </Accordion.Panel>
      )}
    </Accordion.Item>
  );
};
