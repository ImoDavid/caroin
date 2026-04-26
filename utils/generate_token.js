const jwt = require("jsonwebtoken");

const generateToken = ({
  payload = {},
  signature = process.env.TOKEN_SIGNATURE,
  expiresIn = "1d",
}) => jwt.sign(payload, signature, { expiresIn });

const verifyToken = (token, signature = process.env.TOKEN_SIGNATURE) =>
  jwt.verify(token, signature);

module.exports = {
  generateToken,
  verifyToken,
};
