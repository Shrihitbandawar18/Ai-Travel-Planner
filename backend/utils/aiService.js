/**
 * AI Service
 *
 * Generates a structured travel itinerary using Google Gemini
 * as the primary provider and Groq as fallback.
 */

const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-flash-latest";

const GROQ_MODEL =
  process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

// ============================================================
// BUILD PROMPT
// ============================================================

const buildPrompt = (trip) => {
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
  } = trip;

  const days =
    Math.max(
      1,
      Math.ceil(
        (new Date(endDate) -
          new Date(startDate)) /
          (1000 * 60 * 60 * 24)
      ) + 1
    );

  return `
You are an expert travel planner with deep local knowledge of destinations worldwide.

Generate a complete, realistic and highly personalized travel itinerary.

IMPORTANT:
Return ONLY valid JSON.
Do NOT return markdown.
Do NOT use code fences.
Do NOT use JavaScript expressions.
Do NOT concatenate strings.
Do NOT write values such as:
"name: 'Hotel'"
Instead use proper JSON:
{"name":"Hotel"}

TRIP DETAILS:

Destination: ${destination}${country ? `, ${country}` : ""}
Travel dates: ${startDate} to ${endDate}
Number of travelers: ${travelers}
Trip type: ${travelType}
Budget: ${budget} ${currency} total
Interests: ${
    Array.isArray(interests)
      ? interests.join(", ")
      : interests || ""
  }
Accommodation preference: ${accommodation}
Transportation preference: ${transportation}

Return exactly this JSON structure:

{
  "summary": "string",
  "bestTimeToVisit": "string",
  "weatherOverview": "string",

  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "morning": "string",
      "afternoon": "string",
      "evening": "string",
      "night": "string",
      "meals": {
        "breakfast": "string",
        "lunch": "string",
        "dinner": "string"
      },
      "estimatedCost": "string"
    }
  ],

  "hotels": [
    {
      "name": "string",
      "type": "string",
      "priceRange": "string",
      "notes": "string"
    }
  ],

  "restaurants": [
    {
      "name": "string",
      "cuisine": "string",
      "priceRange": "string"
    }
  ],

  "localFood": ["string"],
  "touristAttractions": ["string"],
  "hiddenGems": ["string"],
  "packingChecklist": ["string"],

  "emergencyContacts": [
    {
      "service": "string",
      "number": "string"
    }
  ],

  "travelTips": ["string"],

  "budgetBreakdown": {
    "accommodation": "string",
    "food": "string",
    "transportation": "string",
    "activities": "string",
    "misc": "string",
    "total": "string"
  },

  "alternativePlans": ["string"]
}

RULES:

1. Generate exactly ${days} objects in days.
2. Every hotel MUST be a JSON object.
3. Every restaurant MUST be a JSON object.
4. Every emergency contact MUST be a JSON object.
5. Never return hotel objects as strings.
6. Never return JavaScript-style objects.
7. Never use single quotes for JSON.
8. Keep the budget realistic.
9. Recommend real places whenever possible.
10. Return parseable JSON only.
`;
};

// ============================================================
// EXTRACT JSON
// ============================================================

const extractJson = (text) => {
  if (!text) {
    throw new Error("Empty AI response");
  }

  let cleaned = String(text).trim();

  // Remove markdown fences
  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (
    firstBrace === -1 ||
    lastBrace === -1 ||
    lastBrace <= firstBrace
  ) {
    throw new Error(
      "No JSON object found in AI response"
    );
  }

  const jsonString = cleaned.slice(
    firstBrace,
    lastBrace + 1
  );

  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error(
      "JSON parsing failed."
    );

    console.error(
      "Raw AI response:",
      cleaned
    );

    throw new Error(
      `Invalid JSON returned by AI: ${error.message}`
    );
  }
};

// ============================================================
// CLEAN STRING
// ============================================================

