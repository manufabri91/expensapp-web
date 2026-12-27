import { Card, Skeleton } from '@heroui/react';

interface Props {
  className?: string;
  rows?: number;
  cols?: number;
}

export const ListSkeleton = ({ className, rows = 1, cols = 5 }: Props) => (
  <div className={`skeleton--pulse ${className || ''}`}>
    <Skeleton animationType="none" className="bg-surface-secondary mt-4 h-8 w-32 rounded-full" />
    <Card className="mt-4">
      <Card.Content>
        <Skeleton animationType="none" className="bg-surface-secondary h-8 w-full rounded-lg" />
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex min-h-12 w-full items-center gap-3 px-2">
            <div>
              <Skeleton animationType="none" className="bg-surface-secondary flex size-6 rounded-full" />
            </div>
            <div className="flex w-full">
              <Skeleton animationType="none" className="bg-surface-secondary h-3 w-full rounded-lg" />
            </div>
            {Array.from({ length: cols - 1 }).map((_, j) => (
              <div key={j} className="flex w-full">
                <Skeleton animationType="none" className="bg-surface-secondary h-3 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ))}
        <span className="sr-only">Loading...</span>
      </Card.Content>
    </Card>
  </div>
);
