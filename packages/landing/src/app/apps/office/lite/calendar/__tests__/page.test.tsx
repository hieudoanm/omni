import { render, screen } from '@testing-library/react';

vi.mock('@/components/office/calendar/organisms/LiteCalendar', () => ({
  LiteCalendar: () => <div data-testid='lite-calendar'>LiteCalendar</div>,
}));

import LiteCalendarPage from '@/app/apps/office/lite/calendar/page';
import { vi } from 'vitest';

describe('LiteCalendarPage', () => {
  it('renders LiteCalendar', () => {
    render(<LiteCalendarPage />);
    expect(screen.getByTestId('lite-calendar')).toBeInTheDocument();
  });
});
