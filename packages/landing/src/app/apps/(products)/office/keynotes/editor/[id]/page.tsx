import EditorPage from '@/app/apps/(products)/office/keynotes/editor/[id]/EditorPage';

export function generateStaticParams() {
  return [{ id: 'new' }];
}

export default function Page() {
  return <EditorPage />;
}
