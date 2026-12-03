'use client';

import { Card } from '@heroui/react';
import NextLink from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { HiChevronRight } from 'react-icons/hi2';
import { Money } from '@/components/Money';
import { UpcomingTransactionItem } from '@/types/dto';
import { UpcomingTransactionRow } from './components/UpcomingTransactionRow';

interface Props {
  title: string;
  currency: string;
  total: number;
  items: UpcomingTransactionItem[];
  footerHref: string;
}

export const UpcomingTransactionsCard = ({ title, currency, total, items, footerHref }: Props) => {
  const t = useTranslations('Dashboard.summary.upcoming');
  const locale = useLocale();

  return (
    <Card className="h-min w-full md:max-w-md md:min-w-100">
      <Card.Header>
        <div className="flex w-full items-center justify-between gap-4">
          <Card.Title>{title}</Card.Title>
          <Money amount={total} currency={currency} locale={locale} className="text-lg font-semibold" />
        </div>
      </Card.Header>
      <Card.Content>
        <div className="divide-y">
          {items.map((item) => (
            <UpcomingTransactionRow key={`${item.sourceType}-${item.sourceId}`} item={item} currency={currency} />
          ))}
        </div>
      </Card.Content>
      <Card.Footer>
        <NextLink
          href={footerHref}
          className="text-accent flex w-full items-center justify-between gap-1 text-sm font-medium hover:underline"
        >
          {t('goToScheduledPayments')}
          <HiChevronRight className="size-4" />
        </NextLink>
      </Card.Footer>
    </Card>
  );
};
