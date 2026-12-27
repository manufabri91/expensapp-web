import { Card, Separator, Skeleton } from '@heroui/react';

export const CurrencyCardSkeleton = () => (
  <Card className="skeleton--pulse h-min w-full md:max-w-md md:min-w-100">
    <Card.Header>
      <Skeleton animationType="none" className="bg-surface-secondary h-4 w-1/3 rounded-lg" />
    </Card.Header>
    <Card.Content>
      <div className="flex h-fit w-full flex-col items-center justify-between space-y-3 self-center">
        <Skeleton animationType="none" className="bg-surface-secondary h-6 w-1/5 self-center rounded-xl" />
        <Skeleton animationType="none" className="bg-surface-secondary h-7 w-1/3 self-center rounded-lg" />
      </div>

      <div className="my-2">
        <Separator />
      </div>

      <div className="flex h-fit w-full flex-col items-center justify-between space-y-3 self-center">
        <Skeleton animationType="none" className="bg-surface-secondary h-2 w-1/4 rounded-lg" />
        <Skeleton animationType="none" className="bg-surface-secondary h-2 w-1/4 rounded-lg" />
      </div>
    </Card.Content>
  </Card>
);
