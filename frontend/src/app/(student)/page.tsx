'use client';

import { useEffect, useState } from 'react';
import { Star, Shield, ShieldCheck, Sparkles } from 'lucide-react';
import { HomeSections } from '@/components/home-sections';
import { authApi } from '@/lib/api';
import { User } from '@/types/user';
import { useLanguage } from '@/context/language-context';

export default function StudentHome() {
  const { lang } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      setUser(JSON.parse(stored));
    } else {
      authApi.me().then(r => {
        setUser(r.data);
        localStorage.setItem('user', JSON.stringify(r.data));
      }).catch(() => {});
    }

    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting(lang === 'kk' ? 'Қайырлы таң' : 'Доброе утро');
    } else if (hour < 18) {
      setGreeting(lang === 'kk' ? 'Қайырлы күн' : 'Добрый день');
    } else {
      setGreeting(lang === 'kk' ? 'Қайырлы кеш' : 'Добрый вечер');
    }
  }, [lang]);

  return (
    <div className="space-y-6">
      {/* ─── 1. EXECUTIVE WELCOME & HERO BANNER ──────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-600 to-brand-800 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-8 bottom-0 opacity-15 pointer-events-none hidden sm:block">
          <Sparkles size={160} />
        </div>

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{greeting}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {user?.full_name || (lang === 'kk' ? 'Оқушы' : 'Ученик')}
          </h1>

          <p className="text-sm sm:text-base text-white/80 leading-relaxed font-normal">
            {lang === 'kk'
              ? 'Бұл — сенің қауіпсіз психологиялық кеңістігің. Қажет кезде көмек сұрап, өзіңе сенімділікті арттыр.'
              : 'Твой персональный кабинет психологической поддержки, тестов и полезных практик.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {user?.class_id && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-md text-xs font-semibold text-white">
                <Shield size={14} />
                <span>{user.class_id} {lang === 'kk' ? 'сынып' : 'класс'}</span>
              </div>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/30 backdrop-blur-md text-xs font-semibold text-emerald-100">
              <ShieldCheck size={14} className="text-emerald-300" />
              <span>{lang === 'kk' ? 'Құпия психологиялық қолдау' : 'Конфиденциальная психологическая поддержка'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 2. MAIN SECTIONS (2 columns on phone, as in the product sketch) ─── */}
      <HomeSections lang={lang === 'kk' ? 'kk' : 'ru'} />

      {/* ─── 3. POINTS & THOUGHT OF THE DAY ──────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-zinc-900/80 rounded-2xl p-4 sm:p-5 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <Star size={20} className="fill-amber-500 text-amber-500" aria-hidden />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
              {user?.points_balance || 0}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              {lang === 'kk' ? 'Жинақталған ұпай' : 'Баллов накоплено'}
            </div>
          </div>
        </div>

        <div className="sm:col-span-2 bg-gradient-to-br from-brand-500/10 via-indigo-500/10 to-purple-500/10 rounded-2xl p-4 sm:p-5 border border-brand-500/20 space-y-2">
          <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold text-xs">
            <Sparkles size={16} aria-hidden />
            <span>{lang === 'kk' ? 'Күннің психологиялық кеңесі' : 'Мысль дня'}</span>
          </div>
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed italic">
            {lang === 'kk'
              ? '«Қателік жасаудан қорықпа. Әрбір қиындық — сенің мықты әрі тәжірибелі болуыңа көмектесетін баспалдақ.»'
              : '«Ошибки — это естественная часть пути. Каждая сложная ситуация делает тебя мудрее и увереннее.»'}
          </p>
        </div>
      </div>
    </div>
  );
}

