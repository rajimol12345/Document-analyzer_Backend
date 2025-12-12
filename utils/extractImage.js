const Tesseract = require("tesseract.js");

module.exports = async (buffer) => {
  const result = await Tesseract.recognize(buffer, "eng");
  return result.data.text;
};
