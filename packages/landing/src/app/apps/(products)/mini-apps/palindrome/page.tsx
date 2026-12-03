'use client';

import { useRouter } from 'next/navigation';
import { Palindrome } from '@/components/routes/apps/mini-apps/Palindrome';

const GamesTriviaPalindrome = () => {
  const router = useRouter();
  return <Palindrome onClose={() => router.push('/apps/mini-apps')} />;
};

export default GamesTriviaPalindrome;
