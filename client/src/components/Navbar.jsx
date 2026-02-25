import { Link, useLocation } from 'react-router-dom';

export function Navbar({ user, onLogin, onLogout, loading, onOpenGuide }) {
  const location = useLocation();

  return (
    <header className="bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:py-4">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sf-blue to-sf-blue-dark text-white flex items-center justify-center text-sm font-bold shadow-sm">
            PA
          </div>
          <div>
            <div className="text-xs font-semibold text-sf-blue uppercase tracking-[0.16em]">
              Pipe Auditor
            </div>
            <div className="text-sm md:text-base font-semibold text-gray-900">
              GitHub Actions Pipeline Security
            </div>
          </div>
        </div>
        <nav className="flex items-center gap-2 text-sm rounded-full bg-gray-50 px-1 py-1">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-full transition text-xs font-medium ${
              location.pathname === '/'
                ? 'bg-white text-sf-blue shadow-sm'
                : 'text-gray-600 hover:text-sf-blue hover:bg-white/70'
            }`}
          >
            Scanner
          </Link>
          <Link
            to="/history"
            className={`px-3 py-1.5 rounded-full transition text-xs font-medium ${
              location.pathname.startsWith('/history')
                ? 'bg-white text-sf-blue shadow-sm'
                : 'text-gray-600 hover:text-sf-blue hover:bg-white/70'
            }`}
          >
            Scan History
          </Link>
          <button
            type="button"
            onClick={onOpenGuide}
            className="px-3 py-1.5 rounded-full transition text-xs font-medium text-gray-600 hover:text-sf-blue hover:bg-white/70"
          >
            User Guide
          </button>
        </nav>
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="skeleton h-8 w-8 rounded-full" />
              <div className="skeleton h-3 w-24" />
            </div>
          ) : user ? (
            <>
              <div className="flex items-center gap-2">
                {user.avatarUrl && (
                  <img
                    src={user.avatarUrl}
                    alt={user.username}
                    className="h-8 w-8 rounded-full"
                  />
                )}
                <div className="text-sm text-gray-800">
                  <div className="font-semibold">{user.displayName || user.username}</div>
                  <div className="text-xs text-gray-500">@{user.username}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button type="button" onClick={onLogin} className="btn-primary text-xs">
                Login with GitHub
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

