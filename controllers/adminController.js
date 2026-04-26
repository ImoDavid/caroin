const {
  User,
  Plan,
  Transaction,
  Wallet,
  BankInfo,
  Verification,
  Transfer,
  Admin,
  Winners,
  Review,
  mongoose,
} = require('../data/store');
const bcrypt = require('bcryptjs');
const { uploadImg } = require('../config/cloudinary');

// Encrypt password
async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

// Compare encrypted password with password entered by user
async function validatePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

// ---------------------------------------- PAGE GETTERS ------------------------------------------------

const Register = async (req, res) => {
  res.render('auth/auth-register', {
    title: 'Register',
    layout: 'layout/layout-without-navbar',
    error: req.flash('error'),
    msg: req.flash('success'),
  });
};

const Login = async (req, res, next) => {
  res.render('auth/auth-login', {
    title: 'Login',
    layout: 'layout/layout-without-navbar',
    error: req.flash('error'),
  });
};

const Dashboard = async (req, res, next) => {
  try {
    // Fetch user statistics from the database
    const totalUsers = await User.find({}).lean();

    const pending_verification = await Verification.find({}).lean();
    const verification = pending_verification.filter(
      (item) => item.status === 'awaiting approval',
    );

    const activeUsers = totalUsers.filter((user) => user.is_active);

    const all_Transaction = await Transaction.find({}).lean();

    const pending_transactions = all_Transaction.filter(
      (transaction) => transaction.status === 'pending',
    );
    const lastFiveItems = all_Transaction?.slice(-5);

    lastFiveItems.sort((a, b) => b.updatedAt - a.updatedAt);

    res.render('index', {
      title: 'Dashboard',
      page_title: 'Welcome Admin!',
      folder: 'Dashboard',
      total_users: totalUsers.length,
      active_users: activeUsers.length,
      pending_verification: verification.length,
      pending_transactions: pending_transactions.length,
      recent_Transactions: lastFiveItems,
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const CreateUserScreen = async (req, res, next) => {
  res.render('tasks-create', {
    title: 'Create user',
    error: req.flash('error'),
    msg: req.flash('success'),
  });
};

const ListUsers = async (req, res, next) => {
  try {
    // Fetch user statistics from the database
    const users = await User.find({});

    res.render('apps-contacts-grid', {
      title: 'users List',
      users: users,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const ListTransaction = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({});
    transactions.sort((a, b) => b.updatedAt - a.updatedAt);

    res.render('apps-transactions-list', {
      title: 'Transactions List',
      transactions,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const Listplans = async (req, res, next) => {
  try {
    const plans = await Plan.find({});
    plans.sort((a, b) => b.updatedAt - a.updatedAt);

    res.render('apps-plans-list', {
      title: 'Plans List',
      plans,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const EditUserScreen = async (req, res, next) => {
  const { user_id } = req.params;

  try {
    // Find the transaction document by _id
    const existingUser = await User.findOne({
      _id: user_id,
    });

    const wallet = await Wallet.findOne({ user: user_id });

    const bank_details = await BankInfo.findOne({
      user: user_id,
    });

    const verification = await Verification.findOne({ user: user_id });

    const transaction = await Transaction.find({ wallet: wallet._id });

    res.render('edit-shipping', {
      title: 'Edit User',
      existingUser,
      bank_Details: bank_details,
      verification,
      transaction,
      wallet,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const EditTransactionScreen = async (req, res, next) => {
  const { transactionId } = req.params;

  try {
    const transaction = await Transaction.findOne({ _id: transactionId });
    const wallet = await Wallet.findOne({ _id: transaction.wallet });
    const user = await User.findOne({ _id: wallet.user });

    res.render('edit-transaction', {
      title: 'Edit Transaction',
      transaction: transaction,
      user,
      wallet,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const EditTransferScreen = async (req, res, next) => {
  const { transferId } = req.params;

  try {
    const transfer = await Transfer.findOne({ _id: transferId });
    const wallet = await Wallet.findOne({ _id: transfer.wallet });

    res.render('edit-transfer', {
      title: 'Edit Transfer',
      transfer,
      wallet,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const EditPlanScreen = async (req, res, next) => {
  const { planId } = req.params;

  try {
    const plan = await Plan.findOne({ _id: planId });
    const wallet = await Wallet.findOne({ _id: plan.wallet });

    const user = await User.findOne({ _id: wallet.user });

    res.render('edit-plan', {
      title: 'Edit Plan',
      plan,
      user,
      wallet,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const EditKYCScreen = async (req, res) => {
  try {
    const users = await Verification.find({}).populate('user').exec();

    const pendingUsers = users
      .map(({ user, status, is_verified, ...rest }) => {
        if (user && user.is_verified === 1 && status === 'awaiting approval') {
          return { user, status, ...rest };
        }
        return null; // If the condition is not met, return null
      })
      .filter(Boolean);

    res.render('apps-contacts-kyc', {
      title: 'KYC',
      pendingUsers,
      error: req.flash('error'),
      msg: req.flash('success'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const ShowReceiptScreen = async (req, res) => {
  const { img_url, msg } = req.params;

  try {
    const users = await User.find({});

    res.render('invoice', {
      title: 'Image',
      img_url,
      msg,
      // error: req.flash('error'),
      // msg: req.flash("message"),
      // error: req.flash('error'),
      // msg: req.flash("message"),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const CreateWinnerScreen = async (req, res) => {
  res.render('create-winners', {
    title: 'Create Winners',
    error: req.flash('error'),
    msg: req.flash('msg'),
  });
};

const ManageWinnerScreen = async (req, res) => {
  try {
    const winners = await Winners.find({});
    res.render('apps-winners-grid', {
      title: 'manage Winners',
      winners,
      error: req.flash('error'),
      msg: req.flash('msg'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

const CreateReviewScreen = async (req, res) => {
  res.render('create-review', {
    title: 'Create Review',
    error: req.flash('error'),
    msg: req.flash('msg'),
  });
};

const ManageReviewScreen = async (req, res) => {
  try {
    const reviews = await Review.find({});
    res.render('apps-review-grid', {
      title: 'manage Reviews',
      reviews,
      error: req.flash('error'),
      msg: req.flash('msg'),
    });
  } catch (error) {
    // Handle the error appropriately later
    res.status(500).send('Internal Server Error');
  }
};

//----------------------------------------ACTION CONTROLLERS---------------------------------------------------------------------------

const CreateAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if the user with the given email already exists
    const existingUser = await Admin.findOne({ email });

    if (existingUser) {
      // User with the same username or email already exists
      req.flash('error', 'Admin Already Exist');
      res.redirect('back');
    }

    // Encrypt the password
    const encryptedPassword = await hashPassword(password);

    //get date

    // Create a new user instance with the encrypted password
    const newAdmin = new Admin({
      email,
      password: encryptedPassword,
    });

    await newAdmin.save();

    req.flash('success', 'Admin created successful');

    res.redirect('back');
  } catch (error) {
    req.flash('error', 'Something went wrong');
  }
};

const CreateUser = async (req, res, next) => {
  try {
    const outerGroupContents = req.body['outer-group'];
    const firstOuterGroupItem = outerGroupContents[0];

    const {
      user_name,
      first_name,
      last_name,
      email,
      phone,
      country,
      password,
      address,
      balance,
      bank_name,
      account_name,
      account_number,
      BTC_address,
      ETH_address,
      swift_code,
    } = firstOuterGroupItem;

    // Check if the user with the given email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      // User with the same username or email already exists
      req.flash('error', 'User Already Exist');
      res.redirect('back');
    }

    // Encrypt the password
    const encryptedPassword = await hashPassword(password);

    //get date

    // Create a new user instance with the encrypted password
    const newUser = new User({
      user_name,
      first_name,
      last_name,
      email,
      phone,
      country,
      address,
      password: encryptedPassword,
    });

    //create verification instance
    const verify = new Verification({
      user: newUser._id,
    });

    const newWallet = new Wallet({
      user: newUser._id,
      balance,
    });

    if (bank_name.length > 0) {
      const newBankInfo = new BankInfo({
        user: newUser._id,
        bank_name,
        account_name,
        account_number,
        bitcoin_address: BTC_address,
        euth_address: ETH_address,
        swift_code,
      });
      await newBankInfo.save();
    }

    // Save the user to the database
    await Promise.all([newUser.save(), verify.save(), newWallet.save()]);

    req.flash('success', 'User created successful');

    res.redirect('back');
  } catch (error) {
    req.flash('error', 'something went wrong');
  }
};

const EditUser = async (req, res, next) => {
  const { userid } = req.params;
  const outerGroupContents = req.body['outer-group'];

  // get the first element in outerGroup...
  const firstOuterGroupItem = outerGroupContents[0];

  try {
    //Check if the user with the given email exists
    const existingUser = await User.findOne({ _id: userid });

    if (!existingUser) {
      req.flash('error', 'User Already Exist');
      res.redirect('back');
    }

    const numericFields = [
      'balance',
      'bonus',
      'total_profit',
      'total_deposits',
      'total_withdrawals',
    ];

    numericFields.forEach((field) => {
      if (typeof firstOuterGroupItem[field] === 'string') {
        firstOuterGroupItem[field] = parseFloat(
          firstOuterGroupItem[field].replace(/,/g, '').replace('$', ''),
        );
      }
    });

    const {
      first_name,
      last_name,
      phone,
      email,
      address,
      country,
      balance,
      bonus,
      total_profit,
      total_deposits,
      total_withdrawals,
      verification,
    } = firstOuterGroupItem;

    // 1497#7_1jCEmoW1z

    if (verification === 'not verified') {
      const updates = {
        $set: {
          first_name,
          last_name,
          phone,
          email,
          bonus,
          address,
          country,
          is_verified: 0,
        },
      };
      const wallet = await Wallet.findOneAndUpdate(
        { user: userid },
        { $set: { balance, total_profit, total_deposits, total_withdrawals } },
        { new: true },
      );

      const updatedUser = await User.findOneAndUpdate(
        { _id: userid },
        updates,
        {
          new: true,
        },
      );

      const verify = await Verification.findOneAndUpdate(
        { user: userid },
        { $set: { status: 'not verified' } },
        { new: true },
      );
    }
    if (verification === 'verified') {
      const updates = {
        $set: {
          first_name,
          last_name,
          phone,
          email,
          address,
          bonus,
          country,
          is_verified: 2,
        },
      };

      const updatedUser = await User.findOneAndUpdate(
        { _id: userid },
        updates,
        {
          new: true,
        },
      );
      const wallet = await Wallet.findOneAndUpdate(
        { user: userid },
        { $set: { balance, total_profit, total_deposits, total_withdrawals } },
        { new: true },
      );

      const verify = await Verification.findOneAndUpdate(
        { user: userid },
        { $set: { status: 'verified' } },
        { new: true },
      );
    }
    if (verification === 'rejected') {
      const updates = {
        $set: {
          first_name,
          last_name,
          phone,
          email,
          bonus,
          address,
          country,
          is_verified: -1,
        },
      };

      const updatedUser = await User.findOneAndUpdate(
        { _id: userid },
        updates,
        {
          new: true,
        },
      );
      const wallet = await Wallet.findOneAndUpdate(
        { user: userid },
        { $set: { balance, total_profit, total_deposits, total_withdrawals } },
        { new: true },
      );

      const verify = await Verification.findOneAndUpdate(
        { user: userid },
        { $set: { status: 'rejected' } },
        { new: true },
      );
    }

    req.flash('success', 'user edit successful');

    res.redirect('back');
  } catch (error) {
    req.flash('error', 'something went wrong');
  }
};

const DeleteUser = async (req, res) => {
  const { _id } = req.params;

  try {
    // Check if the user with the given email already exists

    const existingUser = await User.findOne({ _id });

    if (!existingUser) {
      return res.status(400).json({ message: 'Bad request' });
    }

    const userWallet = await Wallet.findOne({ user: _id });

    await Promise.all([
      Transaction.deleteMany({ wallet: userWallet._id }),
      Transfer.deleteMany({ wallet: userWallet._id }),
      Verification.deleteMany({ user: _id }),
      Plan.deleteMany({ user: _id }),
      BankInfo.findOneAndDelete({ user: _id }),
      Wallet.findOneAndDelete({ user: _id }),
      User.findOneAndDelete({ _id }),
    ]);
    req.flash('success', 'user deleted successfully');
    res.redirect('back');
  } catch (error) {
    req.flash('error', 'something went wrong, try again');
  }
};
const EditTransaction = async (req, res, next) => {
  const { transactionId } = req.params;
  const outerGroupContents = req.body['outer-group'];
  const firstOuterGroupItem = outerGroupContents[0];

  try {
    const numericFields = ['amount'];

    numericFields.forEach((field) => {
      if (typeof firstOuterGroupItem[field] === 'string') {
        firstOuterGroupItem[field] = parseFloat(
          firstOuterGroupItem[field].replace(/,/g, '').replace('$', ''),
        );
      }
    });

    const { verification: status, amount } = firstOuterGroupItem;

    // const amountR =
    //   typeof firstOuterGroupItem.amount === "string"
    //     ? parseFloat(firstOuterGroupItem.amount.replace("$", ""))
    //     : parseFloat(firstOuterGroupItem.amount);

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const transactionDocument = await Transaction.findOne({
        _id: transactionId,
      }).session(session);

      const userWallet = await Wallet.findOne({
        _id: transactionDocument.wallet,
      }).session(session);

      if (!transactionDocument) {
        await session.abortTransaction();
        return res.status(404).json({ message: 'Invalid Transaction' });
      }

      if (transactionDocument.trx_type === 'debit' && status === 'success') {
        userWallet.balance = userWallet.balance - amount;
        userWallet.total_withdrawals = userWallet.total_withdrawals + amount;
        await userWallet.save({ session });
      } else if (
        transactionDocument.trx_type === 'credit' &&
        status === 'success'
      ) {
        userWallet.balance = userWallet.balance + amount;
        userWallet.total_deposits = userWallet.total_deposits + amount;
        await userWallet.save({ session });
      }

      await Transaction.findOneAndUpdate(
        { _id: transactionId },
        { $set: { status } },
        { new: true },
      ).session(session);

      await session.commitTransaction();
      // Only one response should be sent
      req.flash('success', 'Transaction updated successfully');
      res.redirect('back');
    } catch (error) {
      req.flash('error', 'Error updating Transaction, try again');
    } finally {
      session.endSession();
    }
  } catch (error) {
    req.flash('error', 'something went wrong, try again');
  }
};

const EditTransfer = async (req, res, next) => {
  const { transferId } = req.params;
  const outerGroupContents = req.body['outer-group'];
  const firstOuterGroupItem = outerGroupContents[0];

  try {
    const numericFields = ['amount'];

    numericFields.forEach((field) => {
      if (typeof firstOuterGroupItem[field] === 'string') {
        firstOuterGroupItem[field] = parseFloat(
          firstOuterGroupItem[field].replace(/,/g, '').replace('$', ''),
        );
      }
    });

    const { email, amount, verification: status, type } = firstOuterGroupItem;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const transferDocument = await Transfer.findOne({
        _id: transferId,
      }).session(session);

      const transactionDocument = await Transaction.findOne({
        trx_id: transferId,
      }).session(session);

      const userWallet = await Wallet.findOne({
        _id: transactionDocument.wallet,
      }).session(session);

      const receiverWallet = await Wallet.findOne({
        user: transferDocument.receiver_id,
      }).session(session);

      if (!transactionDocument) {
        await session.abortTransaction();
        return res.status(404).json({ message: 'Invalid Transaction' });
      }

      if (transactionDocument.trx_type === 'transfer' && status === 'success') {
        userWallet.balance -= amount;
        userWallet.total_withdrawal += amount;
        await userWallet.save({ session });

        const transfer = new Transfer({
          wallet: receiverWallet._id,
          sender_id: transferDocument.sender_id,
          sender_email: transferDocument.sender_email,
          receiver_id: transferDocument.receiver_id,
          receiver_email: transferDocument.receiver_email,
          amount_in_view: transferDocument.amount_in_view,
          status: 'success',
        });

        const transaction = new Transaction({
          wallet: receiverWallet._id,
          trx_id: transactionDocument.trx_id,
          amount: transactionDocument.amount,
          trx_type: 'transfer',
          trx_ref: transactionDocument.trx_ref,
          status: 'success',
        });

        await transfer.save({ session });
        await transaction.save({ session });

        receiverWallet.balance += amount;
        await receiverWallet.save({ session });
      }
      await Transaction.findOneAndUpdate(
        { trx_id: transferId },
        { $set: { status } },
        { new: true },
      ).session(session);

      await Transfer.findOneAndUpdate(
        { _id: transferId },
        { $set: { status } },
        { new: true },
      ).session(session);
      await session.commitTransaction();
      req.flash('success', 'Transaction updated successfully');
      res.redirect('back');
    } catch (error) {
      req.flash('error', 'Error updating Transaction, try again');
    } finally {
      session.endSession();
    }
  } catch (error) {
    req.flash('error', 'something went wrong, try again');
  }
};

const DeleteTransaction = async (req, res) => {
  const { _id } = req.params;

  try {
    const transaction = await Transaction.findOne({ _id });

    if (!transaction) {
      return res.status(400).json({ message: 'Bad request' });
    }

    if (transaction.trx_type === 'transfer') {
      await Transfer.findOneAndDelete({ _id: transaction.trx_id });
      await Transaction.findOneAndDelete({ _id });
    } else {
      await Transaction.findOneAndDelete({ _id });
    }

    req.flash('success', 'Transaction deleted successfully');
    res.redirect('back');
  } catch (error) {
    console.error(error);
    req.flash('error', 'something went wrong, try again');
  }
};

const EditPlan = async (req, res) => {
  const { _id } = req.params;
  const outerGroupContents = req.body['outer-group'];
  const firstOuterGroupItem = outerGroupContents[0];

  try {
    const numericFields = ['amount'];

    numericFields.forEach((field) => {
      if (typeof firstOuterGroupItem[field] === 'string') {
        firstOuterGroupItem[field] = parseFloat(
          firstOuterGroupItem[field].replace(/,/g, '').replace('$', ''),
        );
      }
    });
    const {
      amount,
      name,
      duration,
      verification: status,
    } = firstOuterGroupItem;
    const session = await mongoose.startSession();
    session.startTransaction();

    const plan = await Plan.findOne({
      _id,
    }).session(session);

    const userWallet = await Wallet.findOne({
      _id: plan.wallet,
    }).session(session);

    if (!plan) {
      await session.abortTransaction();
      req.flash('error', 'Plan not found');
    }
    if (status === 'active') {
      userWallet.balance -= amount;
      userWallet.total_withdrawals += amount;
      await userWallet.save({ session });
    }

    await Plan.findOneAndUpdate(
      { _id: _id },
      { $set: { status } },
      { new: true },
    ).session(session);

    await session.commitTransaction();
    req.flash('success', 'Plan updated successfully');
    res.redirect('back');
  } catch (error) {
    req.flash('error', 'something went wrong, try again');
  }
};

const DeletePlan = async (req, res) => {
  const { _id } = req.params;

  try {
    const plan = await Plan.findOne({ _id });

    if (!plan) {
      return res.status(400).json({ message: 'Bad request' });
    }

    await Plan.findOneAndDelete({ _id });
    req.flash('success', 'Plan deleted successfully');
    res.redirect('back');
  } catch (error) {
    req.flash('error', 'something went wrong, try again');
  }
};

const CreateWinner = async (req, res, next) => {
  try {
    const { first_name, last_name, amount } = req.body;

    if (!first_name || !last_name || !amount) {
      return res.status(400).json({
        error: 400,
        message: 'invalid inputs',
      });
    }

    if (!req.files) {
      req.flash('error', 'invalid image format');
    }

    const { image } = req.files;

    const { url, public_id } = await uploadImg(image.tempFilePath);

    const newWinner = new Winners({
      first_name,
      last_name,
      amount,
      image: url,
      image_public_id: public_id,
    });

    await newWinner.save();

    req.flash('msg', 'winner created successful');

    res.redirect('back');
  } catch (error) {
    req.flash('error', 'Error saving winner');
  }
};

const DeleteWinner = async (req, res) => {
  const { _id } = req.params;

  try {
    const winner = await Winners.findOne({ _id });

    if (!winner) {
      req.flash('error', 'winner not found');
    }

    await Winners.findOneAndDelete({ _id });
    req.flash('msg', 'winner deleted successful');

    res.redirect('back');
  } catch (error) {
    req.flash('error', 'Error deleting winner');
  }
};

const VerifyUser = async (req, res) => {
  try {
    const { _id } = req.params;

    await User.findOneAndUpdate(
      { _id },
      { $set: { is_verified: 2 } },
      { new: true },
    );

    await Verification.findOneAndUpdate(
      { user: _id },
      { $set: { status: 'verified' } },
      { new: true },
    );
    req.flash('msg', 'User Status Verified');
    res.redirect('back');
  } catch (error) {
    req.flash('error', 'Error Verifying User');
  }
};

const RejectUser = async (req, res) => {
  try {
    const { _id } = req.params;

    await User.findOneAndUpdate(
      { _id },
      { $set: { is_verified: -1 } },
      { new: true },
    );

    await Verification.findOneAndUpdate(
      { user: _id },
      { $set: { status: 'rejected' } },
      { new: true },
    );

    req.flash('msg', 'User Status Rejected');
    res.redirect('back');
  } catch (error) {
    req.flash('error', 'Error Verifying User');
  }
};

const CreateReview = async (req, res, next) => {
  try {
    const { first_name, last_name, review } = req.body;

    if (!first_name || !last_name || !review) {
      return res.status(400).json({
        error: 400,
        message: 'Invalid inputs',
      });
    }

    let url = null;
    let public_id = null;

    if (req.files && req.files.image) {
      const { image } = req.files;
      const uploadResult = await uploadImg(image.tempFilePath);
      url = uploadResult.url;
      public_id = uploadResult.public_id;
    }

    const words = review.split(' ');
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    const capitalizedReview = words.join(' ');

    const newReview = new Review({
      first_name,
      last_name,
      review: capitalizedReview,
      image: url,
      image_public_id: public_id,
    });

    await newReview.save();

    req.flash('msg', 'Review created successfully');
    res.redirect('back');
  } catch (error) {
    console.error(error);
    req.flash('error', 'Error saving review');
    res.redirect('back');
  }
};

const DeleteReview = async (req, res) => {
  const { _id } = req.params;

  try {
    const review = await Review.findOne({ _id });

    if (!review) {
      req.flash('error', 'review not found');
    }

    await Review.findOneAndDelete({ _id });
    req.flash('msg', 'Review deleted successful');

    res.redirect('back');
  } catch (error) {
    req.flash('error', 'Error deleting Review');
  }
};

const Logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect('/admin/login');
  });
};

module.exports = {
  Register,
  Login,
  Dashboard,
  ListUsers,
  CreateUserScreen,
  ListTransaction,
  Listplans,
  EditUserScreen,
  EditTransactionScreen,
  EditTransferScreen,
  EditPlanScreen,
  EditUser,
  CreateUser,
  EditTransaction,
  EditTransfer,
  DeleteUser,
  DeleteTransaction,
  ShowReceiptScreen,
  EditKYCScreen,
  VerifyUser,
  RejectUser,
  CreateAdmin,
  CreateWinnerScreen,
  CreateReviewScreen,
  ManageWinnerScreen,
  ManageReviewScreen,
  CreateWinner,
  DeleteWinner,
  CreateReview,
  DeleteReview,
  EditPlan,
  DeletePlan,
  Logout,
};
