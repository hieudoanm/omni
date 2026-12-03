import { LiteMarkdownApp } from '@/components/routes/apps/office/md/organisms/LiteMarkdownApp';
import { saveNotes } from '@/lib/office/md/storage';
import { act, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';

let mockOnEditorChange: ((content: string) => void) | undefined;
let mockInitialDoc: string | undefined;

vi.mock('@/hooks/office/md/useCodeMirror', () => ({
  useCodeMirror: (options: { initialDoc?: string; onChange?: (content: string) => void }) => {
    mockOnEditorChange = options.onChange;
    mockInitialDoc = options.initialDoc;
    return {
      view: null,
      setDoc: vi.fn(),
      getDoc: () => '',
      focus: vi.fn(),
    };
  },
}));

vi.mock('@/hooks/office/md/useMarkdownRender', () => ({
  useMarkdownRender: (content: string) => ({
    html: `<p>${content}</p>`,
    isRendering: false,
  }),
}));

vi.mock('@/lib/office/md/storage', async () => {
  const actual =
    await vi.importActual<typeof import('@/lib/office/md/storage')>('@/lib/office/md/storage');
  return { ...actual, saveNotes: vi.fn() };
});

describe('LiteMarkdownApp', () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockOnEditorChange = undefined;
    mockInitialDoc = undefined;
    vi.clearAllMocks();
  });

  it('renders the editor and a live preview', () => {
    render(<LiteMarkdownApp />);
    expect(screen.getByTestId('editor')).toBeInTheDocument();
    expect(screen.getByTestId('markdown-preview')).toBeInTheDocument();
    expect(mockInitialDoc).toBe(screen.getByTestId('markdown-preview').textContent);
  });

  it('updates the preview as the editor changes', () => {
    render(<LiteMarkdownApp />);
    const preview = screen.getByTestId('markdown-preview');
    const onEditorChange = mockOnEditorChange;
    if (!onEditorChange) throw new Error('onChange not captured');
    act(() => onEditorChange('# Updated'));
    expect(preview).toHaveTextContent('# Updated');
  });
});
