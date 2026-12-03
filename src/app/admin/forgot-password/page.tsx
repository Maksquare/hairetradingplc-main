'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { useSiteLogo } from '@/components/providers/SiteBrandProvider';
import {
  MailIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SpinnerIcon,
  ArrowLeftIcon,
} from '@/components/icons/AppIcons';

export default function ForgotPasswordPage() {
  const { logoUrl, logoAlt } = useSiteLogo();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });

      if (error) {
        throw new Error(error.message);
      }

      setIsSent(true);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to send password reset link.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
        <div className="inline-flex items-center justify-center bg-white px-5 py-3 rounded-2xl border border-[#E2E8F0] shadow-sm mx-auto">
          <div className="relative h-12 w-17">
            <Image
              src={logoUrl}
              alt={logoAlt}
              fill
              sizes="68px"
              priority
              className="object-contain"
            />
          </div>
        </div>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-[#0B2149]">
          Reset Administrator Password
        </h1>
        <p className="text-xs text-[#475569]">
          Enter your registered administrator email to receive a secure recovery link.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 border border-[#E2E8F0] rounded-2xl shadow-xl space-y-6">
          {isSent ? (
            <div className="animate-modal-pop text-center space-y-4">
              <div className="animate-check-pop w-12 h-12 bg-[#0B2149] text-[#FBB040] rounded-full flex items-center justify-center mx-auto">
                <CheckCircleIcon className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#0B2149]">Check Your Inbox</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                If an administrator account exists for <strong>{email}</strong>, you will receive a secure password reset link via Supabase Auth.
              </p>
              <div className="pt-2">
                <Link
                  href="/admin/login"
                  className="text-xs font-semibold text-[#0B2149] hover:text-[#D94E1B] transition-colors"
                >
                  Return to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleReset} className="space-y-5">
              {errorMessage && (
                <div className="animate-modal-pop p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
                  <AlertCircleIcon className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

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

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold hover:bg-[#14356B] active:scale-[0.985] transition-all shadow-xs disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <SpinnerIcon className="w-4 h-4 text-[#FBB040]" />
                    <span>Sending Recovery Link...</span>
                  </>
                ) : (
                  <span>Send Recovery Email</span>
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/admin/login"
                  className="group inline-flex items-center gap-1.5 text-xs text-[#475569] hover:text-[#0B2149] font-medium transition-colors"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

