import sgMail from '@sendgrid/mail'

// Initialize SendGrid client
sgMail.setApiKey(process.env.SENDGRID_API_KEY || 'your-sendgrid-api-key-here')

export interface EmailOptions {
  to: string
  subject: string
  html: string
  from?: string
}

export async function sendEmail(options: EmailOptions): Promise<any> {
  try {
    const msg = {
      to: options.to,
      from: options.from || `HIMS Attendance System <jullietamambua2@gmail.com>`,
      subject: options.subject,
      html: options.html,
    }

    const result = await sgMail.send(msg)

    console.log('Email sent successfully:', result)
    return result
  } catch (error: any) {
    console.error('Error sending email:', error)
    throw new Error(`Failed to send email: ${error.message}`)
  }
}

export async function sendOTPEmail(email: string, otp: string): Promise<any> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>HIMS Verification Code</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .otp-code { font-size: 32px; font-weight: bold; color: #667eea; text-align: center; letter-spacing: 5px; background: #e8f2ff; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>HIMS Attendance Management System</h1>
        <p>Secure Verification</p>
      </div>

      <div class="content">
        <h2>Verify Your Account</h2>
        <p>Hello,</p>
        <p>You have requested to sign in to your HIMS Attendance Management System account. To complete the verification process, please use the following one-time verification code:</p>

        <div class="otp-code">${otp}</div>

        <div class="warning">
          <strong>Security Notice:</strong> This code will expire in 10 minutes and can only be used once. If you did not request this code, please ignore this email.
        </div>

        <p>If you have any questions or need assistance, please contact our support team.</p>

        <p>Best regards,<br>
        HIMS Attendance System Team</p>
      </div>

      <div class="footer">
        <p>This is an automated message. Please do not reply to this email.</p>
        <p>&copy; 2024 HIMS Attendance Management System. All rights reserved.</p>
      </div>
    </body>
    </html>
  `

  return await sendEmail({
    to: email,
    subject: 'Your HIMS Verification Code',
    html: html
  })
}