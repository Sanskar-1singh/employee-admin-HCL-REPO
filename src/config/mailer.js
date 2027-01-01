
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: "sanskarsingh812@gmail.com",
    pass: "nlay akij stqc xanr"
  }
});

module.exports = transporter;
