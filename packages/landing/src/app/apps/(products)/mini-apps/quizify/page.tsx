'use client';

import { useRouter } from 'next/navigation';
import { Quizify } from '@/components/routes/apps/mini-apps/Quizify';

const GamesTriviaQuizify = () => {
  const router = useRouter();
  return <Quizify onClose={() => router.push('/apps/mini-apps')} />;
};

export default GamesTriviaQuizify;
