import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendWelcomeEmail = async (name, email) => {
  try {
    await transporter.sendMail({
      from: `"Your App Name" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Welcome to Our Platform!",
      html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>Welcome, ${name}! 🎉</h2>
          <p>Your account has been successfully created.</p>
          <p>We're happy to have you onboard.</p>
          <h4>Tech Ai Assistant</h4>
        </div>
      `,
    });

    console.log("Welcome email sent successfully");
    return true;

  } catch (error) {
    console.error("Email sending failed:", error.message)
    throw error;
    // return false;
  }
};