const cleanString = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value)
    .replace(/^["']+|["']+$/g, "")
    .trim();
};

// ============================================================
// CONVERT POSSIBLE OBJECT STRING
// ============================================================

const parseObjectString = (value) => {
  if (
    typeof value === "object" &&
    value !== null
  ) {
    return value;
  }

  if (typeof value !== "string") {
    return {
      name: cleanString(value),
    };
  }

  let text = value.trim();

  // Remove surrounding quotes
  text = text
    .replace(/^"+|"+$/g, "")
    .trim();

  // Handle strings containing escaped newlines
  text = text
    .replace(/\\n/g, "\n")
    .replace(/\\"/g, '"');

  // Try JSON
  try {
    return JSON.parse(text);
  } catch {}

  // Remove JavaScript concatenation fragments
  text = text
    .replace(/'\s*\+\s*'/g, "")
    .replace(/"\s*\+\s*"/g, "")
    .replace(/\{\s*['"]\s*\+\s*['"]/g, "{")
    .replace(/['"]\s*\+\s*\}/g, "}");

  // Try JSON again
  try {
    return JSON.parse(text);
  } catch {}

  // Extract common hotel fields
  const nameMatch = text.match(
    /["']?name["']?\s*:\s*["']([^"']+)["']/i
  );

  const typeMatch = text.match(
    /["']?type["']?\s*:\s*["']([^"']+)["']/i
  );

  const priceMatch = text.match(
    /["']?priceRange["']?\s*:\s*["']([^"']+)["']/i
  );

  const notesMatch = text.match(
    /["']?notes["']?\s*:\s*["']([^"']+)["']/i
  );

  if (
    nameMatch ||
    typeMatch ||
    priceMatch ||
    notesMatch
  ) {
    return {
      name: nameMatch
        ? nameMatch[1]
        : "",

      type: typeMatch
        ? typeMatch[1]
        : "",

      priceRange: priceMatch
        ? priceMatch[1]
        : "",

      notes: notesMatch
        ? notesMatch[1]
        : "",
    };
  }

  return {
    name: cleanString(value),
  };
};

// ============================================================
// NORMALIZE ARRAY
// ============================================================

const normalizeObjectArray = (
  value
) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      return parseObjectString(item);
    })
    .filter(Boolean);
};

// ============================================================
// NORMALIZE STRING ARRAY
// ============================================================

const normalizeStringArray = (
  value
) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => {
    if (
      typeof item === "object" &&
      item !== null
    ) {
      return JSON.stringify(item);
    }

    return cleanString(item);
  });
};

// ============================================================
// NORMALIZE ITINERARY
// ============================================================

const normalizeItinerary = (
  data
) => {
  if (
    !data ||
    typeof data !== "object"
  ) {
    throw new Error(
      "AI returned invalid itinerary data"
    );
  }

  const normalized = {
    ...data,
  };

  normalized.days = Array.isArray(
    data.days
  )
    ? data.days
    : [];

  normalized.hotels =
    normalizeObjectArray(
      data.hotels
    );

  normalized.restaurants =
    normalizeObjectArray(
      data.restaurants
    );

  normalized.emergencyContacts =
    normalizeObjectArray(
      data.emergencyContacts
    );

  normalized.localFood =
    normalizeStringArray(
      data.localFood
    );

  normalized.touristAttractions =
    normalizeStringArray(
      data.touristAttractions
    );

  normalized.hiddenGems =
    normalizeStringArray(
      data.hiddenGems
    );

  normalized.packingChecklist =
    normalizeStringArray(
      data.packingChecklist
    );

  normalized.travelTips =
    normalizeStringArray(
      data.travelTips
    );

  normalized.alternativePlans =
    normalizeStringArray(
      data.alternativePlans
    );

  return normalized;
};

// ============================================================
// GEMINI
// ============================================================

const callGemini = async (
  prompt
) => {
  const apiKey =
    process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY not configured"
    );
  }

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(
    url,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],

        generationConfig: {
          temperature: 0.7,
          responseMimeType:
            "application/json",
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Gemini API error (${response.status}): ${errorText}`
    );
  }

  const data =
    await response.json();

  const text =
    data?.candidates?.[0]
      ?.content?.parts?.[0]
      ?.text;

  if (!text) {
    throw new Error(
      "Gemini returned an empty response"
    );
  }

  return {
    text,
    raw: data,
  };
};

// ============================================================
// GROQ
// ============================================================

const callGroq = async (
  prompt
) => {
  const apiKey =
    process.env.GROQ_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY not configured"
    );
  }

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",

        Authorization:
          `Bearer ${apiKey}`,
      },

      body: JSON.stringify({
        model: GROQ_MODEL,

        messages: [
          {
            role: "system",
            content:
              "You are a travel planning assistant. Return ONLY valid JSON. Never return markdown or JavaScript objects.",
          },

          {
            role: "user",
            content: prompt,
          },
        ],

        temperature: 0.7,

        response_format: {
          type: "json_object",
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Groq API error (${response.status}): ${errorText}`
    );
  }

  const data =
    await response.json();

  const text =
    data?.choices?.[0]
      ?.message?.content;

  if (!text) {
    throw new Error(
      "Groq returned an empty response"
    );
  }

  return {
    text,
    raw: data,
  };
};

// ============================================================
// MAIN
// ============================================================

export const generateItinerary =
  async (tripDetails) => {
    const prompt =
      buildPrompt(tripDetails);

    let geminiError;

    // Gemini first
    try {
      console.log(
        "[AI] Trying Gemini..."
      );

      const { text } =
        await callGemini(prompt);

      const parsed =
        extractJson(text);

      const itinerary =
        normalizeItinerary(
          parsed
        );

      console.log(
        "[AI] Gemini succeeded"
      );

      console.log(
        "[AI] Hotels:",
        JSON.stringify(
          itinerary.hotels,
          null,
          2
        )
      );

      return {
        itinerary,
        provider: "gemini",
        rawText: text,
      };
    } catch (error) {
      geminiError = error;

      console.warn(
        `[AI] Gemini failed: ${error.message}`
      );

      console.warn(
        "[AI] Falling back to Groq..."
      );
    }

    // Groq fallback
    try {
      const { text } =
        await callGroq(prompt);

      const parsed =
        extractJson(text);

      const itinerary =
        normalizeItinerary(
          parsed
        );

      console.log(
        "[AI] Groq succeeded"
      );

      console.log(
        "[AI] Hotels:",
        JSON.stringify(
          itinerary.hotels,
          null,
          2
        )
      );

      return {
        itinerary,
        provider: "groq",
        rawText: text,
      };
    } catch (error) {
      console.error(
        `[AI] Groq failed: ${error.message}`
      );

      throw new Error(
        `AI itinerary generation failed. Gemini: ${
          geminiError?.message || "unknown error"
        }. Groq: ${error.message}`
      );
    }
  };