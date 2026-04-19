import { Buffer } from "node:buffer";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

export async function parseResumeFile({ fileName, fileData }) {
  const extension = getExtension(fileName);
  const buffer = Buffer.from(fileData, "base64");

  if (extension === ".txt" || extension === ".md") {
    return {
      ok: true,
      text: buffer.toString("utf8"),
      extension,
    };
  }

  if (extension === ".docx") {
    const result = await mammoth.extractRawText({ buffer });
    return {
      ok: true,
      text: normalizeExtractedText(result.value),
      extension,
    };
  }

  if (extension === ".pdf") {
    const parser = new PDFParse({ data: buffer });

    try {
      const result = await parser.getText();
      return {
        ok: true,
        text: normalizeExtractedText(result.text),
        extension,
      };
    } finally {
      await parser.destroy();
    }
  }

  return {
    ok: false,
    status: 400,
    message: "Unsupported file type. Please upload PDF, DOCX, TXT, or MD.",
  };
}

function getExtension(fileName = "") {
  const lowerName = fileName.toLowerCase();
  const dotIndex = lowerName.lastIndexOf(".");
  return dotIndex >= 0 ? lowerName.slice(dotIndex) : "";
}

function normalizeExtractedText(text = "") {
  return text.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
}
