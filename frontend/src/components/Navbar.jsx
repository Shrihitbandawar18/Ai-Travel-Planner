import { Link, useNavigate } from "react-router-dom";
import { FiSun, FiMoon, FiLogOut, FiCompass, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0 px-6 py-3 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 font-bold text-lg text-primary-600 dark:text-primary-400">
        <FiCompass className="text-2xl" />
        AI Travel Planner
      </Link>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-full hover:bg-gray-200/50 dark:hover:bg-gray-800/50 transition-colors"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <FiSun className="text-yellow-400" /> : <FiMoon className="text-gray-600" />}
        </button>

        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="hidden sm:inline text-sm font-medium hover:text-primary-600 dark:hover:text-primary-400">
              Dashboard
            </Link>
            <Link to="/plan-trip" className="hidden sm:inline text-sm font-medium hover:text-primary-600 dark:hover:text-primary-400">
              Plan a Trip
            </Link>
            <Link to="/profile" className="flex items-center gap-1 text-sm font-medium hover:text-primary-600 dark:hover:text-primary-400">
              <FiUser /> {user?.name?.split(" ")[0]}
            </Link>
            <button onClick={handleLogout} className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500">
              <FiLogOut />
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-secondary text-sm py-1.5 px-4">
              Login
            </Link>
            <Link to="/register" className="btn-primary text-sm py-1.5 px-4">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
