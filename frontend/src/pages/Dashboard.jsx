import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  FiMapPin,
  FiCalendar,
  FiDollarSign,
  FiBookmark,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import { tripAPI } from "../services/api";
import TripCard from "../components/TripCard";
import { GridSkeleton, StatCardSkeleton } from "../components/LoadingSkeleton";
import { useAuth } from "../context/AuthContext";

const StatCard = ({ icon: Icon, label, value, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-card p-5 flex items-center gap-4"
  >
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="text-xl text-white" />
    </div>
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, tripsRes] = await Promise.all([
        tripAPI.getStats(),
        tripAPI.getAll({ search, status: statusFilter, sort, page, limit: 9 }),
      ]);
      setStats(statsRes.data.stats);
      setTrips(tripsRes.data.trips);
      setPages(tripsRes.data.pages);
    } catch (err) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, sort, page]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this trip permanently?")) return;
    try {
      await tripAPI.delete(id);
      toast.success("Trip deleted");
      fetchDashboard();
    } catch {
      toast.error("Failed to delete trip");
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await tripAPI.duplicate(id);
      toast.success("Trip duplicated");
      fetchDashboard();
    } catch {
      toast.error("Failed to duplicate trip");
    }
  };

  const handleToggleBookmark = async (id) => {
    try {
      await tripAPI.toggleBookmark(id);
      fetchDashboard();
    } catch {
      toast.error("Failed to update bookmark");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Here's an overview of your travel plans
          </p>
        </div>
        <Link to="/plan-trip" className="btn-primary flex items-center gap-2 w-fit">
          <FiPlus /> Plan New Trip
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {loading || !stats ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon={FiMapPin} label="Total Trips" value={stats.totalTrips} color="bg-primary-500" />
            <StatCard icon={FiCalendar} label="Upcoming" value={stats.upcomingTrips} color="bg-pink-500" />
            <StatCard icon={FiDollarSign} label="Total Budget" value={stats.totalBudget} color="bg-green-500" />
            <StatCard icon={FiBookmark} label="Bookmarked" value={stats.bookmarkedTrips} color="bg-yellow-500" />
          </>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search trips by destination..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="input-field sm:w-48"
        >
          <option value="">All statuses</option>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field sm:w-48">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="budgetHigh">Budget: High to Low</option>
          <option value="budgetLow">Budget: Low to High</option>
          <option value="startDate">Start Date</option>
        </select>
      </div>

      {/* Trip grid */}
      {loading ? (
        <GridSkeleton count={6} />
      ) : trips.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            No trips yet. Start planning your first adventure!
          </p>
          <Link to="/plan-trip" className="btn-primary w-fit mx-auto">
            Plan a Trip
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => (
            <TripCard
              key={trip._id}
              trip={trip}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onToggleBookmark={handleToggleBookmark}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-lg text-sm font-medium ${
                page === i + 1
                  ? "bg-primary-600 text-white"
                  : "bg-white/70 dark:bg-gray-800/70 text-gray-600 dark:text-gray-300"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
