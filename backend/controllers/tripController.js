import Trip from "../models/Trip.js";
console.log("========================================");
console.log("RUNTIME TRIP SCHEMA CHECK");
console.log(
  "Hotels path instance:",
  Trip.schema.path("itinerary.hotels")?.instance
);
console.log(
  "Hotels caster:",
  Trip.schema.path("itinerary.hotels")?.caster
);
console.log(
  "Hotels caster instance:",
  Trip.schema.path("itinerary.hotels")?.caster?.instance
);
console.log(
  "Hotels caster schema:",
  Trip.schema.path("itinerary.hotels")?.caster?.schema
);
console.log("========================================");
import asyncHandler from "../middleware/asyncHandler.js";
import { generateItinerary } from "../utils/aiService.js";
import { generateTripPDF } from "../utils/pdfGenerator.js";

// @desc    Create a trip and generate AI itinerary
// @route   POST /api/trips
export const createTrip = asyncHandler(async (req, res) => {
  const {
    destination,
    country,
    startDate,
    endDate,
    budget,
    currency,
    travelers,
    travelType,
    interests,
    accommodation,
    transportation,
  } = req.body;

  // Generate itinerary using AI
  const aiResult = await generateItinerary({
    destination,
    country,
    startDate,
    endDate,
    budget,
    currency,
    travelers,
    travelType,
    interests,
    accommodation,
    transportation,
  });

  // Make sure the AI response has the expected structure
  const itinerary = {
  ...aiResult.itinerary,

  hotels: Array.isArray(aiResult.itinerary?.hotels)
    ? aiResult.itinerary.hotels.map((hotel) => ({
        name: String(hotel?.name || ""),
        type: String(hotel?.type || ""),
        priceRange: String(hotel?.priceRange || ""),
        notes: String(hotel?.notes || ""),
      }))
    : [],

  restaurants: Array.isArray(aiResult.itinerary?.restaurants)
    ? aiResult.itinerary.restaurants.map((restaurant) => ({
        name: String(restaurant?.name || ""),
        cuisine: String(restaurant?.cuisine || ""),
        priceRange: String(restaurant?.priceRange || ""),
      }))
    : [],

  emergencyContacts: Array.isArray(aiResult.itinerary?.emergencyContacts)
    ? aiResult.itinerary.emergencyContacts.map((contact) => ({
        service: String(contact?.service || ""),
        number: String(contact?.number || ""),
      }))
    : [],

  rawAIResponse: aiResult.rawText,
  aiProvider: aiResult.provider,
};

  // ---------------------------------------------------------
  // Normalize hotels
  // ---------------------------------------------------------
  // Trip.js expects hotels to be objects:
  //
  // hotels: [
  //   {
  //     name: String,
  //     type: String,
  //     priceRange: String,
  //     notes: String
  //   }
  // ]
  //
  // This prevents malformed AI output from causing a
  // Mongoose CastError.
  const hotels = Array.isArray(itinerary.hotels)
    ? itinerary.hotels
        .map((hotel) => {
          // If AI accidentally returns a string instead of an object,
          // convert it into the expected object structure.
          if (typeof hotel === "string") {
            return {
              name: hotel,
              type: "",
              priceRange: "",
              notes: "",
            };
          }

          if (!hotel || typeof hotel !== "object") {
            return null;
          }

          return {
            name: hotel.name ? String(hotel.name) : "",
            type: hotel.type ? String(hotel.type) : "",
            priceRange: hotel.priceRange
              ? String(hotel.priceRange)
              : "",
            notes: hotel.notes ? String(hotel.notes) : "",
          };
        })
        .filter((hotel) => hotel && hotel.name)
    : [];

  // ---------------------------------------------------------
  // Normalize restaurants
  // ---------------------------------------------------------
  const restaurants = Array.isArray(itinerary.restaurants)
    ? itinerary.restaurants
        .map((restaurant) => {
          if (typeof restaurant === "string") {
            return {
              name: restaurant,
              cuisine: "",
              priceRange: "",
            };
          }

          if (!restaurant || typeof restaurant !== "object") {
            return null;
          }

          return {
            name: restaurant.name
              ? String(restaurant.name)
              : "",
            cuisine: restaurant.cuisine
              ? String(restaurant.cuisine)
              : "",
            priceRange: restaurant.priceRange
              ? String(restaurant.priceRange)
              : "",
          };
        })
        .filter((restaurant) => restaurant && restaurant.name)
    : [];

  // ---------------------------------------------------------
  // Normalize arrays
  // ---------------------------------------------------------
  const normalizeStringArray = (value) => {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter((item) => item !== null && item !== undefined)
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        if (typeof item === "object") {
          return JSON.stringify(item);
        }

        return String(item);
      });
  };

  // ---------------------------------------------------------
  // Normalize emergency contacts
  // ---------------------------------------------------------
  const emergencyContacts = Array.isArray(
    itinerary.emergencyContacts
  )
    ? itinerary.emergencyContacts
        .map((contact) => {
          if (!contact || typeof contact !== "object") {
            return null;
          }

          return {
            service: contact.service
              ? String(contact.service)
              : "",
            number: contact.number
              ? String(contact.number)
              : "",
          };
        })
        .filter((contact) => contact)
    : [];

  // ---------------------------------------------------------
  // Normalize days
  // ---------------------------------------------------------
  const days = Array.isArray(itinerary.days)
    ? itinerary.days
        .map((day) => {
          if (!day || typeof day !== "object") {
            return null;
          }

          return {
            day: Number(day.day) || 0,
            date: day.date ? String(day.date) : "",
            morning: day.morning
              ? String(day.morning)
              : "",
            afternoon: day.afternoon
              ? String(day.afternoon)
              : "",
            evening: day.evening
              ? String(day.evening)
              : "",
            night: day.night
              ? String(day.night)
              : "",
            meals: {
              breakfast: day.meals?.breakfast
                ? String(day.meals.breakfast)
                : "",
              lunch: day.meals?.lunch
                ? String(day.meals.lunch)
                : "",
              dinner: day.meals?.dinner
                ? String(day.meals.dinner)
                : "",
            },
            estimatedCost: day.estimatedCost
              ? String(day.estimatedCost)
              : "",
          };
        })
        .filter((day) => day)
    : [];

  // ---------------------------------------------------------
  // Build clean itinerary
  // ---------------------------------------------------------
  const cleanItinerary = {
    summary: itinerary.summary
      ? String(itinerary.summary)
      : "",

    bestTimeToVisit: itinerary.bestTimeToVisit
      ? String(itinerary.bestTimeToVisit)
      : "",

    weatherOverview: itinerary.weatherOverview
      ? String(itinerary.weatherOverview)
      : "",

    days,

    hotels,

    restaurants,

    localFood: normalizeStringArray(
      itinerary.localFood
    ),

    touristAttractions: normalizeStringArray(
      itinerary.touristAttractions
    ),

    hiddenGems: normalizeStringArray(
      itinerary.hiddenGems
    ),

    packingChecklist: normalizeStringArray(
      itinerary.packingChecklist
    ),

    emergencyContacts,

    travelTips: normalizeStringArray(
      itinerary.travelTips
    ),

    budgetBreakdown: {
      accommodation:
        itinerary.budgetBreakdown?.accommodation
          ? String(
              itinerary.budgetBreakdown.accommodation
            )
          : "",

      food:
        itinerary.budgetBreakdown?.food
          ? String(itinerary.budgetBreakdown.food)
          : "",

      transportation:
        itinerary.budgetBreakdown?.transportation
          ? String(
              itinerary.budgetBreakdown.transportation
            )
          : "",

      activities:
        itinerary.budgetBreakdown?.activities
          ? String(
              itinerary.budgetBreakdown.activities
            )
          : "",

      misc:
        itinerary.budgetBreakdown?.misc
          ? String(itinerary.budgetBreakdown.misc)
          : "",

      total:
        itinerary.budgetBreakdown?.total
          ? String(itinerary.budgetBreakdown.total)
          : "",
    },

    alternativePlans: normalizeStringArray(
      itinerary.alternativePlans
    ),

    rawAIResponse: aiResult?.rawText || "",
    aiProvider: aiResult?.provider || "",
  };

  // ---------------------------------------------------------
  // Debug information
  // ---------------------------------------------------------
  console.log("========== ITINERARY ==========");
  console.log("Hotels:", JSON.stringify(hotels, null, 2));
  console.log(
    "First hotel:",
    hotels.length > 0 ? hotels[0] : "No hotels"
  );

  // ---------------------------------------------------------
  // Create trip
  // ---------------------------------------------------------
  const trip = await Trip.create({
    user: req.user._id,

    destination,
    country,

    startDate,
    endDate,

    budget,
    currency,

    travelers,
    travelType,

    interests,
    accommodation,
    transportation,

    itinerary: cleanItinerary,
  });

  res.status(201).json({
    success: true,
    trip,
  });
});

