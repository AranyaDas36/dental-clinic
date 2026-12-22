import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { ChangePasswordModal } from './ChangePasswordModal';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, login, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      if (user.mustChangePassword) {
        setShowChangePasswordModal(true);
      } else {
        navigate('/admin', { replace: true });
      }
    }
  }, [user, authLoading, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const admin = await login({ email, password });
      if (admin.mustChangePassword) {
        setShowChangePasswordModal(true);
      } else {
        navigate('/admin', { replace: true });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Invalid login credentials. Please try again.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePasswordSuccess() {
    setShowChangePasswordModal(false);
    navigate('/admin', { replace: true });
  }

  return (
    <main className="site admin-ui on-field grid min-h-screen content-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <img src="/favicon.svg" alt="" className="h-16 w-16 rounded-2xl ring-4 ring-white" />
        <h1 className="mt-6 text-3xl">Clinic CMS Dashboard</h1>
        <p className="mb-8 mt-4 text-lg">
          Sign in to manage the clinic&apos;s website, appointments, and reviews.
        </p>
        <div className="sheet">
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-base text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="field-label">Administrator Email</label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="form-control"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="field-label">Password</label>
              </div>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="form-control"
              />
            </div>

            <div className="pt-2">
              <button type="submit" disabled={isSubmitting} className="btn btn-solid w-full">
                {isSubmitting ? 'Signing in...' : 'Sign in to Dashboard'}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <Link to="/" className="text-link">
              Back to public website
            </Link>
          </div>
        </div>
      </div>

      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onSuccess={handlePasswordSuccess}
        isMandatory={true}
      />
    </main>
  );
}
