import type { Metadata } from 'next';
import { CallToAction } from '@/components/organisms/landing/CallToAction';
import { Features } from '@/components/organisms/landing/Features';
import { Footer } from '@/components/organisms/landing/Footer';
import { Header } from '@/components/organisms/landing/Header';
import { Hero } from '@/components/organisms/landing/Hero';

export const metadata: Metadata = {
  title: { absolute: 'omni — a mini-apps collection' },
  description:
    'Browser mini-apps, an office suite, and a Rust CLI — everyday tools gathered in one local-first collection.',
};

const Page = () => {
  return (
    <div className='bg-background text-base-content h-screen overflow-y-auto'>
      <Header />
      <main>
        <Hero />
        <Features />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
};

export default Page;
