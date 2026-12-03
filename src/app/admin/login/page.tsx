'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { useSiteLogo } from '@/components/providers/SiteBrandProvider';
import {
  ShieldCheckIcon,
  LockKeyIcon,
  MailIcon,
  AlertCircleIcon,
  SpinnerIcon,
  ArrowRightIcon,
} from '@/components/icons/AppIcons';

export default function AdminLoginPage() {
  const { logoUrl, logoAlt } = useSiteLogo();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error(error.message || 'Invalid administrator credentials.');
      }

      // Navigate cleanly and refresh server components to pick up session cookies
      router.replace('/admin');
      router.refresh();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Authentication failed. Please verify credentials.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
        {/* Official Brand Logo */}
        <div className="inline-flex items-center justify-center bg-white px-5 py-3 rounded-2xl border border-[#E2E8F0] shadow-sm mx-auto">
          <div className="relative h-14 w-20">
            <Image
              src={logoUrl}
              alt={logoAlt}
              fill
              sizes="80px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-[#0B2149]">
            Haire Trading PLC
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B] mt-1">
            Secure Administrator Portal
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 border border-[#E2E8F0] rounded-2xl shadow-xl space-y-6">
          {errorMessage && (
            <div className="animate-modal-pop p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
              <AlertCircleIcon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
                Administrator Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@hairetrading.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
                />
                <MailIcon className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                  Password
                </label>
                <Link
                  href="/admin/forgot-password"
                  className="text-xs font-medium text-[#D94E1B] hover:text-[#0B2149] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type="password"
                  id="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
                />
                <LockKeyIcon className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold hover:bg-[#14356B] active:scale-[0.985] active:bg-[#071633] transition-all shadow-xs disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <SpinnerIcon className="w-4 h-4 text-[#FBB040]" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRightIcon className="w-4 h-4 text-[#FBB040]" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
            <div className="flex items-center gap-1.5">
              <ShieldCheckIcon className="w-4 h-4 text-[#2563EB]" />
              <span>Protected by Supabase Auth</span>
            </div>
            <Link href="/" className="hover:text-[#0B2149] font-medium transition-colors">
              Return to Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

