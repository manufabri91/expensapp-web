import { Card, Separator, Skeleton } from '@heroui/react';
import { CurrencyCardSkeleton } from '@/components/CurrencyCardSkeleton';

const BarCardSkeleton = () => (
  <Card className="skeleton--pulse h-min w-full md:max-w-md md:min-w-100">
    <Card.Header>
      <div className="flex w-full justify-between">
        <div className="w-1/2">
          <Skeleton animationType="none" className="bg-surface-secondary h-4 w-3/4 rounded-lg" />
        </div>
        <div className="w-1/2 space-y-2">
          <div className="flex justify-end gap-2">
            <Skeleton animationType="none" className="bg-surface-secondary h-6 w-1/5 justify-self-end rounded-full" />
            <Skeleton animationType="none" className="bg-surface-secondary h-6 w-1/5 justify-self-end rounded-full" />
            <Skeleton animationType="none" className="bg-surface-secondary h-6 w-1/5 justify-self-end rounded-full" />
          </div>
          <Skeleton animationType="none" className="bg-surface-secondary h-4 w-1/2 justify-self-end rounded-lg" />
        </div>
      </div>
    </Card.Header>
    <Card.Content>
      <div className="flex h-fit w-full flex-col justify-between space-y-3">
        <Skeleton animationType="none" className="bg-surface-secondary h-2 w-1/6 rounded-xl" />
        <Skeleton animationType="none" className="bg-surface-secondary h-4 w-1/3 rounded-lg" />
      </div>
      <div className="w-full space-y-12 self-center p-4">
        <Separator className="bg-surface-secondary" />
        <Separator className="bg-surface-secondary" />
        <Separator className="bg-surface-secondary" />
        <Separator className="bg-surface-secondary" />
      </div>
    </Card.Content>
    <Card.Footer>
      <div className="flex w-full justify-end gap-2 p-4">
        <Skeleton animationType="none" className="bg-surface-secondary h-2 w-1/8 justify-end rounded-lg" />
        <Skeleton animationType="none" className="bg-surface-secondary h-2 w-1/8 justify-end rounded-lg" />
      </div>
    </Card.Footer>
  </Card>
);

const PieCardSkeleton = () => (
  <Card className="skeleton--pulse h-min w-full md:max-w-md md:min-w-100">
    <Card.Header>
      <Skeleton animationType="none" className="bg-surface-secondary h-4 w-1/3 rounded-lg" />
    </Card.Header>
    <Card.Content>
      <Skeleton animationType="none" className="bg-surface-secondary size-44 self-center rounded-full" />
    </Card.Content>
    <Card.Footer>
      <Skeleton animationType="none" className="bg-surface-secondary mt-2 h-4 w-full self-center rounded-lg" />
    </Card.Footer>
  </Card>
);

export default function Loading() {
  return (
    <div className="mb-4 flex w-full flex-col items-center justify-center gap-4 md:flex-row md:justify-center">
      <div className="flex h-min w-full flex-col justify-center gap-4 md:flex-row md:justify-center">
        <div className="flex flex-col gap-4">
          <CurrencyCardSkeleton />
        </div>

        <div className="flex flex-1 flex-col gap-4 md:flex-row">
          <BarCardSkeleton />

          <PieCardSkeleton />
        </div>
      </div>
    </div>
  );
}
