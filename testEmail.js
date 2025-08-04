require('dotenv').config();
const sendEmail = require('./utils/sendEmail');

sendEmail(
  'jenifa636@gmail.com',
  'Test Email from NodeMailer ✅',
  '<p>This is a test email from Jenifa’s shopping app.</p>'
).then(console.log).catch(console.error);
