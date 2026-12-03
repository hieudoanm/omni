'use client';

import { useRouter } from 'next/navigation';
import { Pokedex } from '@/components/routes/apps/mini-apps/Pokedex';

const GamesTriviaPokedex = () => {
  const router = useRouter();
  return <Pokedex onClose={() => router.push('/apps/mini-apps')} />;
};

export default GamesTriviaPokedex;
