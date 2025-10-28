import { NextRequest, NextResponse } from 'next/server'
import sgMail from '@sendgrid/mail'

sgMail.setApiKey(process.env.SENDGRID_API_KEY || 'your-sendgrid-api-key-here')

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json()

    if (!email || !otp) {
      return NextResponse.json({ error: 'Email and OTP are required' }, { status: 400 })
    }

    // Always log the OTP for development/debugging
    console.log(`🔐 OTP for ${email}: ${otp}`)

    // Try to send email, but don't fail if it doesn't work
    try {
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

      const msg = {
        to: email,
        from: 'HIMS Attendance System <jullietamambua2@gmail.com>', // Replace with your verified sender
        subject: 'Your HIMS Verification Code',
        html: html,
      }

      const result = await sgMail.send(msg)

      console.log('✅ Email sent successfully:', result)
      return NextResponse.json({
        success: true,
        message: 'OTP sent via email',
        emailSent: true
      })
    } catch (emailError: any) {
      console.error('❌ Email sending failed:', emailError.message)
      console.log('📧 OTP is still available in console logs above')

      // Return success anyway since OTP is logged
      return NextResponse.json({
        success: true,
        message: 'OTP logged (email failed)',
        emailSent: false,
        error: emailError.message
      })
    }
  } catch (error: any) {
    console.error('Error in OTP API:', error)
    return NextResponse.json(
      { error: `Failed to process OTP: ${error.message}` },
      { status: 500 }
    )
  }
}