"use strict";

const nodemailer = require("nodemailer");
const Contact = require("../models/Contact");
const asyncHandler = require("../middleware/asyncHandler");

const listContacts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const [contacts, total] = await Promise.all([
    Contact.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Contact.countDocuments()
  ]);
  res.json({ contacts, page, limit, total });
});

const createContact = asyncHandler(async (req, res) => {
  if (req.body.website) {
    return res.status(202).json({ message: "Thank you. Your message has been received." });
  }

  const contact = await Contact.create({
    name: req.body.name,
    email: req.body.email,
    message: req.body.message
  });

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.CONTACT_TO_EMAIL) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
    });
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO_EMAIL,
        replyTo: contact.email,
        subject: `NOON_BH enquiry from ${contact.name.replace(/[\r\n]/g, " ")}`,
        text: contact.message
      });
    } catch (error) {
      console.error("Contact message was stored, but email notification failed:", error.message);
    }
  }

  res.status(201).json({ message: "Thank you. Your message has been received." });
});

module.exports = { createContact, listContacts };
