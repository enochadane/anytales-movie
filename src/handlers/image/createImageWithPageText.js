import fs from "fs";
import sharp from "sharp";
import { logTotalTime } from "../../utils.js";

function returnMediaPages(details) {
  return details.map((detail) => ({
    pageText: detail.pageText || "",
    title: detail.title || "",
    localImagePath: detail.localImagePath,
    pageNum: detail.pageNum,
    outputPath: detail.outputPath,
  }));
}

export const createImagesWithText = async (
  details,
  titleMagickOptions = {},
  pageMagickOptions = {}
) => {
  const startTime = Date.now();

  const mediaPages = returnMediaPages(details);
  const pages = [];

  for (const mediaPage of mediaPages) {
    // create image with title text
    const outputTitleFile = `${mediaPage.outputPath}page${mediaPage.pageNum}-with-page-title-text.jpg`;
    await createImageWithTextOrSkipAndCopy(
      mediaPage.localImagePath,
      outputTitleFile,
      mediaPage.title,
      titleMagickOptions
    );

    // create image with page text
    var outputPageFile = `${mediaPage.outputPath}page${mediaPage.pageNum}-final.jpg`;
    await createImageWithTextOrSkipAndCopy(
      outputTitleFile,
      outputPageFile,
      mediaPage.pageText,
      pageMagickOptions
    );

    pages.push(outputPageFile);
  }
  logTotalTime(startTime, `Image created successfully: ${outputPageFile}`);
  return pages;
};

export async function createImageWithTextOrSkipAndCopy(
  localPath,
  outputTitleFile,
  text,
  options = {}
) {
  let skipped = false;

  if (text.length > 0) {
    let hasImageCreated = await addTextToImageWithSharp(
      localPath,
      outputTitleFile,
      text,
      options
    );
    if (!hasImageCreated) {
      throw new Error(
        `Failed to create image localPath: ${localPath} outputTitleFile: ${outputTitleFile} text: ${text} options: ${options}`
      );
    }
  } else {
    console.info("Skipping file because title is empty");
    skipped = true;
    // Copy the original file to outputTitleFile
    fs.copyFileSync(localPath, outputTitleFile);
  }

  return { skipped };
}

export async function addTextToImageWithSharp(
  imagePath,
  outputImagePath,
  text,
  options = {}
) {
  try {
    if (options["customFont"]) {
      const fontPath = `${process.cwd()}/fonts/${options["customFont"]}`;
      const fontData = fs.readFileSync(fontPath);
      options["fontData"] = fontData;
      options["fontFileName"] = options["customFont"]; // Include the font file name
      // Set a default fontFamily name if not provided
      options["fontFamily"] = options["fontFamily"] || "CustomFont";
    }

    console.info(
      "Adding text to image with Sharp",
      imagePath,
      outputImagePath,
      text,
      options
    );

    const {
      fontSize = 16,
      fontFamily = "System-Font-Semibold",
      padding = 20,
      color = "white",
      backgroundColor = "none",
      wrapTextMaxLength = 140,
      gravity = "south",
    } = options;

    // Read the image to get its dimensions
    const image = sharp(imagePath);
    const metadata = await image.metadata();
    const width = metadata.width;
    const height = metadata.height;

    // Create SVG with text
    const svgOptions = {
      width,
      height,
      fontSize,
      fontFamily,
      color,
      backgroundColor,
      padding,
      gravity,
      wrapTextMaxLength,
      fontData: options["fontData"],
      fontFileName: options["fontFileName"],
    };

    const svgText = createTextSVG(text, svgOptions);

    // Composite the SVG onto the image
    await image
      .composite([{ input: Buffer.from(svgText), blend: "over" }])
      .toFile(outputImagePath);

    return true;
  } catch (error) {
    console.error("Error adding text to image with Sharp:", error);
    return false;
  }
}

// Function to generate SVG with text
function createTextSVG(text, options) {
  const {
    width,
    height,
    fontSize,
    fontFamily,
    color,
    backgroundColor,
    padding,
    gravity,
    fontData,
    fontFileName,
    wrapTextMaxLength,
  } = options;

  const lines = wrapTextLines(text, wrapTextMaxLength || 80);

  const lineHeight = fontSize * 1.2; // 1.2 is a common line-height multiplier

  let y;
  if (gravity === "south") {
    // Bottom of the image
    y = height - padding - (lines.length - 1) * lineHeight;
  } else if (gravity === "north") {
    // Top of the image
    y = padding + fontSize;
  } else {
    // Center
    y = height / 2 - ((lines.length - 1) * lineHeight) / 2;
  }

  const x = width / 2;

  // Build the <text> element with multiple <tspan>s
  let textElements = "";
  for (let i = 0; i < lines.length; i++) {
    textElements += `<tspan x="${x}" dy="${
      i === 0 ? 0 : lineHeight
    }" text-anchor="middle">${lines[i]}</tspan>`;
  }

  // If fontData is provided, embed it in the SVG
  let style = "";
  if (fontData) {
    const fontDataBase64 = fontData.toString("base64");
    const fontFormat = getFontFormat(fontFileName); // Function to get the font format
    style = `
      <style>
        @font-face {
          font-family: '${fontFamily}';
          src: url('data:font/${fontFormat};base64,${fontDataBase64}') format('${fontFormat}');
        }
      </style>
    `;
  }

  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${style}
      <rect width="${width}" height="${height}" fill="${backgroundColor}"/>
      <text x="${x}" y="${y}" font-size="${fontSize}" font-family="${fontFamily}" fill="${color}" text-anchor="middle">
        ${textElements}
      </text>
    </svg>
  `;

  return svg;
}

// Function to determine the font format based on the file extension
function getFontFormat(fontFileName) {
  const ext = fontFileName.split(".").pop().toLowerCase();
  if (ext === "ttf") {
    return "truetype";
  } else if (ext === "otf") {
    return "opentype";
  } else if (ext === "woff") {
    return "woff";
  } else if (ext === "woff2") {
    return "woff2";
  } else {
    return "truetype"; // Default to truetype
  }
}

// Function to wrap text into lines
function wrapTextLines(text, wrapTextMaxLength) {
  // Escape special characters
  const escapedText = text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Wrap the text after a specific length
  const lines =
    escapedText.match(new RegExp(`.{1,${wrapTextMaxLength}}(\\s|$)`, "g")) ||
    [];

  return lines.map((line) => line.trim());
}
