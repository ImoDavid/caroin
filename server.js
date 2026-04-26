const app = require("./express");
const config = require("./config/config");
require("dotenv").config();

const port = process.env.PORT || config.port;

const start = async () => {
  try {
    app.listen(port, () => console.log(`listening on server ${port}`));
  } catch (error) {
    console.log(error);
  }
};

start();

module.exports = start;