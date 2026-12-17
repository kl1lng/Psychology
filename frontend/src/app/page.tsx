'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PrismaHero } from '@/components/ui/prisma-hero';
import { useAuth } from '@/context/auth-context';
import { useLanguage } from '@/context/language-context';
import { HomeSections } from '@/components/home-sections';

export default function HomePage() {
  const router = useRouter();
  const { role, isLoading } = useAuth();
  const { lang } = useLanguage();

  useEffect(() => {
    if (!isLoading) {
      if (role === 'admin') {
        router.replace('/admin/dashboard');
      } else if (role === 'teacher') {
        router.replace('/teacher/dashboard');
      } else if (role === 'psychologist') {
        router.replace('/dashboard');
      }
    }
  }, [role, isLoading, router]);

  return (
    <main className="min-h-screen bg-[#F9F8F6] dark:bg-black transition-colors duration-300">
      <PrismaHero />
      {role !== 'psychologist' && (
        <section className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
          <HomeSections lang={lang === 'kk' ? 'kk' : 'ru'} />
        </section>
      )}
    </main>
  );
}
