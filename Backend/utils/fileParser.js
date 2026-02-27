/**
 * File Parser Utility
 * Parses CSV and Excel files
 */

const csv = require("csv-parser");
const xlsx = require("xlsx");
const { Readable } = require("stream");

/**
 * Parse uploaded file (CSV or Excel)
 * @param {Object} file - Multer file object
 * @returns {Promise<Array>} - Parsed data as array of objects
 */
const parseFile = async (file) => {
  const ext = file.originalname.split(".").pop().toLowerCase();

  if (ext === "csv") {
    return parseCSV(file.buffer);
  } else if (["xlsx", "xls"].includes(ext)) {
    return parseExcel(file.buffer);
  } else {
    throw new Error("Unsupported file format");
  }
};

/**
 * Parse CSV file
 * @param {Buffer} buffer - File buffer
 * @returns {Promise<Array>} - Parsed data
 */
const parseCSV = (buffer) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(buffer.toString("utf-8"));

    stream
      .pipe(csv())
      .on("data", (data) => {
        // Normalize keys to lowercase
        const normalized = {};
        Object.keys(data).forEach((key) => {
          normalized[key.toLowerCase().trim()] = data[key];
        });

        // Only include valid records
        if (normalized.firstname && normalized.phone) {
          results.push({
            firstName: normalized.firstname,
            phone: String(normalized.phone).trim(),
            notes: normalized.notes || "",
          });
        }
      })
      .on("end", () => {
        resolve(results);
      })
      .on("error", (error) => {
        reject(error);
      });
  });
};

/**
 * Parse Excel file
 * @param {Buffer} buffer - File buffer
 * @returns {Promise<Array>} - Parsed data
 */
const parseExcel = (buffer) => {
  try {
    const workbook = xlsx.read(buffer, { type: "buffer" });

    // Get first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    // Convert to JSON
    const data = xlsx.utils.sheet_to_json(worksheet);

    // Normalize and filter data
    return data
      .map((row) => {
        // Handle different possible column names
        const firstName =
          row.firstname ||
          row.FirstName ||
          row.first_name ||
          row["First Name"] ||
          "";
        const phone =
          row.phone ||
          row.Phone ||
          row.phone_number ||
          row["Phone Number"] ||
          "";
        const notes = row.notes || row.Notes || "";

        return {
          firstName: String(firstName).trim(),
          phone: String(phone).trim(),
          notes: String(notes).trim(),
        };
      })
      .filter((item) => item.firstName && item.phone);
  } catch (error) {
    throw new Error(`Failed to parse Excel file: ${error.message}`);
  }
};

module.exports = {
  parseFile,
};
