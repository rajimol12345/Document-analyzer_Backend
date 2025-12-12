const Replicate = require("replicate");

module.exports = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});
