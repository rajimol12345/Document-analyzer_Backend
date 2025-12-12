import extractDoc from "../utils/extractDoc.js";
import extractPPT from "../utils/extractPPT.js";
import extractImage from "../utils/extractImage.js";
import Replicate from "replicate";

// Import extractPDF as CommonJS require since it's not ES module
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const extractPDF = require("../utils/extractPDF.js");

// Initialize Replicate
const replicate = new Replicate({
  auth: process.env.REPLICATE_API_KEY,
});

/**
 * Analyze uploaded document
 * Supports PDF, DOC/DOCX, PPT/PPTX, and images
 */
export const analyzeDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const file = req.file;
    let extractedText = "";

    // Extract text based on file type
    if (file.mimetype === "application/pdf") {
      extractedText = await extractPDF(file.buffer);
    } else if (
      file.mimetype.includes("word") ||
      file.originalname.endsWith(".doc") ||
      file.originalname.endsWith(".docx")
    ) {
      extractedText = await extractDoc(file.buffer, file.mimetype);
    } else if (
      file.mimetype.includes("presentation") ||
      file.originalname.endsWith(".ppt") ||
      file.originalname.endsWith(".pptx")
    ) {
      extractedText = await extractPPT(file.buffer);
    } else if (file.mimetype.startsWith("image/")) {
      extractedText = await extractImage(file.buffer);
    } else {
      return res.status(400).json({ error: "Unsupported file format" });
    }

    console.log("Extracted text:", extractedText.slice(0, 200)); // debug log first 200 chars

    if (!extractedText || extractedText.trim() === "") {
      return res.json({
        extractedText: "",
        answer: "No text could be extracted from the file.",
      });
    }

    const userQuestion = req.body.question || "Summarize the document";

    let aiResponse = "AI analysis failed.";

    try {
      const output = await replicate.run(
        "meta/meta-llama-3-8b-instruct",
        {
          input: {
            prompt: `Document text:\n${extractedText}\n\nQuestion: ${userQuestion}\nAnswer:`,
          },
        }
      );
      
      // Replicate returns an array of strings, join them
      aiResponse = Array.isArray(output) ? output.join('') : output;
    } catch (aiErr) {
      console.error("AI call failed:", aiErr);
      aiResponse = "AI analysis failed due to an error.";
    }

    return res.json({
      extractedText,
      answer: aiResponse,
    });
  } catch (err) {
    console.error("Analyze error:", err);
    return res.status(500).json({ error: "Server error during analysis" });
  }
};