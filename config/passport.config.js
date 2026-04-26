const passport = require("passport");
const bcrypt = require("bcryptjs");
const LocalStrategy = require("passport-local").Strategy;
const { Admin } = require("../model/model");

async function validatePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}
module.exports = (passport) => {
  passport.use(
    "admin",
    new LocalStrategy(async (username, password, done) => {
      try {
        const output = await Admin.findOne({ email: username });

        if (!output) {
          return done(null, false, {
            message: "Admin with that email does not exist",
          });
        }

        if (await validatePassword(password, output.password)) {
          return done(
            null,
            { is_verified: output.is_verified },
            { message: "logged in successfully!" }
          );
        } else {
          return done(null, false, { message: "Incorrect Password" });
        }
      } catch (err) {
        console.error(err);
        return done(err);
      }
    })
  );
};
passport.serializeUser(function (admin_id, done) {
  done(null, admin_id);
});
passport.deserializeUser(function (admin_id, done) {
  done(null, admin_id);
});
