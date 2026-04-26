const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");

const tokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
  },
  first_name: {
    type: String,
    required: false,
    min: 3,
    max: 100,
  },
  last_name: {
    type: String,
    required: false,
    min: 3,
    max: 100,
  },
  email: {
    type: String,
    isEmail: true,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    min: 6,
    max: 100,
  },
  password: {
    type: String,
    required: true,
    min: 6,
    max: 100,
  },
  phone: {
    type: String,
    required: false,
    max: 18,
  },
  user_name: {
    type: String,
    required: false,
    min: 3,
    max: 100,
  },
  country: {
    type: String,
    required: false,
    min: 3,
    max: 100,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 60 * 15, 
  },
});

// Define a function to send emails
async function sendVerificationEmail(email, token) {
  // Send the email using our custom mailSender Function
  try {
    const mailResponse = await mailSender(
      email,
      "Verification Email",
      `<h1>please use the verification link to verify your Email address </h1>` +
        `<a href="https://profitprocloudtrading.com/auth/${token}">click here to activate your account</a>`
    );
  //  console.log("Email sent successfully: ", mailResponse);
  } catch (error) {
   // console.log("Error occurred while sending email: ", error);
    throw error;
  }
}

tokenSchema.pre("save", async function (next) {
  console.log("New document saved to database");

  // Only send an email when a new document is created
  if (this.isNew) {
    
    await sendVerificationEmail(this.email, this.token);
  }
  next();
});

const Token = mongoose.model("Token", tokenSchema);

module.exports = Token;
