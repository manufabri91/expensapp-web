import { Card, Skeleton } from '@heroui/react';

interface Props {
  className?: string;
}

export const CardSkeleton = ({ className }: Props) => (
  <Card className={`skeleton--pulse ${className || ''}`}>
    <Card.Content>
      <Skeleton animationType="none" className="bg-surface-secondary h-8 w-full rounded-lg" />
      <div className="flex min-h-12 w-full items-center gap-2 px-2">
        <div>
          <Skeleton animationType="none" className="bg-surface-secondary flex size-6 rounded-full" />
        </div>
        <div className="flex w-4/5">
          <Skeleton animationType="none" className="bg-surface-secondary h-3 w-full rounded-lg" />
        </div>
        <div className="flex w-1/5">
          <Skeleton animationType="none" className="bg-surface-secondary h-3 w-full rounded-lg" />
        </div>
      </div>
      <span className="sr-only">Loading...</span>
    </Card.Content>
  </Card>
);
