const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();

const sendEmail = async (to, subject, html) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    });

    console.log(`✅ Email sent to: ${to} | Message ID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error('❌ Failed to send email:', err.message);
    throw new Error('Failed to send email');
  }
};

module.exports = sendEmail;
