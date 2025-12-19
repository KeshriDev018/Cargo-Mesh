import PDFDocument from "pdfkit";

export const generateDealerAnalyticsPdf = (res, data) => {
  const doc = new PDFDocument({
    margin: 40,
    size: "A4",
  });

  // Headers
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=dealer-analytics-report.pdf"
  );

  doc.pipe(res);

  /* =======================
     HEADER
  ======================= */
  doc.fontSize(20).font("Helvetica-Bold").text("Dealer Analytics Report", {
    align: "center",
  });

  doc
    .moveDown(0.5)
    .fontSize(10)
    .font("Helvetica")
    .fillColor("gray")
    .text(`Generated on: ${new Date().toLocaleDateString()}`, {
      align: "center",
    });

  doc.moveDown(1);
  drawDivider(doc);

  /* =======================
     OVERVIEW SECTION
  ======================= */
  sectionTitle(doc, "Overview");

  keyValue(doc, "Total Trucks", data.trucksSummary.totalTrucks);
  keyValue(doc, "Total Bookings", data.bookingsSummary.totalBookings);

  doc.moveDown(0.5);
  drawDivider(doc);

  /* =======================
     PERFORMANCE SECTION
  ======================= */
  sectionTitle(doc, "Performance Metrics");

  keyValue(
    doc,
    "Estimated Revenue",
    `₹ ${formatNumber(data.performance.estimatedRevenue)}`
  );

  keyValue(doc, "Average Utilization", `${data.performance.avgUtilization}%`);

  doc.moveDown(1.5);

  /* =======================
     FOOTER
  ======================= */
  drawDivider(doc);

  doc
    .fontSize(9)
    .fillColor("gray")
    .text(
      "This report is system generated and intended for internal analytics purposes only.",
      {
        align: "center",
      }
    );

  doc.end();
};

/* =======================
   HELPERS
======================= */

const drawDivider = (doc) => {
  const y = doc.y;
  doc.strokeColor("#aaaaaa").lineWidth(1).moveTo(40, y).lineTo(555, y).stroke();
  doc.moveDown(1);
};

const sectionTitle = (doc, title) => {
  doc.fontSize(14).font("Helvetica-Bold").fillColor("black").text(title);
  doc.moveDown(0.5);
};

const keyValue = (doc, key, value) => {
  doc
    .fontSize(11)
    .font("Helvetica-Bold")
    .text(`${key}: `, { continued: true })
    .font("Helvetica")
    .text(value);
};

const formatNumber = (num) => {
  return Number(num).toLocaleString("en-IN");
};
