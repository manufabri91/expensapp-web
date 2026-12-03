import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { CategoryPieChart, CategorySlice } from '@/components/CategoryPieChart';

type MockPieProps = {
  data: CategorySlice[];
  shape: (props: { isActive: boolean; outerRadius: number; index: number; payload: CategorySlice }) => ReactNode;
};

jest.mock('recharts', () => ({
  Pie: ({ data, shape }: MockPieProps) => {
    const payload = data[0];

    if (!payload) {
      return null;
    }

    return shape({ isActive: false, outerRadius: 90, index: 1, payload });
  },
  PieChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Sector: ({ fill }: { fill?: string }) => <div data-testid="category-pie-sector" data-fill={fill} />,
  Tooltip: () => null,
}));

describe('CategoryPieChart', () => {
  it('uses the sector payload color when its index is outside the current data array', () => {
    const data: CategorySlice[] = [
      {
        id: 1,
        name: 'Food',
        value: 25,
        rawAmount: -25,
        color: '#123456',
        subCategories: [],
      },
    ];

    render(<CategoryPieChart data={data} renderTooltip={() => null} />);

    expect(screen.getByTestId('category-pie-sector')).toHaveAttribute('data-fill', '#123456');
  });
});
