import mongoose from "mongoose";

const dayPlanSchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    morning: {
      type: String,
      default: "",
    },

    afternoon: {
      type: String,
      default: "",
    },

    evening: {
      type: String,
      default: "",
    },

    night: {
      type: String,
      default: "",
    },

    meals: {
      breakfast: {
        type: String,
        default: "",
      },

      lunch: {
        type: String,
        default: "",
      },

      dinner: {
        type: String,
        default: "",
      },
    },

    estimatedCost: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "",
    },

    type: {
      type: String,
      default: "",
    },

    priceRange: {
      type: String,
      default: "",
    },

    notes: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "",
    },

    cuisine: {
      type: String,
      default: "",
    },

    priceRange: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const emergencyContactSchema = new mongoose.Schema(
  {
    service: {
      type: String,
      default: "",
    },

    number: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const budgetBreakdownSchema = new mongoose.Schema(
  {
    accommodation: {
      type: String,
      default: "",
    },

    food: {
      type: String,
      default: "",
    },

    transportation: {
      type: String,
      default: "",
    },

    activities: {
      type: String,
      default: "",
    },

    misc: {
      type: String,
      default: "",
    },

    total: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    summary: {
      type: String,
      default: "",
    },

    bestTimeToVisit: {
      type: String,
      default: "",
    },

    weatherOverview: {
      type: String,
      default: "",
    },

    days: {
      type: [dayPlanSchema],
      default: [],
    },

    hotels: {
      type: [hotelSchema],
      default: [],
    },

    restaurants: {
      type: [restaurantSchema],
      default: [],
    },

    localFood: {
      type: [String],
      default: [],
    },

    touristAttractions: {
      type: [String],
      default: [],
    },

    hiddenGems: {
      type: [String],
      default: [],
    },

    packingChecklist: {
      type: [String],
      default: [],
    },

    emergencyContacts: {
      type: [emergencyContactSchema],
      default: [],
    },

    travelTips: {
      type: [String],
      default: [],
    },

    budgetBreakdown: {
      type: budgetBreakdownSchema,
      default: () => ({}),
    },

    alternativePlans: {
      type: [String],
      default: [],
    },

    rawAIResponse: {
      type: String,
      default: "",
    },

    aiProvider: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    destination: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      trim: true,
      default: "",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    budget: {
      type: Number,
      required: true,
    },

    currency: {
      type: String,
      default: "USD",
    },

    travelers: {
      type: Number,
      default: 1,
    },

    travelType: {
      type: String,
      enum: [
        "Solo",
        "Family",
        "Friends",
        "Business",
        "Honeymoon",
        "Adventure",
        "Luxury",
        "Backpacking",
      ],
      default: "Solo",
    },

    interests: {
      type: [String],
      default: [],
    },

    accommodation: {
      type: String,
      enum: [
        "Hostel",
        "Hotel",
        "Luxury",
        "Airbnb",
        "Resort",
        "Camping",
      ],
      default: "Hotel",
    },

    transportation: {
      type: String,
      enum: [
        "Flight",
        "Train",
        "Bus",
        "Car",
        "Walk",
      ],
      default: "Flight",
    },

    status: {
      type: String,
      enum: [
        "upcoming",
        "ongoing",
        "completed",
      ],
      default: "upcoming",
    },

    bookmarked: {
      type: Boolean,
      default: false,
    },

    coverImage: {
      type: String,
      default: "",
    },

    itinerary: {
      type: itinerarySchema,
      default: () => ({}),
    },
  },

  {
    timestamps: true,
  }
);

tripSchema.index({
  user: 1,
  destination: "text",
});

const Trip = mongoose.model("Trip", tripSchema);

export default Trip;