import { render, screen } from '@testing-library/react';

vi.mock('@/components/routes/apps/office/calendar/organisms/CalendarApp', () => ({
  CalendarApp: () => <div data-testid='calendar-app'>CalendarApp</div>,
}));

import CalendarPage from '@/app/apps/(products)/office/calendar/page';
import { vi } from 'vitest';

describe('CalendarPage', () => {
  it('renders CalendarApp', () => {
    render(<CalendarPage />);
    expect(screen.getByTestId('calendar-app')).toBeInTheDocument();
  });
});
