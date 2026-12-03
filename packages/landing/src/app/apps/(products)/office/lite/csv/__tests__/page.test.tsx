import { render, screen } from '@testing-library/react';

vi.mock('@/components/routes/apps/office/csv/organisms/LiteSheet', () => ({
  __esModule: true,
  LiteSheet: () => <div data-testid='lite-csv'>LiteSheet</div>,
}));

import LiteSheetPage from '@/app/apps/(products)/office/lite/csv/page';
import { vi } from 'vitest';

describe('LiteSheetPage', () => {
  it('renders LiteSheet', () => {
    render(<LiteSheetPage />);
    expect(screen.getByTestId('lite-csv')).toBeInTheDocument();
  });
});
