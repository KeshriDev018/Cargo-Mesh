import nodemailer from "nodemailer";


export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // your new Gmail
        pass: process.env.EMAIL_PASS, // the app password
      },
    });

    await transporter.sendMail({
      from: `"Cargo Mesh" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
