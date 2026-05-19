const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendEmail, sendOTPEmail } = require('../utils/emailService');

// SIGNUP
const register = async (req, res) => {
    try {
        const { name, email, password, role, storeName } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: "Name, email, and password are required" });

        const userRole = role === 'admin' || role === 'vendor' ? role : 'customer';

        if (userRole === 'vendor' && !storeName) {
            return res.status(400).json({ message: "Store name is required for vendor registration" });
        }

        // Check if user exists
        const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ message: "User already exists with this email" });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Generate OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60000); // 10 minutes from now

        // Set status based on role
        const initialStatus = userRole === 'vendor' ? 'pending' : 'active';

        // Insert user (is_verified = TRUE to bypass OTP for local testing)
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password, role, status, is_verified, otp_code, otp_expiry) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, userRole, initialStatus, true, otpCode, otpExpiry]
        );
        const userId = result.insertId;

        // Send OTP Email (Disabled for local testing to prevent errors)
        // await sendOTPEmail(email, otpCode);

        // Create store if vendor
        if (userRole === 'vendor') {
            await pool.query(
                'INSERT INTO stores (vendor_id, store_name) VALUES (?, ?)',
                [userId, storeName]
            );
        }

        const message = 'Registration successful!';
        res.status(201).json({ message, userId, email, role: userRole, otpBypassed: true });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// VERIFY OTP
const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required" });

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(404).json({ message: "User not found" });

        const user = users[0];

        // Check if OTP matches and not expired
        if (user.otp_code !== otp || new Date() > new Date(user.otp_expiry)) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        // Verify user
        await pool.query('UPDATE users SET is_verified = TRUE, otp_code = NULL, otp_expiry = NULL WHERE id = ?', [user.id]);

        res.json({ message: "Account verified successfully! You can now login." });
    } catch (error) {
        console.error("OTP Verification error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: "All fields are required" });

        // Check user
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(400).json({ message: "Invalid credentials" });

        const user = users[0];

        // Valid password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ message: "Invalid credentials" });

        // Temporary: allow login without OTP/email verification.
        // Keep this bypass only for local development/testing.

        // Check vendor approval status
        if (user.role === 'vendor') {
            if (user.status === 'pending') {
                return res.status(403).json({ message: "Your vendor account is pending admin approval. Please wait for approval before logging in." });
            }
            if (user.status === 'rejected') {
                return res.status(403).json({ message: "Your vendor account has been rejected by admin. Please contact support." });
            }
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'fallback_secret_for_fyp_petly',
            { expiresIn: '1d' }
        );

        // Async dispatch of login alert (fire and forget)
        sendEmail(
            user.email,
            'Security Alert: New Login to PetNest',
            `New login detected for your PetNest ${user.role} account.`,
            `
                <div style="font-family: Arial, sans-serif; text-align: center; color: #333;">
                    <img src="https://ui-avatars.com/api/?name=Pet+Nest&background=ff6b6b&color=fff&rounded=true" alt="PetNest Logo" width="80" style="margin-bottom: 20px;" />
                    <h2 style="color: #ff6b6b;">New Login Detected!</h2>
                    <p style="font-size: 16px;">Hello <strong>${user.name}</strong>,</p>
                    <p>We detected a new login to your PetNest <strong>${user.role}</strong> account.</p>
                    <p>If this was you, you can safely ignore this email.</p>
                    <p>If you did not log in, please reset your password immediately or contact support.</p>
                    <br/>
                    <p style="color: #888; font-size: 12px;">© ${new Date().getFullYear()} PetNest Marketplace.</p>
                </div>
            `
        ).catch(err => console.error("Failed to send login alert:", err));

        res.json({
            message: "Login successful",
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(404).json({ message: "No account found with this email" });

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60000); // 10 mins

        await pool.query('UPDATE users SET otp_code = ?, otp_expiry = ? WHERE email = ?', [otpCode, otpExpiry, email]);

        await sendEmail(
            email,
            'PetNest Password Reset OTP',
            `Your OTP is: ${otpCode}. Valid for 10 minutes.`,
            `
                <div style="font-family: 'Outfit', sans-serif; text-align: center; color: #333; padding: 20px;">
                    <h2 style="color: #ff6b6b;">Password Reset Code</h2>
                    <p>You requested to reset your password. Here is your 6-digit OTP code:</p>
                    <div style="margin: 20px auto; padding: 15px; background: #f8f9fa; border: 2px dashed #ff6b6b; font-size: 24px; font-weight: bold; letter-spacing: 5px; width: fit-content; border-radius: 10px;">
                        ${otpCode}
                    </div>
                    <p>This code is valid for 10 minutes.</p>
                </div>
            `
        );

        res.json({ message: "OTP sent to your email successfully" });
    } catch (error) {
        console.error("Forgot pass error:", error);
        res.status(500).json({ message: "Failed to process request" });
    }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) return res.status(400).json({ message: "All fields are required" });

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(404).json({ message: "User not found" });

        const user = users[0];

        if (user.otp_code !== otp || new Date() > new Date(user.otp_expiry)) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE users SET password = ?, otp_code = NULL, otp_expiry = NULL WHERE id = ?', [hashedPassword, user.id]);

        res.json({ message: "Password reset successful! You can now login." });
    } catch (error) {
        console.error("Reset pass error:", error);
        res.status(500).json({ message: "Failed to reset password" });
    }
};

// GET CURRENT USER PROFILE
const getMe = async (req, res) => {
    try {
        const [users] = await pool.query('SELECT id, name, email, role, phone, address, profile_pic FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) return res.status(404).json({ message: "User not found" });
        res.json(users[0]);
    } catch (error) {
        console.error("GetMe error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// UPDATE USER PROFILE
const updateProfile = async (req, res) => {
    try {
        const { name, phone, address, profile_pic } = req.body;
        const [result] = await pool.query(
            'UPDATE users SET name = ?, phone = ?, address = ?, profile_pic = ? WHERE id = ?',
            [name, phone, address, profile_pic, req.user.id]
        );

        if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

        res.json({ message: "Profile updated successfully" });
    } catch (error) {
        console.error("UpdateProfile error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// CHANGE PASSWORD (while logged in)
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) return res.status(404).json({ message: "User not found" });

        const user = users[0];
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Incorrect current password" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);
        res.json({ message: "Password changed successfully" });
    } catch (error) {
        console.error("ChangePassword error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// DELETE ACCOUNT
const deleteAccount = async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM users WHERE id = ?', [req.user.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
        res.json({ message: "Account deleted successfully" });
    } catch (error) {
        console.error("DeleteAccount error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = { 
    register, 
    verifyOTP, 
    login, 
    forgotPassword, 
    resetPassword, 
    getMe, 
    updateProfile,
    changePassword,
    deleteAccount
};
