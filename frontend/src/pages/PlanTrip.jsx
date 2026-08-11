import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { tripAPI } from "../services/api";

const TRAVEL_TYPES = ["Solo", "Family", "Friends", "Business", "Honeymoon", "Adventure", "Luxury", "Backpacking"];
const INTERESTS = ["Nature", "Mountains", "Food", "Shopping", "Historical", "Nightlife", "Museums", "Photography", "Sports", "Culture"];
const ACCOMMODATIONS = ["Hostel", "Hotel", "Luxury", "Airbnb", "Resort", "Camping"];
const TRANSPORT = ["Flight", "Train", "Bus", "Car", "Walk"];
const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD"];

const PlanTrip = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      travelType: "Solo",
      accommodation: "Hotel",
      transportation: "Flight",
      currency: "USD",
      travelers: 1,
      startDate: new Date(),
      endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  });

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const onSubmit = async (formData) => {
    if (selectedInterests.length === 0) {
      toast.warn("Please select at least one interest");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...formData,
        budget: Number(formData.budget),
        travelers: Number(formData.travelers),
        interests: selectedInterests,
      };
      const { data } = await tripAPI.create(payload);
      toast.success("Your AI itinerary is ready!");
      navigate(`/trips/${data.trip._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to generate itinerary. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1">Plan a New Trip</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
          Tell us your preferences and our AI will craft a personalized itinerary
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 sm:p-8 space-y-8">
          {/* Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Destination *</label>
              <input
                {...register("destination", { required: "Destination is required" })}
                placeholder="e.g. Bali, Indonesia"
                className="input-field"
              />
              {errors.destination && (
                <p className="text-red-500 text-xs mt-1">{errors.destination.message}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Country</label>
              <input {...register("country")} placeholder="e.g. Indonesia" className="input-field" />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Start Date *</label>
              <Controller
                control={control}
                name="startDate"
                render={({ field }) => (
                  <DatePicker
                    selected={field.value}
                    onChange={field.onChange}
                    className="input-field w-full"
                    minDate={new Date()}
                    dateFormat="yyyy-MM-dd"
                  />
                )}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">End Date *</label>
              <Controller
                control={control}
                name="endDate"
                render={({ field }) => (
                  <DatePicker
                    selected={field.value}
                    onChange={field.onChange}
                    className="input-field w-full"
                    minDate={new Date()}
                    dateFormat="yyyy-MM-dd"
                  />
                )}
              />
            </div>
          </div>

          {/* Budget / travelers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Budget *</label>
              <input
                type="number"
                {...register("budget", { required: "Budget is required", min: 1 })}
                placeholder="e.g. 2000"
                className="input-field"
              />
              {errors.budget && <p className="text-red-500 text-xs mt-1">{errors.budget.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Currency</label>
              <select {...register("currency")} className="input-field">
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Travelers</label>
              <input type="number" min="1" {...register("travelers")} className="input-field" />
            </div>
          </div>

          {/* Travel type */}
          <div>
            <label className="text-sm font-medium mb-2 block">Travel Type</label>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_TYPES.map((type) => (
                <label key={type} className="cursor-pointer">
                  <input type="radio" value={type} {...register("travelType")} className="peer hidden" />
                  <span className="px-4 py-1.5 rounded-full text-sm border border-gray-300 dark:border-gray-700 peer-checked:bg-primary-600 peer-checked:text-white peer-checked:border-primary-600 transition-colors">
                    {type}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div>
            <label className="text-sm font-medium mb-2 block">Interests *</label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
                    selectedInterests.includes(interest)
                      ? "bg-purple-600 text-white border-purple-600"
                      : "border-gray-300 dark:border-gray-700"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          {/* Accommodation / transport */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Accommodation Preference</label>
              <select {...register("accommodation")} className="input-field">
                {ACCOMMODATIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Transportation Preference</label>
              <select {...register("transportation")} className="input-field">
                {TRANSPORT.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "Generating your AI itinerary..." : "Generate Itinerary"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default PlanTrip;
