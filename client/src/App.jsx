import { Routes, Route, Navigate, Link } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage.jsx";
import { RegisterPage } from "./pages/RegisterPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { ProfileSetup } from "./pages/ProfileSetup.jsx";
import { ProfileEdit } from "./pages/ProfileEdit.jsx";
import { PublicProfilePage } from "./pages/PublicProfilePage.jsx";
import { PrivateRoute } from "./components/PrivateRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";

export default function App() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar-left">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <span className="brand-text">
              <span className="brand-name">LiveQR</span>
              <span className="brand-tagline">Health profile</span>
            </span>
          </Link>
        </div>
        <nav className="navbar-right" aria-label="Main">
          {isAuthenticated ? (
            <>
              <span className="welcome">
                <span className="welcome-name">{user?.name}</span>
              </span>
              <button type="button" className="btn-nav-logout" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Sign in
              </Link>
              <Link to="/register" className="btn-nav-cta">
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="main">
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/p/:token" element={<PublicProfilePage />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile/setup"
            element={
              <PrivateRoute>
                <ProfileSetup />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile/edit"
            element={
              <PrivateRoute>
                <ProfileEdit />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <p>LiveQR — keep your emergency medical info accurate and easy to share.</p>
      </footer>
    </div>
  );
}
