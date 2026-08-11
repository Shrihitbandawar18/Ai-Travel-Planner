import PDFDocument from "pdfkit";

export const generateTripPDF = (trip, res) => {
  const doc = new PDFDocument({ margin: 50, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${trip.destination.replace(/\s+/g, "_")}_itinerary.pdf"`
  );

  doc.pipe(res);

  // Header
  doc
    .fontSize(24)
    .fillColor("#4F46E5")
    .text(`Travel Itinerary: ${trip.destination}`, { align: "center" });
  doc.moveDown(0.5);
  doc
    .fontSize(11)
    .fillColor("#333")
    .text(
      `${new Date(trip.startDate).toDateString()} - ${new Date(trip.endDate).toDateString()}`,
      { align: "center" }
    );
  doc.moveDown(1);

  // Summary
  if (trip.itinerary?.summary) {
    doc.fontSize(14).fillColor("#000").text("Trip Summary", { underline: true });
    doc.fontSize(11).fillColor("#333").text(trip.itinerary.summary);
    doc.moveDown();
  }

  // Trip meta
  doc.fontSize(14).fillColor("#000").text("Trip Details", { underline: true });
  doc
    .fontSize(11)
    .fillColor("#333")
    .text(`Travelers: ${trip.travelers}`)
    .text(`Trip Type: ${trip.travelType}`)
    .text(`Budget: ${trip.budget} ${trip.currency}`)
    .text(`Accommodation: ${trip.accommodation}`)
    .text(`Transportation: ${trip.transportation}`);
  doc.moveDown();

  // Budget breakdown
  if (trip.itinerary?.budgetBreakdown) {
    doc.fontSize(14).fillColor("#000").text("Budget Breakdown", { underline: true });
    const b = trip.itinerary.budgetBreakdown;
    Object.entries(b).forEach(([key, val]) => {
      doc.fontSize(11).fillColor("#333").text(`${key}: ${val}`);
    });
    doc.moveDown();
  }

  // Daily plan
  if (trip.itinerary?.days?.length) {
    doc.fontSize(14).fillColor("#000").text("Daily Itinerary", { underline: true });
    doc.moveDown(0.3);
    trip.itinerary.days.forEach((day) => {
      doc
        .fontSize(12)
        .fillColor("#4F46E5")
        .text(`Day ${day.day} - ${day.date || ""}`);
      doc
        .fontSize(10)
        .fillColor("#333")
        .text(`Morning: ${day.morning || "-"}`)
        .text(`Afternoon: ${day.afternoon || "-"}`)
        .text(`Evening: ${day.evening || "-"}`)
        .text(`Night: ${day.night || "-"}`)
        .text(`Estimated Cost: ${day.estimatedCost || "-"}`);
      doc.moveDown(0.5);
    });
  }

  // Tourist attractions / hidden gems
  if (trip.itinerary?.touristAttractions?.length) {
    doc.fontSize(14).fillColor("#000").text("Tourist Attractions", { underline: true });
    doc.fontSize(10).fillColor("#333").list(trip.itinerary.touristAttractions);
    doc.moveDown();
  }

  if (trip.itinerary?.hiddenGems?.length) {
    doc.fontSize(14).fillColor("#000").text("Hidden Gems", { underline: true });
    doc.fontSize(10).fillColor("#333").list(trip.itinerary.hiddenGems);
    doc.moveDown();
  }

  // Packing checklist
  if (trip.itinerary?.packingChecklist?.length) {
    doc.fontSize(14).fillColor("#000").text("Packing Checklist", { underline: true });
    doc.fontSize(10).fillColor("#333").list(trip.itinerary.packingChecklist);
    doc.moveDown();
  }

  // Travel tips
  if (trip.itinerary?.travelTips?.length) {
    doc.fontSize(14).fillColor("#000").text("Travel Tips", { underline: true });
    doc.fontSize(10).fillColor("#333").list(trip.itinerary.travelTips);
    doc.moveDown();
  }

  // Emergency contacts
  if (trip.itinerary?.emergencyContacts?.length) {
    doc.fontSize(14).fillColor("#000").text("Emergency Contacts", { underline: true });
    trip.itinerary.emergencyContacts.forEach((c) => {
      doc.fontSize(10).fillColor("#333").text(`${c.service}: ${c.number}`);
    });
  }

  doc.end();
};
