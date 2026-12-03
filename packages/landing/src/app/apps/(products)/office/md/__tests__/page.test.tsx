import { render, screen } from '@testing-library/react';

vi.mock('@/components/routes/apps/office/md/organisms/MarkdownApp', () => ({
  __esModule: true,
  MarkdownApp: () => <div data-testid='md-vault'>MarkdownApp</div>,
}));

import MdPage from '@/app/apps/(products)/office/md/page';
import { vi } from 'vitest';

describe('MdPage', () => {
  it('renders MarkdownApp', () => {
    render(<MdPage />);
    expect(screen.getByTestId('md-vault')).toBeInTheDocument();
  });
});
