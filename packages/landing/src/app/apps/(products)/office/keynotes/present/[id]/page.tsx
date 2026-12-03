import PresentPage from '@/app/apps/(products)/office/keynotes/present/[id]/PresentPage';

export function generateStaticParams() {
  return [{ id: 'new' }];
}

export default function Page() {
  return <PresentPage />;
}
