import { Link } from 'react-router-dom';

/**
 * 404 page.
 *
 * Sends the user home rather than to a role-specific page: whoever lands here
 * may be signed out, or signed in as any of the three roles, so "/" (the role
 * chooser) is the only destination that is correct for all of them.
 */
function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="card max-w-md p-10 text-center">
        <h1 className="mb-4 text-6xl font-bold text-brand-600">404</h1>
        <p className="mb-2 text-lg font-semibold text-ink-900">Page not found</p>
        <p className="mb-8 text-sm text-ink-500">
          The page you're looking for doesn't exist or may have moved.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary inline-block">
            Back to home
          </Link>
          <Link to="/signin" className="btn-secondary inline-block">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
