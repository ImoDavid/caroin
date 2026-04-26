const generateTransactionReference = () => {
  const date = new Date();
  const transactionReference = `TRX${date.getDate()}${date.getHours()}${date.getMinutes()}${date.getSeconds()}`;
  return transactionReference;
};

module.exports = generateTransactionReference;
