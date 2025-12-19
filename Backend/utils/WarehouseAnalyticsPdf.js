import PDFDocument from "pdfkit";

export const generateWarehouseAnalyticsPdf = (res, data) => {
  const doc = new PDFDocument({
    margin: 40,
    size: "A4",
  });

  // Headers
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=warehouse-analytics-report.pdf"
  );

  doc.pipe(res);

  /* =======================
     HEADER
  ======================= */
  doc.fontSize(20).font("Helvetica-Bold").text("Warehouse Analytics Report", {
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
     SHIPMENT SUMMARY
  ======================= */
  sectionTitle(doc, "Shipment Summary");

  keyValue(doc, "Total Shipments", data.shipmentsSummary.totalShipments);

  keyValue(doc, "Delivered Shipments", data.bookingsSummary.delivered);

  doc.moveDown(0.5);
  drawDivider(doc);

  /* =======================
     PERFORMANCE METRICS
  ======================= */
  sectionTitle(doc, "Performance Metrics");

  keyValue(
    doc,
    "Average Delivery Time",
    `${data.bookingsSummary.avgDeliveryTime} hrs`
  );

  keyValue(
    doc,
    "Warehouse Utilization",
    `${data.bookingsSummary.warehouseUtilization}%`
  );

  doc.moveDown(0.5);
  drawDivider(doc);

  /* =======================
     SUSTAINABILITY & SAVINGS
  ======================= */
  sectionTitle(doc, "Sustainability & Savings");

  keyValue(
    doc,
    "CO₂ Saved",
    `${formatNumber(data.bookingsSummary.totalCO2Saved)} kg`
  );

  keyValue(
    doc,
    "Cost Saved",
    `₹ ${formatNumber(data.bookingsSummary.totalCostSaved)}`
  );

  doc.moveDown(1.5);

  /* =======================
     FOOTER
  ======================= */
  drawDivider(doc);

  doc
    .fontSize(9)
    .fillColor("gray")
    .text(
      "This report is system generated and intended for internal warehouse performance analysis.",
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
