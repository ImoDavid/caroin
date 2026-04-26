const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");

const OTPSchema = new mongoose.Schema({
  otp: {
    type: Number,
    required: true,
  },

  email: {
    type: String,
    isEmail: true,
    required: true,
    //trim: true,
    lowercase: true,
    min: 6,
    max: 100,
  },

  createdAt: {
    type: Date,
    default: Date.now,
    expires: 60 * 15,
  },
});

// Define a function to send emails
async function sendVerificationEmail(email, otp) {
  // Send the email using our custom mailSender Function
  try {
    const mailContent = `
  <h1>Please use the verification code to complete your withdrawal, this Token expires in five minutes</h1>
  <h1>${otp}</h1>
  <p>If you didn't request this, you can ignore this email or let us know</p>
`;

    const mailResponse = await mailSender(
      email,
      "Withdrawal Verification",
      mailContent
    );

    //console.log("Email sent successfully: ", mailResponse);
  } catch (error) {
   // console.log("Error occurred while sending email: ", error);
    throw error;
  }
}

OTPSchema.pre("save", async function (next) {
  console.log("New document saved to database");

  // Only send an email when a new document is created
  if (this.isNew) {
    await sendVerificationEmail(this.email, this.otp);
  }
  next();
});

const OTP = mongoose.model("OTP", OTPSchema);

module.exports = OTP;
