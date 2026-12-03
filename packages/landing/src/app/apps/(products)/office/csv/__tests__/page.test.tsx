import { render, screen } from '@testing-library/react';

vi.mock('@/components/routes/apps/office/csv/organisms/Sheet', () => ({
  __esModule: true,
  Sheet: () => <div data-testid='csv-editor'>Editor</div>,
}));

import SheetPage from '@/app/apps/(products)/office/csv/page';
import { vi } from 'vitest';

describe('SheetPage', () => {
  it('renders Editor', () => {
    render(<SheetPage />);
    expect(screen.getByTestId('csv-editor')).toBeInTheDocument();
  });
});
