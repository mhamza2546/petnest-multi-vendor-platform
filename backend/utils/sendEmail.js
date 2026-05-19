const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Check if real credentials exist
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        try {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            const mailOptions = {
                from: `"PetNest Support" <${process.env.EMAIL_USER}>`,
                to: options.email,
                subject: options.subject,
                html: options.html || `<p>${options.message}</p>`
            };

            await transporter.sendMail(mailOptions);
            return true;
        } catch (error) {
            console.error("❌ REAL EMAIL SEND FAILED:", error.message);
            // Fallback to mock if real fails or just return false
        }
    }

    // FYP MOCK EMAIL SERVICE FALLBACK
    console.log(`\n\n======================================================`);
    console.log(`🚀 [MOCK EMAIL SERVICE] EMAIL INTERCEPTED FOR DEMO 🚀`);
    console.log(`======================================================`);
    console.log(`📩 TO:      ${options.email}`);
    console.log(`📝 SUBJECT: ${options.subject}`);
    console.log(`\n🔑 CONTENT:\n`);
    const cleanContent = options.html ? options.html.replace(/<[^>]+>/g, '').trim() : options.message;
    console.log(cleanContent);
    console.log(`======================================================\n\n`);

    return Promise.resolve(true);
};

const sendOTPEmail = async (to, otp) => {
    const subject = 'Your PetNest Verification Code';
    const html = `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 15px; text-align: center;">
            <h2 style="color: #ff6b6b;">Welcome to PetNest! 🐾</h2>
            <p>Your verification code is:</p>
            <h1 style="letter-spacing: 10px; color: #2d2d3e; background: #f8f9fa; padding: 15px; display: inline-block; border-radius: 10px;">${otp}</h1>
            <p style="color: #777; font-size: 14px;">Valid for 10 minutes. Do not share this code.</p>
        </div>
    `;
    return await sendEmail({ email: to, subject, html });
};

module.exports = { sendEmail, sendOTPEmail };
