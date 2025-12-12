// utils/extractPDF.js

const pdfParse = require("pdf-parse");
const Tesseract = require("tesseract.js");
const { fromBuffer } = require("pdf2pic");

/**
 * Extract text from PDF buffer
 * Supports text-based PDFs and scanned PDFs
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Promise<string>} extracted text
 */
module.exports = async function extractPDF(buffer) {
    if (!buffer) {
        console.error("PDF extraction error: No PDF buffer provided");
        return "";
    }

    try {
        // STEP 1: Try extracting text using pdf-parse v1.1.1
        const pdfData = await pdfParse(buffer);

        if (pdfData.text && pdfData.text.trim().length > 10) { 
            console.log("Text-based PDF detected. Extracted successfully.");
            return pdfData.text.trim();
        }

        // STEP 2: If text is empty or minimal, assume scanned PDF → OCR
        console.log("Scanned/Image-based PDF detected. Proceeding with OCR...");

        const converter = fromBuffer(buffer, {
            density: 300, 
            format: "png",
            width: 1600,
            height: 2400,
        });

        const numPages = pdfData.numpages || 1;
        let fullText = "";
        
        const worker = await Tesseract.createWorker("eng");

        try {
            for (let i = 1; i <= numPages; i++) {
                const pageResult = await converter(i, true); 

                if (!pageResult || !pageResult.base64) {
                    console.error(`Could not convert page ${i} to image buffer.`);
                    continue;
                }

                const imageBuffer = Buffer.from(pageResult.base64, "base64");
                
                const { data: { text } } = await worker.recognize(imageBuffer);

                fullText += `\n--- PAGE ${i} ---\n` + text.trim();
                console.log(`OCR complete for page ${i}/${numPages}.`);
            }
        } finally {
            await worker.terminate();
        }

        if (fullText.trim() === "") {
            console.warn("OCR completed but yielded no text.");
        }

        return fullText.trim();

    } catch (err) {
        console.error("🚨 CRITICAL PDF extraction failure:", err.message);
        console.error(err.stack); 
        return "";
    }
};