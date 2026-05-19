const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (to, subject, text, html) => {
    try {
        const mailOptions = {
            from: `"PetNest Team" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        return true;
    } catch (error) {
        console.error('Email send error:', error);
        return false;
    }
};

const sendOTPEmail = async (to, otp) => {
    const subject = 'Your PetNest Verification Code';
    const html = `
        <div style="font-family: 'Outfit', sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 15px;">
            <h2 style="color: #ff6b6b; text-align: center;">Welcome to PetNest! 🐾</h2>
            <p style="font-size: 16px; color: #333;">Thank you for joining our community. To complete your registration, please use the following One-Time Password (OTP):</p>
            <div style="background: #f8f9fa; padding: 20px; text-align: center; border-radius: 10px; margin: 20px 0;">
                <h1 style="letter-spacing: 10px; color: #2d2d3e; margin: 0;">${otp}</h1>
            </div>
            <p style="font-size: 14px; color: #777;">This code is valid for 10 minutes. Please do not share this code with anyone.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #aaa; text-align: center;">© 2024 PetNest Marketplace. All rights reserved.</p>
        </div>
    `;
    return await sendEmail(to, subject, `Your OTP is: ${otp}`, html);
};

module.exports = { sendEmail, sendOTPEmail };