// @desc    Get all trips for logged-in user
// @route   GET /api/trips
export const getTrips = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    travelType,
    sort,
    page = 1,
    limit = 9,
  } = req.query;

  const query = {
    user: req.user._id,
  };

  if (search) {
    query.destination = {
      $regex: search,
      $options: "i",
    };
  }

  if (status) {
    query.status = status;
  }

  if (travelType) {
    query.travelType = travelType;
  }

  const sortMap = {
    newest: "-createdAt",
    oldest: "createdAt",
    budgetHigh: "-budget",
    budgetLow: "budget",
    startDate: "startDate",
  };

  const sortBy = sortMap[sort] || "-createdAt";

  const skip =
    (Number(page) - 1) * Number(limit);

  const [trips, total] = await Promise.all([
    Trip.find(query)
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit)),

    Trip.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: trips.length,
    total,
    page: Number(page),
    pages: Math.ceil(
      total / Number(limit)
    ),
    trips,
  });
});

// @desc    Get single trip
// @route   GET /api/trips/:id
export const getTrip = asyncHandler(
  async (req, res) => {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    res.status(200).json({
      success: true,
      trip,
    });
  }
);

// @desc    Update trip
// @route   PUT /api/trips/:id
export const updateTrip = asyncHandler(
  async (req, res) => {
    const existingTrip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!existingTrip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      trip,
    });
  }
);

