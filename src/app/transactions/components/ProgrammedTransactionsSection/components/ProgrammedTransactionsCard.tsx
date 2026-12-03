'use client';

import { Accordion, Card, EmptyState, Spinner } from '@heroui/react';
import { compareAsc, parseISO } from 'date-fns';
import { useTranslations } from 'next-intl';
import { ReactNode, useMemo, useState } from 'react';
import { HiChevronRight } from 'react-icons/hi2';
import { UpcomingTransactionItem } from '@/types/dto';
import { ProgrammedTransactionAccordionItem } from './ProgrammedTransactionAccordionItem';

/**
 * Mirrors the backend's `nullsLast` ordering: an ended recurrence has no next occurrence, so it
 * sorts after everything that is still scheduled instead of jumping to the top of the list.
 */
const compareByDateNullsLast = (first: UpcomingTransactionItem, second: UpcomingTransactionItem): number => {
  if (first.date === null) return second.date === null ? 0 : 1;
  if (second.date === null) return -1;
  return compareAsc(parseISO(first.date), parseISO(second.date));
};

interface ProgrammedTransactionsCardProps {
  title: string;
  anchorId: string;
  items: UpcomingTransactionItem[];
  isLoading: boolean;
  onChanged: () => void;
}

const MAX_VISIBLE_ITEMS = 3;

export const ProgrammedTransactionsCard = ({
  title,
  anchorId,
  items,
  isLoading,
  onChanged,
}: ProgrammedTransactionsCardProps) => {
  const t = useTranslations('ProgrammedTransactions');
  const [isExtended, setIsExtended] = useState(false);
  const sortedItems = useMemo(
    () => [...items].sort(compareByDateNullsLast).slice(0, isExtended ? undefined : MAX_VISIBLE_ITEMS),
    [items, isExtended]
  );

  return (
    <Card className="w-full" id={anchorId}>
      <Card.Header>
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Content>
        {isLoading && (
          <div className="flex justify-center py-8">
            <Spinner size="md" />
          </div>
        )}
        {!isLoading && sortedItems.length === 0 && (
          <EmptyState className="flex w-full flex-col items-center justify-center gap-2 py-8 text-center">
            <span className="text-muted text-sm">{t('noProgrammed')}</span>
          </EmptyState>
        )}

        {!isLoading && sortedItems.length > 0 && (
          <Accordion variant="surface">
            {sortedItems.map((item) => (
              <ProgrammedTransactionAccordionItem
                key={`${item.sourceType}-${item.sourceId}`}
                item={item}
                onChanged={onChanged}
              />
            ))}
          </Accordion>
        )}
      </Card.Content>
      {items.length > MAX_VISIBLE_ITEMS && (
        <Card.Footer
          className="text-accent flex w-full items-center justify-between gap-1 text-sm font-medium hover:underline"
          onClick={() => setIsExtended((prev) => !prev)}
        >
          <span>{isExtended ? t('viewLess') : t('viewMore')}</span>
          <HiChevronRight className="size-4" />
        </Card.Footer>
      )}
    </Card>
  );
};
