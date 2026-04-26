const express = require("express");
var expressLayouts = require("express-ejs-layouts");
const app = express();
const cors = require("cors");
const path = require("path");
const flash = require("connect-flash");
const session = require("express-session");
const fileUpload = require("express-fileupload");
const cookieParser = require('cookie-parser');
const passport = require('passport');
require("dotenv").config();


const config = require('./config/config');


app.use(
  fileUpload({
    useTempFiles: true,
    limit: { fileSize: 6 * 1024 * 1024 },
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
//route
const apiRoute = require("./route/api");
const adminRoute = require("./route/admin");
app.use(cookieParser('NotSoSecret'));
app.use(session({
  secret : 'something',
  cookie: { maxAge: 600000 },
  resave: true,
  saveUninitialized: true,
}));
app.use(flash());


app.use(cors());
app.set("views", path.join(__dirname, "./view")); // set up ejs for templating
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.set("layout", "layout/layout");
app.use(expressLayouts);

require('./config/passport.config')(passport);
app.use(passport.initialize());
app.use(passport.session());

// routing is done here
app.use("/api", apiRoute);
app.use("/admin", adminRoute);

//error handling

app.use(function (req, res, next) {
  res.status(404);

  // respond with html page
  if (req.accepts('html')) {
    res.render('pages-404', {
      title: '404 Error',
      layout: 'layout/layout-without-navbar',
    });
    return;
  }

  // respond with json
  if (req.accepts('json')) {
    res.json({ error: 'Not found' });
    return;
  }

  // default to plain-text. send()
  res.type('txt').send('Not found');
});

app.use(function (req, res, next) {
  res.status(500);

  // respond with html page
  if (req.accepts('html')) {
    res.render('pages-500', {
      title: '500 Error',
      layout: 'layout/layout-without-navbar',
    });
    return;
  }

  // respond with json
  if (req.accepts('json')) {
    res.json({ error: 'Server Error' });
    return;
  }

  // default to plain-text. send()
  res.type('txt').send('Server Error');
});

module.exports = app;
