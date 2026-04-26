const nodemailer = require("nodemailer");

const mailSender = async (email, title, body) => {
  try {
    //to send email ->  firstly create a Transporter
    let transporter = nodemailer.createTransport({
      // host:process.env.MAIL_HOST,  //-> Host SMTP detail
      //name: "server350.web-hosting.com",
      host: "server350.web-hosting.com",
      port: 587,
      secure: false,
      auth: {
        user: "profitprocloudtrading@profitprocloudtrading.com", //-> User's mail for authentication
        pass: "NRU5fsMMxtxk2Hk", //-> User's password for authentication
      },
    });

    //now Send e-mails to users
    let info = await transporter.sendMail({
      from: "profitprocloudtrading@profitprocloudtrading.com",
      to: `${email}`,
      subject: `${title}`,
      html: `${body}`,
    });

    console.log("Info is here: ", info);
    return info;
  } catch (error) {
    console.log(error.message);
  }
};

module.exports = mailSender;
