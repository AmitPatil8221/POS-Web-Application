// Import nodemailer library to send emails
const nodemailer = require('nodemailer')

// Function to create email transporter (email sender configuration)
function createTransporter() {
    // Get Gmail credentials from environment variables (.env file)
    const user = process.env.MAMTA_GMAIL_USER
    const pass = process.env.MAMTA_GMAIL_APP_PASSWORD

    // If credentials are missing, return null (email won't work)
    if (!user || !pass) {
        return null
    }

    // Create and return email transporter with Gmail SMTP settings
    return nodemailer.createTransport({
        host: 'smtp.gmail.com',     // Gmail's SMTP server
        port: 587,                   // Port for TLS/STARTTLS
        secure: false,               // Use STARTTLS (not SSL)
        auth: {
            user,                    // Gmail email address
            pass,                    // Gmail app password (not regular password)
        },
    })
}

// Function to send OTP email to user
const sendOTPEmail = async (toEmail, otp) => {
    // Create email transporter
    const transporter = createTransporter()
    
    // If transporter creation failed (missing credentials)
    if (!transporter) {
        return {
            success: false,
            error: 'Email service not configured. Set MAMTA_GMAIL_USER and MAMTA_GMAIL_APP_PASSWORD in your environment.',
        }
    }

    // Get sender email from environment variable
    const fromEmail = process.env.MAMTA_GMAIL_USER

    // Email content and settings
    const mailOptions = {
        from: fromEmail,              // Sender email
        to: toEmail,                  // Recipient email
        subject: 'Password Reset OTP - MAMTA Store',  // Email subject
        html: `                       // HTML email body
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 2px solid #f59e0b; border-radius: 10px;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="color: #f59e0b; margin: 0;">MAMTA STORE</h1>
                    <p style="color: #666; margin: 5px 0;">Grocery Shop</p>
                </div>
                <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h2 style="color: #333; margin-top: 0;">Password Reset Request</h2>
                    <p style="color: #666; line-height: 1.6;">You have requested to reset your password. Please use the following OTP to proceed:</p>
                    <div style="background: white; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0; border: 2px solid #f59e0b;">
                        <h1 style="color: #f59e0b; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
                    </div>
                    <p style="color: #666; line-height: 1.6;">This OTP is valid for 10 minutes. If you didn't request this, please ignore this email.</p>
                </div>
                <div style="text-align: center; color: #999; font-size: 12px; margin-top: 20px;">
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        `,
    }

    // Try to send the email
    try {
        await transporter.sendMail(mailOptions)  // Send email
        return { success: true }                  // Return success
    } catch (error) {
        // If sending fails, log error and return failure
        console.error('Email sending error:', error)
        return { success: false, error: error.message }
    }
}

// Export the sendOTPEmail function so other files can use it
module.exports = { sendOTPEmail }
