
const nodemailer = require("nodemailer");
const env = require('../utils/config');

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: env.GMAIL_CLIENT_ID,
    pass: env.GMAIL_CLIENT_SECRET,
  },
});

const sendEmail = async (to, otp) => {
  const mailOptions = {
    from: `"Convo" <${env.GMAIL_CLIENT_ID}>`,
    to,
    subject: "User OTP Verification!",
    html: `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your One-Time Password (OTP)</title>
    <style type="text/css">
        body { margin: 0; padding: 0; min-width: 100%; background-color: #f4f4f4; font-family: Arial, sans-serif; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; }
        .header { background-color: #4CAF50; padding: 20px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; }
        .content { padding: 40px; text-align: center; color: #333333; }
        .otp-box { background-color: #e6e6e6; color: #1a1a1a; font-size: 32px; font-weight: bold; padding: 15px 30px; margin: 25px 0; display: inline-block; border-radius: 4px; letter-spacing: 5px; }
        .instructions { font-size: 16px; line-height: 1.6; margin-bottom: 25px; }
        .footer { background-color: #f9f9f9; padding: 20px; text-align: center; font-size: 12px; color: #999999; border-top: 1px solid #eeeeee; }

        /* Responsive styles for mobile */
        @media only screen and (max-width: 600px) {
            .content { padding: 20px; }
            .otp-box { font-size: 26px; padding: 10px 20px; margin: 20px 0; }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; min-width: 100%; background-color: #f4f4f4; font-family: Arial, sans-serif;">

    <table width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#f4f4f4">
        <tr>
            <td align="center" style="padding: 20px 0;">
                <table class="container" width="100%" border="0" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                    
                    <tr>
                        <td class="header" style="background-color: #007bff; padding: 20px; text-align: center;">
                            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">🔒 Verification Code</h1>
                        </td>
                    </tr>

                    <tr>
                        <td class="content" style="padding: 40px; text-align: center; color: #333333;">
                            <p style="font-size: 18px; margin-bottom: 30px; color: #555555;">Hello,</p>
                            <p class="instructions" style="font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
                                Use the following One-Time Password (OTP) to complete your verification 
                                This code is valid for **5 minutes**. Do not share it with anyone.
                            </p>
                            
                            <div class="otp-box" style="background-color: #e6f7ff; color: #007bff; font-size: 32px; font-weight: bold; padding: 15px 30px; margin: 25px auto; display: inline-block; border-radius: 4px; letter-spacing: 5px; border: 1px solid #b3e0ff;">
                                **${otp}**
                                </div>
                            
                            <p class="instructions" style="font-size: 14px; line-height: 1.6; margin-top: 30px;">
                                If you did not request this code, please ignore this email.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td class="footer" style="background-color: #f9f9f9; padding: 20px; text-align: center; font-size: 12px; color: #999999; border-top: 1px solid #eeeeee;">
                            <p style="margin: 0;">&copy; ${new Date().getFullYear()} [Your Company Name]. All rights reserved.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`,
  };
  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
