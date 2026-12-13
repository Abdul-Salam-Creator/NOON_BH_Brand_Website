"use strict";

const nodemailer = require("nodemailer");
const Appointment = require("../models/Appointment");
const asyncHandler = require("../middleware/asyncHandler");

const TIMES = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
function bahrainDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bahrain", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  return `${parts.find((part) => part.type === "year").value}-${parts.find((part) => part.type === "month").value}-${parts.find((part) => part.type === "day").value}`;
}
function isBookableDate(value) {
  const date = new Date(`${value}T00:00:00.000Z`);
  const today = bahrainDate();
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value && value >= today;
}

function isFutureSlot(date, time) {
  if (date !== bahrainDate()) return true;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bahrain", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  }).formatToParts(new Date());
  const now = `${parts.find((part) => part.type === "hour").value}:${parts.find((part) => part.type === "minute").value}`;
  return time > now;
}

const getAvailability = asyncHandler(async (req, res) => {
  const date = req.query.date;
  if (!isBookableDate(date)) return res.status(400).json({ error: "Choose a valid date from today onwards." });
  const booked = await Appointment.find({ date }).select("time -_id").lean();
  res.json({ date, times: TIMES.filter((time) => isFutureSlot(date, time) && !booked.some((item) => item.time === time)) });
});

const createAppointment = asyncHandler(async (req, res) => {
  if (req.body.website) return res.status(202).json({ message: "Thank you. Your appointment request has been received." });
  if (!isBookableDate(req.body.date)) return res.status(400).json({ error: "Choose a valid date from today onwards." });
  if (!TIMES.includes(req.body.time)) return res.status(400).json({ error: "Choose an available appointment time." });
  if (!isFutureSlot(req.body.date, req.body.time)) return res.status(400).json({ error: "Choose a future appointment time." });

  let appointment;
  try {
    appointment = await Appointment.create({
      name: req.body.name, email: req.body.email, phone: req.body.phone,
      service: req.body.service, date: req.body.date, time: req.body.time, notes: req.body.notes || ""
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "That time was just booked. Please choose another available time." });
    throw error;
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.CONTACT_TO_EMAIL) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
    });
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO_EMAIL,
        replyTo: appointment.email,
        subject: `New NOON_BH appointment request: ${appointment.date} at ${appointment.time}`,
        text: `Name: ${appointment.name}\nEmail: ${appointment.email}\nPhone: ${appointment.phone}\nService: ${appointment.service}\nDate: ${appointment.date}\nTime: ${appointment.time} (Bahrain time)\nNotes: ${appointment.notes || "None"}`
      });
    } catch (error) {
      console.error("Appointment was stored, but email notification failed:", error.message);
    }
  }
  res.status(201).json({ message: "Your appointment request is booked. The NOON_BH team will contact you to confirm." });
});

const listAppointments = asyncHandler(async (req, res) => {
  const filter = req.query.date ? { date: req.query.date } : {};
  const appointments = await Appointment.find(filter).sort({ date: 1, time: 1 }).limit(200).lean();
  res.json({ appointments });
});

module.exports = { createAppointment, getAvailability, listAppointments };
