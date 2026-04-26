const {
  Transaction,
  User,
  Verification,
  Wallet,
  BankInfo,
  Transfer,
  Plan,
  Winners,
  Token,
  OTP,
  Review,
} = require('../model/model');
const bcrypt = require('bcryptjs');
const { uploadImg } = require('../config/cloudinary');
const { generateToken } = require('../utils/generate_token');
const generateTransactionReference = require('../utils/transactionReferenceGenerator');
const otpGenerator = require('otp-generator');
//const nodemailer = require("nodemailer");

// const transporter = nodemailer.createTransport({
//   host: "server106.web-hosting.com",
//   port: 587,
//   secure: false,
//   auth: {
//     user: "support@pchofficials.com",
//     pass: "o(f0@j,,HV4l",
//   },
// });

// Encrypt password
async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

// Compare encrypted password with password entered by user
async function validatePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

const createUser = async (req, res) => {
  const { token } = req.body;
  // console.log("this is token: " + token);
  const userToken = await Token.findOne({ token });
  //.sort({ createdAt: -1 }).limit(1);

  if (!userToken) {
    return res.status(400).json({
      success: false,
      message: 'link is not valid',
    });
  }
  const existingUser = await User.findOne({ email: userToken.email });
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const encryptedPassword = await hashPassword(userToken.password);

  try {
    const newUser = new User({
      first_name: userToken.first_name,
      last_name: userToken.last_name,
      email: userToken.email,
      phone: userToken.phone,
      user_name: userToken.user_name,
      country: userToken.country,
      password: encryptedPassword,
    });

    await newUser.save();

    const verify = new Verification({
      user: newUser._id,
    });

    const userWallet = new Wallet({
      user: newUser._id,
    });

    await verify.save();
    await userWallet.save();

    const token = generateToken({
      payload: {
        id: newUser._id,
      },
    });

    res.status(201).json({
      message: 'User created successfully',
      token,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: 'Something went wrong, Try again', code: error.code });
  }
};
const verifyEmail = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      phone,
      user_name,
      country,
    } = req.body;

    // Check if user is already present
    // Find user with provided email
    const checkUserPresent = await User.findOne({ email });
    // to be used in case of signup

    // If user found with provided email
    if (checkUserPresent) {
      // Return 401 Unauthorized status code with error message
      return res.status(401).json({
        success: false,
        message: `User is Already Registered`,
      });
    }

    var token = otpGenerator.generate(13, {
      upperCaseAlphabets: true,
      lowerCaseAlphabets: true,
      specialChars: true,
    });
    const result = await Token.findOne({ token });
    console.log('Result is Generate OTP Func');
    //	console.log("OTP", otp);
    // console.log("Result", result);
    while (result) {
      token = otpGenerator.generate(13, {
        upperCaseAlphabets: true,
        lowerCaseAlphabets: true,
        specialChars: true,
      });
    }
    //const otpPayload = { email, otp };
    //const otpBody = await token.create(otpPayload);
    const newToken = new Token({
      first_name,
      last_name,
      email,
      phone,
      user_name,
      country,
      password,
      token,
    });

    await newToken.save();
    //	console.log("OTP Body", otpBody);
    res.status(200).json({
      success: true,
      message: `token Sent Successfully`,
      token,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const sendOTP = async (req, res) => {
  try {
    const { email } = req.user;

    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: `User is not Registered`,
      });
    }

    const oldToken = await OTP.findOne({ email });
    if (oldToken) {
      console.log('deleted soomthing');
      await OTP.findOneAndDelete({ email });
    }

    var token = otpGenerator.generate(5, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });
    const result = await OTP.findOne({ token });

    while (result) {
      token = otpGenerator.generate(5, {
        upperCaseAlphabets: false,
        lowerCaseAlphabets: false,
        specialChars: false,
      });
    }
    //const otpPayload = { email, otp };
    //const otpBody = await token.create(otpPayload);
    const newOTP = new OTP({
      email,
      otp: token,
    });

    await newOTP.save();
    //	console.log("OTP Body", otpBody);
    res.status(200).json({
      success: true,
      message: `token Sent Successfully`,
      token,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

const verifyOTP = async (req, res) => {
  const { otp } = req.body;
  try {
    const userToken = await OTP.findOne({ otp });
    if (!userToken) {
      console.log('otp not verified successfully');
      return res.status(400).json({
        success: false,
        message: 'otp is not valid',
      });
    }
    res.status(200).json({
      message: 'otp verified successfully',
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { password, email } = req.body;

    // Check if the user with the given  email exists
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(400).json({ message: 'invalid Email or password' });
    }
    // validate the password
    const passwordMatch = await validatePassword(
      password,
      existingUser.password,
    );

    if (!passwordMatch) {
      return res.status(400).json({ message: 'invalid Email or password' });
    }

    const token = generateToken({
      payload: {
        id: existingUser._id,
      },
    });

    res.status(201).json({
      message: 'login successful',
      token,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Something went wrong, Try again', code: error.code });
  }
};

const getUser = async (req, res) => {
  const { _id } = req.user;
  try {
    const users = await Verification.findOne({ user: _id })
      .populate('user')
      .exec();

    const wallet = await Wallet.findOne({ user: _id });

    const transactions = await Transaction.find({ wallet: wallet._id });

    const account = await BankInfo.findOne({ user: _id });
    const plans = await Plan.find({ wallet: wallet._id });
    const user = [users, wallet, transactions, account, plans];

    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const getWinners = async (req, res) => {
  try {
    const winners = await Winners.find({});

    res.status(200).json(winners);
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const getReviews = async (req, res) => {
  try {

    const reviews = await Review.find({});

    res.status(200).json(reviews);
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const requestWithdrawal = async (req, res) => {
  try {
    const { amount, address } = req.body;
    const { _id } = req.user;

    const wallet = await Wallet.findOne({
      user: _id,
    });

    if (!wallet) {
      return res.status(400).json({ message: 'Bad request' });
    }
    if (wallet.balance < amount) {
      return res.status(400).json({ message: 'insufficent balance' });
    }
    // create transaction
    const transaction = new Transaction({
      wallet: wallet._id,
      amount,
      address,
      trx_type: 'debit',
      trx_ref: generateTransactionReference(),
      status: 'pending',
    });

    await transaction.save();
    return res.status(200).json({
      message: 'withdrawal request succesful',
      transaction_reference: transaction.trx_ref,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const depositFunds = async (req, res) => {
  try {
    const { amount } = req.body;
    const { _id } = req.user;

    if (!amount || isNaN(amount)) {
      return res.status(400).json({
        error: 400,
        message: 'invalid amount',
      });
    }

    if (!req.files) {
      return res
        .status(400)
        .json({ message: ' please upload deposit reciept' });
    }

    const { image } = req.files;

    const wallet = await Wallet.findOne({
      user: _id,
    });

    if (!wallet) {
      return res.status(400).json({ message: 'Bad request' });
    }

    const { url, public_id } = await uploadImg(image.tempFilePath);
    // create transaction
    const transaction = new Transaction({
      user: _id,
      wallet: wallet._id,
      amount,
      trx_type: 'credit',
      trx_ref: generateTransactionReference(),
      status: 'pending',
      image: url,
      image_public_id: public_id,
    });

    await transaction.save();

    return res.status(200).json({
      message: 'deposit request succesful',
      transaction_reference: transaction.trx_ref,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const updateProfileDetails = async (req, res) => {
  try {
    const { phone, country, email, DOB, address } = req.body;
    const { _id } = req.user;

    if (!phone || !country || !email || !DOB || !address) {
      return res.status(400).json({
        error: 400,
        message: 'invalid inputs',
      });
    }
    // Prepare the updates
    const updates = {
      $set: {
        phone,
        country,
        email,
        date_of_birth: DOB,
        address,
      },
    };

    // Update user information
    await User.findOneAndUpdate({ _id }, updates, { new: true });

    // Respond with the updated user information
    res.status(200).json({
      message: 'User updated successfully',
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const updateWithdrawalSettings = async (req, res) => {
  try {
    const {
      bank_name,
      account_name,
      bitcoin_address,
      account_number,
      euth_address,
      swift_code,
    } = req.body;

    const { _id } = req.user;

    if (
      !bank_name ||
      !account_name ||
      !euth_address ||
      !swift_code ||
      !account_number ||
      !bitcoin_address
    ) {
      return res.status(400).json({
        error: 400,
        message: 'invalid inputs',
      });
    }

    // const bankDetail = BankInfo.findOne({ user: _id });
    // console.log(bankDetail)
    // if (bankDetail.bank_name > 3) {
    //   return res.status(400).json({
    //     error: 400,
    //     message: "Bank Details already updated",
    //   });
    // }

    // update the bank details
    const bank_details = new BankInfo({
      user: _id,
      bank_name,
      account_name,
      bitcoin_address,
      account_number,
      euth_address,
      swift_code,
    });

    await bank_details.save();

    res.status(200).json({
      message: 'bank details updated successfully',
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const { _id } = req.user;

    const user = await User.findOne({ _id });
    // validate the password
    const passwordMatch = await validatePassword(oldPassword, user.password);

    if (!passwordMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Encrypt the  newpassword
    const encryptedPassword = await hashPassword(newPassword);

    // update the password
    await User.findOneAndUpdate(
      { _id },
      {
        $set: {
          password: encryptedPassword,
        },
      },
      { new: true },
    );

    res.status(200).json({
      message: 'Password updated successfully',
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

const transferFunds = async (req, res) => {
  try {
    const { amount, receiverEmail } = req.body;
    const { _id, email } = req.user;

    //if the reciever exist
    const existingReciever = await User.findOne({ email: receiverEmail });
    if (!existingReciever) {
      return res.status(400).json({ message: "receiver Email doesn't exist" });
    }

    const wallet = await Wallet.findOne({
      user: _id,
    });

    if (!wallet) {
      return res.status(400).json({ message: 'Bad request' });
    }

    if (wallet.balance < amount) {
      return res.status(400).json({ message: 'insufficent balance' });
    }

    // create transaction
    const transfer = new Transfer({
      wallet: wallet._id,
      sender_id: _id,
      sender_email: email,
      receiver_id: existingReciever._id,
      receiver_email: receiverEmail,
      amount_in_view: amount,
      status: 'pending',
    });

    const transaction = new Transaction({
      wallet: wallet._id,
      trx_id: transfer._id,
      amount,
      trx_type: 'transfer',
      trx_ref: generateTransactionReference(),
      status: 'pending',
    });
    await transfer.save();
    await transaction.save();
    res.status(201).json({
      message: 'Transfer request succesful',
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};
const buyPlan = async (req, res) => {
  const { _id } = req.user;
  const { name, duration, amount } = req.body;

  try {
    const wallet = await Wallet.findOne({
      user: _id,
    });

    if (!wallet) {
      return res.status(400).json({ message: 'Baddy request' });
    }

    if (wallet.balance < amount) {
      return res.status(400).json({ message: 'insufficent balance' });
    }
    const plan = new Plan({
      wallet: wallet._id,
      name,
      duration,
      amount,
      status: 'inactive',
    });
    await plan.save();
    res.status(201).json({
      message: 'plan request succesful',
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

// const resetPassword = async (req, res) => {
//   try {
//     const { email } = req.body;

//     const user = await User.findOne({ email });
//   } catch (error) {
//     res.status(400).json({
//       message: error.message,
//       code: error.code,
//     });
//   }
// };

const KYC = async (req, res) => {
  try {
    const { _id } = req.user;

    // check if file exist
    if (!req.files) {
      return res
        .status(400)
        .json({ message: ' please upload verification documents' });
    }

    // Access file data from req.file
    const { ID_card, Passport } = req.files;

    const { url: id_thumbnail, public_id: id_public_id } = await uploadImg(
      ID_card.tempFilePath,
    );
    const { url: passport_thumbnail, public_id: passport_public_id } =
      await uploadImg(Passport.tempFilePath);

    const verify = Verification.findOne({ user: _id });

    if (verify.status === 'verified') {
      return res.status(400).json({ message: 'already verified' });
    }

    const updates = {
      $set: {
        passport_public_id,
        passport_thumbnail,
        id_thumbnail,
        id_public_id,
        status: 'awaiting approval',
      },
    };

    await User.findOneAndUpdate(
      { _id },
      {
        $set: {
          is_verified: 1,
        },
      },
    );

    await Verification.findOneAndUpdate({ user: _id }, updates, { new: true });

    res.status(201).json({
      message: 'KYC documents uploaded',
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
      code: error.code,
    });
  }
};

module.exports = {
  createUser,
  loginUser,
  requestWithdrawal,
  updateProfileDetails,
  updateWithdrawalSettings,
  changePassword,
  transferFunds,
  depositFunds,
  KYC,
  getUser,
  getWinners,
  buyPlan,
  verifyEmail,
  sendOTP,
  verifyOTP,
  getReviews,
};
