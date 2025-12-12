const textract = require("textract");
const mammoth = require("mammoth");

module.exports = async (buffer, mimetype) => {
  if (mimetype.includes("wordprocessingml.document")) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  return new Promise((resolve, reject) => {
    textract.fromBufferWithName("file.doc", buffer, (err, text) => {
      if (err) reject(err);
      else resolve(text);
    });
  });
};
