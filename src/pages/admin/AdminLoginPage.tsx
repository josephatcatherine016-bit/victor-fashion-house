import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { supabase, isSupabaseClientConfigured } from '../../lib/supabase';
import { OFFICIAL_LOGO_PATH } from '../../lib/defaults';
import { useSiteData } from '../../context/SiteDataContext';
import { usePageMeta } from '../../lib/usePageMeta';

export function AdminLoginPage() {
  const { configStatus, settings } = useSiteData();
  const navigate = useNavigate();

  usePageMeta('Admin Login', 'Authorized administrator login for Victor Fashion Empire.');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function checkExistingSession() {
      if (!supabase || !isSupabaseClientConfigured) {
        if (active) setCheckingSession(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        if (active) setCheckingSession(false);
        return;
      }

      try {
        const res = await fetch('/api/admin/verify', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok && active) {
          navigate('/admin/dashboard', { replace: true });
          return;
        }
      } catch {
        // Ignore network errors on initial check
      }
      if (active) setCheckingSession(false);
    }

    void checkExistingSession();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!supabase || !isSupabaseClientConfigured) {
      setError('Supabase authentication is not configured yet.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.session) {
        setError(signInError?.message || 'Invalid email or password.');
        return;
      }

      const verifyRes = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      });

      if (!verifyRes.ok) {
        await supabase.auth.signOut();
        const errPayload = await verifyRes.json().catch(() => ({}));
        setError(
          errPayload.error || 'Access denied. This account does not have administrator privileges.'
        );
        return;
      }

      navigate('/admin/dashboard', { replace: true });
    } catch {
      setError('Unable to verify administrator sign-in right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f6f2] text-[#0e0e0e] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-4">
          <Link to="/" className="inline-block bg-[#ffffff] px-4 py-2 border border-[#868686]">
            <img
              src={settings.logo_url || OFFICIAL_LOGO_PATH}
              alt="Victor Fashion Empire"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain mx-auto"
            />
          </Link>
          <h1 className="font-[family-name:var(--font-poppins)] text-2xl font-bold uppercase tracking-[0.091em] text-[#0e0e0e]">
            Administrator Portal
          </h1>
          <p className="text-[14px] text-[#868686]">
            Authorized access only. Sign in to manage collections, gallery, orders, and site
            content.
          </p>
        </div>

        <div className="bg-[#ffffff] border border-[#868686] rounded-none p-6 sm:p-[42px] space-y-6">
          {checkingSession ? (
            <div className="py-8 text-center text-[14px] text-[#868686]">
              Checking session...
            </div>
          ) : !isSupabaseClientConfigured || !configStatus.serverAdminReady ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#eee5d9] border border-[#868686] rounded-none flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#892500] shrink-0 mt-0.5" />
                <div className="space-y-2 text-[13px] text-[#0e0e0e]/85 leading-relaxed">
                  <p className="font-semibold text-[#0e0e0e]">
                    Supabase Configuration Required
                  </p>
                  <p>
                    To enable secure administrator authentication and database persistence, set
                    these environment variables and run{' '}
                    <code className="font-mono bg-[#ffffff] px-1 py-0.5">
                      supabase/schema.sql
                    </code>
                    :
                  </p>
                  <ul className="list-disc pl-4 font-mono text-[11px] space-y-0.5">
                    <li>VITE_SUPABASE_URL</li>
                    <li>VITE_SUPABASE_ANON_KEY</li>
                    <li>SUPABASE_SERVICE_ROLE_KEY</li>
                    <li>ADMIN_INITIAL_EMAIL</li>
                  </ul>
                </div>
              </div>
              <Link
                to="/"
                className="inline-flex items-center gap-2 font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] text-[#892500] hover:text-[#0e0e0e]"
              >
                <ArrowLeft className="w-4 h-4" />
                Return to Website
              </Link>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="p-3.5 bg-[#eee5d9] border border-[#892500] text-[#892500] text-[13px] rounded-none flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-1.5"
                >
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.15em] text-[#0e0e0e] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 bg-[#f9f6f2] border border-[#868686] rounded-none text-[14px] focus:outline-none focus:border-[#892500]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#0e0e0e] text-[#ffffff] font-[family-name:var(--font-raleway)] text-[12px] font-semibold uppercase tracking-[0.192em] rounded-none hover:bg-[#892500] disabled:opacity-60 transition-colors"
              >
                <Lock className="w-4 h-4" />
                {submitting ? 'Signing In...' : 'Sign In to Dashboard'}
              </button>

              <div className="pt-2 text-center">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 font-[family-name:var(--font-raleway)] text-[11px] font-semibold uppercase tracking-[0.15em] text-[#868686] hover:text-[#0e0e0e]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Website
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
