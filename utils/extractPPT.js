const textract = require("textract");

module.exports = async (buffer) => {
  return new Promise((resolve, reject) => {
    textract.fromBufferWithName("file.pptx", buffer, (err, text) => {
      if (err) reject(err);
      else resolve(text);
    });
  });
};
