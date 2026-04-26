const express = require('express');
const passport = require('passport');
const { adminMiddleWare } = require('../utils/isAdmin');
const {
  Register,
  Dashboard,
  CreateUserScreen,
  ListUsers,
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
  Login,
  CreateAdmin,
  CreateWinner,
  CreateWinnerScreen,
  ManageWinnerScreen,
  DeleteWinner,
  EditPlan,
  DeletePlan,
  Logout,
  CreateReview,
  DeleteReview,
  CreateReviewScreen,
  ManageReviewScreen,
} = require('../controllers/adminController');

const router = express.Router();

//GETTERS
router.get('/', Login);
router.get('/login', Login);
router.get('/register', Register);
router.get('/dashboard', adminMiddleWare(), Dashboard);
router.get('/create-user', adminMiddleWare(), CreateUserScreen);
router.get('/users-grid', adminMiddleWare(), ListUsers);
router.get('/transaction-list', adminMiddleWare(), ListTransaction);
router.get('/plans-list', adminMiddleWare(), Listplans);
router.get('/edit-user/:user_id', adminMiddleWare(), EditUserScreen);
router.get(
  '/edit-transaction/:transactionId',
  adminMiddleWare(),
  EditTransactionScreen,
);
router.get('/edit-plan/:planId', adminMiddleWare(), EditPlanScreen);
router.get('/edit-transfer/:transferId', adminMiddleWare(), EditTransferScreen);
router.get('/view-img/:img_url', adminMiddleWare(), ShowReceiptScreen);
router.get('/kyc-grid', adminMiddleWare(), EditKYCScreen);
router.get('/create-winners', adminMiddleWare(), CreateWinnerScreen);
router.get('/create-review', adminMiddleWare(), CreateReviewScreen);
router.get('/manage-winners', adminMiddleWare(), ManageWinnerScreen);
router.get('/manage-reviews', adminMiddleWare(), ManageReviewScreen);

//POSTERS
router.post('/edit-user/:userid', adminMiddleWare(), EditUser);
router.post(
  '/edit-transaction/:transactionId',
  adminMiddleWare(),
  EditTransaction,
);
router.post('/edit-transfer/:transferId', adminMiddleWare(), EditTransfer);
router.post('/edit-plan/:_id', adminMiddleWare(), EditPlan);
router.post('/register', CreateAdmin);
router.post('/create-user', adminMiddleWare(), CreateUser);
router.post('/create-winner', adminMiddleWare(), CreateWinner);
router.post('/create-review', adminMiddleWare(), CreateReview);
router.post('/delete-user/:_id', adminMiddleWare(), DeleteUser);
router.post('/delete-winner/:_id', adminMiddleWare(), DeleteWinner);
router.post('/delete-review/:_id', adminMiddleWare(), DeleteReview);
router.post('/delete-plan/:_id', adminMiddleWare(), DeletePlan);
router.post('/delete-transaction/:_id', adminMiddleWare(), DeleteTransaction);
router.post('/verify-user/:_id', adminMiddleWare(), VerifyUser);
router.post('/reject-user/:_id', adminMiddleWare(), RejectUser);
router.post('/logout', adminMiddleWare(), Logout);
router.post(
  '/login',
  passport.authenticate('admin', {
    successRedirect: '/admin/dashboard',
    failureRedirect: '/admin/login',
    failureFlash: true,
    successFlash: true,
  }),
);

module.exports = router;
