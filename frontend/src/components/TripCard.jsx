import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMapPin, FiCalendar, FiUsers, FiBookmark, FiCopy, FiTrash2 } from "react-icons/fi";

const TripCard = ({ trip, onDelete, onDuplicate, onToggleBookmark }) => {
  const dateRange = `${new Date(trip.startDate).toLocaleDateString()} - ${new Date(
    trip.endDate
  ).toLocaleDateString()}`;

  const statusColors = {
    upcoming: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    ongoing: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    completed: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="glass-card p-5 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-lg flex items-center gap-1">
            <FiMapPin className="text-primary-500" />
            {trip.destination}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{trip.country}</p>
        </div>
        <button
          onClick={() => onToggleBookmark(trip._id)}
          className={trip.bookmarked ? "text-yellow-500" : "text-gray-300 dark:text-gray-600"}
        >
          <FiBookmark fill={trip.bookmarked ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
        <span className="flex items-center gap-1">
          <FiCalendar /> {dateRange}
        </span>
        <span className="flex items-center gap-1">
          <FiUsers /> {trip.travelers}
        </span>
      </div>

      <span
        className={`w-fit px-2 py-0.5 rounded-full text-xs font-medium ${
          statusColors[trip.status] || statusColors.upcoming
        }`}
      >
        {trip.status}
      </span>

      <div className="flex items-center justify-between mt-2">
        <Link to={`/trips/${trip._id}`} className="btn-primary text-sm py-1.5 px-4">
          View Itinerary
        </Link>
        <div className="flex gap-2">
          <button
            onClick={() => onDuplicate(trip._id)}
            title="Duplicate"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
          >
            <FiCopy />
          </button>
          <button
            onClick={() => onDelete(trip._id)}
            title="Delete"
            className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default TripCard;
