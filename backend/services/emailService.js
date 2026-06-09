const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html }) => {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    console.log(`\n========================================`);
    console.log(`[SMTP MOCK EMAIL SENT]`);
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${text}`);
    if (html) {
      console.log(`HTML:    (Visual template provided)`);
    }
    console.log(`========================================\n`);
    return { mock: true, messageId: 'mock-id-' + Date.now() };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Number(port) === 465,
      auth: { user, pass }
    });

    const info = await transporter.sendMail({
      from: `"Library Portal" <${user}>`,
      to,
      subject,
      text,
      html
    });

    console.log(`Real email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`Failed to send real email: ${error.message}`);
    // Log fallback instead of failing hard
    console.log(`Fallback logging email: To: ${to}, Sub: ${subject}, Body: ${text}`);
    return { error: true, message: error.message };
  }
};

module.exports = { sendEmail };
