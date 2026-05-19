const pool = require('../config/db');
const sendEmail = require('../utils/sendEmail');

// @desc    Book a new appointment
// @route   POST /api/appointments
// @access  Public/Private
const bookAppointment = async (req, res) => {
    try {
        const { service_name, customer_name, customer_email, customer_phone, appointment_date, appointment_time, notes, user_id } = req.body;

        if (!service_name || !customer_name || !customer_phone || !appointment_date || !appointment_time) {
            return res.status(400).json({ message: "Please provide all required fields" });
        }

        const [result] = await pool.query(
            `INSERT INTO appointments (user_id, service_name, customer_name, customer_email, customer_phone, appointment_date, appointment_time, notes) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id || null, service_name, customer_name, customer_email || null, customer_phone, appointment_date, appointment_time, notes || null]
        );

        // Send Email Notification to Admin
        try {
            await sendEmail({
                email: 'admin@petnest.com',
                subject: `New Appointment Request: ${service_name}`,
                message: `New booking received from ${customer_name}.\nPhone: ${customer_phone}\nDate: ${appointment_date}\nTime: ${appointment_time}\nNotes: ${notes || 'None'}`
            });
        } catch (emailErr) {
            console.error("Email notification failed", emailErr);
        }

        res.status(201).json({ 
            message: "Appointment booked successfully!", 
            appointmentId: result.insertId 
        });
    } catch (error) {
        console.error("Error booking appointment:", error);
        res.status(500).json({ message: "Server error booking appointment" });
    }
};

// @desc    Get all appointments (For Admin)
// @route   GET /api/appointments
// @access  Private/Admin
const getAppointments = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM appointments ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error("Error fetching appointments:", error);
        res.status(500).json({ message: "Server error fetching appointments" });
    }
};

// @desc    Get user's own appointments
// @route   GET /api/appointments/my
// @access  Private
const getMyAppointments = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM appointments WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching my appointments:", error);
        res.status(500).json({ message: "Server error fetching your appointments" });
    }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private/Admin
const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const appointmentId = req.params.id;

        // Fetch appointment to get customer email
        const [rows] = await pool.query('SELECT * FROM appointments WHERE id = ?', [appointmentId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        const appointment = rows[0];

        await pool.query('UPDATE appointments SET status = ? WHERE id = ?', [status, appointmentId]);

        // Add Notification
        await pool.query('INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)', 
            [appointment.user_id, 'appointment', `Your ${appointment.service_name} appointment has been ${status}.`]
        );

        // If confirmed, send email to customer
        if (status === 'confirmed' && appointment.customer_email) {
            try {
                await sendEmail({
                    email: appointment.customer_email,
                    subject: 'Appointment Confirmed! - PetNest',
                    html: `
                        <div style="font-family: sans-serif; padding: 20px; color: #333;">
                            <h2 style="color: #FF7E67;">Great News!</h2>
                            <p>Hi <strong>${appointment.customer_name}</strong>,</p>
                            <p>Your appointment for <strong>${appointment.service_name}</strong> has been <strong>CONFIRMED</strong>.</p>
                            <div style="background: #f9f9f9; padding: 15px; border-radius: 10px; margin: 20px 0;">
                                <p style="margin: 0;"><strong>Date:</strong> ${new Date(appointment.appointment_date).toLocaleDateString()}</p>
                                <p style="margin: 0;"><strong>Time:</strong> ${appointment.appointment_time}</p>
                            </div>
                            <p>Our team is looking forward to seeing you and your pet!</p>
                            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
                            <p style="font-size: 0.8rem; color: #888;">If you need to reschedule, please contact us at least 24 hours in advance.</p>
                        </div>
                    `
                });
            } catch (emailErr) {
                console.error("Confirmation email failed", emailErr);
            }
        }

        res.json({ message: `Appointment status updated to ${status}` });
    } catch (error) {
        console.error("Error updating appointment:", error);
        res.status(500).json({ message: "Server error updating appointment" });
    }
};

module.exports = {
    bookAppointment,
    getAppointments,
    updateAppointmentStatus,
    getMyAppointments
};
