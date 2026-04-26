const router = require('express').Router();
const {
  createUser,
  loginUser,
  requestWithdrawal,
  KYC,
  updateProfileDetails,
  updateWithdrawalSettings,
  changePassword,
  transferFunds,
  depositFunds,
  getUser,
  getWinners,
  buyPlan,
  verifyEmail,
  sendOTP,
  verifyOTP,
  getReviews,
} = require('../controllers/apiController');
const auth = require('../middleware/auth');

router.get('/get-user', auth(), getUser);
router.get('/get-winners', getWinners);
router.get('/get-reviews', getReviews);

//posters
router.post('/register', createUser);
router.post('/verifyEmail', verifyEmail);
router.route('/login').post(loginUser);
router.post('/deposit', auth(), depositFunds);
router.post('/request-withdrawal', auth(), requestWithdrawal);
router.post('/request-otp', auth(), sendOTP);
router.post('/verify-otp', auth(), verifyOTP);
router.post('/request-transfer', auth(), transferFunds);
router.post('/update-profilesettings', auth(), updateProfileDetails);
router.post('/update-withdrawalsettings', auth(), updateWithdrawalSettings);
router.post('/change-password', auth(), changePassword);
router.post('/buyplan', auth(), buyPlan);
router.post('/submit-kyc', auth(), KYC);

module.exports = router;
