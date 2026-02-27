const express = require("express");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const { requireAuth } = require("./_auth");
const { requireClinic } = require("./_clinic");

const router = express.Router();

function streamPdf(res, fileName, build) {
  const doc = new PDFDocument({ size: "LETTER", margin: 40 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${fileName.replace(/[^a-zA-Z0-9._-]+/g, "_")}"`
  );

  doc.pipe(res);
  build(doc);
  doc.end();
}

function addHeader(doc, { clinicName }) {
  const logoPath = path.resolve(__dirname, "..", "assets", "logooptaria.png");
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 40, 38, { width: 48, height: 48 });
  }

  doc
    .fontSize(18)
    .fillColor("#0e1434")
    .text("OPTARIA", 100, 42, { continued: false });

  doc
    .fontSize(10)
    .fillColor("#42566e")
    .text(clinicName || "", 100, 64);

  doc
    .moveTo(40, 96)
    .lineTo(572, 96)
    .lineWidth(1)
    .strokeColor("#c8d9e6")
    .stroke();
}

router.get("/order/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();

  const { data: order, error } = await supabase
    .from("orders")
    .select("*, patients(full_name,phone,email)")
    .eq("id", id)
    .eq("clinic_id", req.clinic.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }
  if (!order) return res.status(404).json({ error: "Order not found" });

  const fileName = `optaria-orden-${order.id}.pdf`;

  return streamPdf(res, fileName, (doc) => {
    addHeader(doc, { clinicName: req.clinic.name });

    doc
      .fontSize(16)
      .fillColor("#0e1434")
      .text("Orden de trabajo", 40, 112);

    doc
      .fontSize(10)
      .fillColor("#42566e")
      .text(`ID: ${order.id}`, 40, 134)
      .text(`Estado: ${order.status}`, 40, 148)
      .text(`Fecha: ${new Date(order.created_at).toLocaleString("es-MX")}`, 40, 162);

    const patientName = order.patients?.full_name || "—";
    doc
      .fontSize(12)
      .fillColor("#0e1434")
      .text("Paciente", 40, 190);
    doc
      .fontSize(10)
      .fillColor("#42566e")
      .text(patientName, 40, 206)
      .text(order.patients?.phone ? `Tel: ${order.patients.phone}` : "", 40, 220)
      .text(order.patients?.email ? `Email: ${order.patients.email}` : "", 40, 234);

    doc
      .fontSize(12)
      .fillColor("#0e1434")
      .text("Trabajo", 40, 270);
    doc
      .fontSize(10)
      .fillColor("#42566e")
      .text(`Tipo: ${order.work_type}`, 40, 286)
      .text(order.due_date ? `Entrega: ${order.due_date}` : "Entrega: —", 40, 300)
      .text(
        order.total !== null && order.total !== undefined
          ? `Total: $${Number(order.total).toLocaleString("es-MX")}`
          : "Total: —",
        40,
        314
      );

    if (order.notes) {
      doc
        .fontSize(12)
        .fillColor("#0e1434")
        .text("Notas", 40, 350);
      doc
        .fontSize(10)
        .fillColor("#42566e")
        .text(String(order.notes), 40, 366, { width: 520 });
    }

    doc
      .fontSize(9)
      .fillColor("#42566e")
      .text("Documento generado por OPTARIA", 40, 740);
  });
});

router.get("/patient/:id", requireAuth, requireClinic, async (req, res) => {
  const supabase = req.app.locals.supabase;
  const id = String(req.params.id || "").trim();

  const { data: patient, error } = await supabase
    .from("patients")
    .select("*")
    .eq("id", id)
    .eq("clinic_id", req.clinic.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: "DB error" });
  }
  if (!patient) return res.status(404).json({ error: "Patient not found" });

  const fileName = `optaria-expediente-${patient.full_name}.pdf`;

  return streamPdf(res, fileName, (doc) => {
    addHeader(doc, { clinicName: req.clinic.name });

    doc
      .fontSize(16)
      .fillColor("#0e1434")
      .text("Expediente clínico", 40, 112);

    doc
      .fontSize(12)
      .fillColor("#0e1434")
      .text("Datos del paciente", 40, 150);

    doc
      .fontSize(10)
      .fillColor("#42566e")
      .text(`Nombre: ${patient.full_name}`, 40, 168)
      .text(patient.phone ? `Tel: ${patient.phone}` : "Tel: —", 40, 182)
      .text(patient.email ? `Email: ${patient.email}` : "Email: —", 40, 196)
      .text(patient.birth_date ? `Nacimiento: ${patient.birth_date}` : "Nacimiento: —", 40, 210)
      .text(`Estatus: ${patient.status}`, 40, 224);

    doc
      .fontSize(9)
      .fillColor("#42566e")
      .text("Documento generado por OPTARIA", 40, 740);
  });
});

module.exports = router;