// @desc    Delete trip
// @route   DELETE /api/trips/:id
export const deleteTrip = asyncHandler(
  async (req, res) => {
    const trip = await Trip.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Trip deleted",
    });
  }
);

// @desc    Duplicate a trip
// @route   POST /api/trips/:id/duplicate
export const duplicateTrip = asyncHandler(
  async (req, res) => {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).lean();

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    delete trip._id;
    delete trip.createdAt;
    delete trip.updatedAt;

    trip.destination = `${trip.destination} (Copy)`;

    const newTrip = await Trip.create(trip);

    res.status(201).json({
      success: true,
      trip: newTrip,
    });
  }
);

// @desc    Toggle bookmark
// @route   PUT /api/trips/:id/bookmark
export const toggleBookmark = asyncHandler(
  async (req, res) => {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    trip.bookmarked = !trip.bookmarked;

    await trip.save();

    res.status(200).json({
      success: true,
      trip,
    });
  }
);

// @desc    Get dashboard statistics
// @route   GET /api/trips/stats/summary
export const getStats = asyncHandler(
  async (req, res) => {
    const trips = await Trip.find({
      user: req.user._id,
    });

    const now = new Date();

    const upcoming = trips.filter(
      (trip) =>
        new Date(trip.startDate) > now
    );

    const past = trips.filter(
      (trip) =>
        new Date(trip.endDate) < now
    );

    const totalBudget = trips.reduce(
      (sum, trip) =>
        sum + (trip.budget || 0),
      0
    );

    const bookmarked = trips.filter(
      (trip) => trip.bookmarked
    );

    res.status(200).json({
      success: true,

      stats: {
        totalTrips: trips.length,
        upcomingTrips: upcoming.length,
        pastTrips: past.length,
        totalBudget,
        bookmarkedTrips: bookmarked.length,
      },

      recentTrips: trips
        .sort(
          (a, b) =>
            b.createdAt - a.createdAt
        )
        .slice(0, 5),

      upcomingTrips: upcoming.slice(0, 5),
    });
  }
);

// @desc    Download trip itinerary as PDF
// @route   GET /api/trips/:id/pdf
export const downloadTripPDF = asyncHandler(
  async (req, res) => {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    generateTripPDF(trip, res);
  }
);

// @desc    Export trip as JSON
// @route   GET /api/trips/:id/export
export const exportTripJSON = asyncHandler(
  async (req, res) => {
    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: "Trip not found",
      });
    }

    res.setHeader(
      "Content-Type",
      "application/json"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${trip.destination.replace(
        /\s+/g,
        "_"
      )}_trip.json"`
    );

    res.status(200).send(
      JSON.stringify(trip, null, 2)
    );
  }
);