import { execSync } from "child_process";
import fs from "fs";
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
  logImageMagickFonts();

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
    let hasImageCreated = await addTextToImageWithImagick(
      localPath,
      outputTitleFile,
      text,
      options
    );
    if (!hasImageCreated) {      
      throw new Error(`Failed to create image localPath: ${localPath} outputTitleFile: ${outputTitleFile} text: ${text} options: ${options}`);
    }
  } else {
    console.info("Skipping file because title is empty");
    skipped = true;
    // Copy the original file to outputTitleFile
    fs.copyFileSync(localPath, outputTitleFile);
  }

  return { skipped };
}

export function addTextToImageWithImagick(imagePath, outputImagePath, text, options = {}) {
  try {
    if(options["customFont"]){   
      // /Users/lee/clients/wocketship/anytales-movie/fonts/Lora-SemiBold.ttf'    
      options["fontFamily"] = `${process.cwd()}/src/fonts/${options["customFont"]}`;      
    }
  
    console.info(
      "adding text to image",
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
      size = 1176,
      gravity = "south",
    } = options;

    // Create a command to use ImageMagick's `convert` function to add text
    const command = `
      magick ${imagePath} \
      -font ${fontFamily} \
      -pointsize ${fontSize} \
      -fill ${color} \
      -gravity ${gravity} \
      -background ${backgroundColor} \
      -size ${size}x \
      -annotate +${padding}+${padding} "${wrapText(text, wrapTextMaxLength)}" \
      ${outputImagePath}
    `;

    // Execute the ImageMagick command
    execSync(command, { stdio: "inherit" });

    return true; // Return true if the operation was successful
  } catch (error) {
    console.error("Error adding text to image:", error);
    return false; // Return false if an exception was caught
  }
}

// Simple word wrapping function for ImageMagick
// Simple word wrapping function for ImageMagick with escaping special characters
function wrapText(text, wrapTextMaxLength) {
  // Escape double quotes and backslashes
  const escapedText = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  // Wrap the text after a specific length
  const wrappedText = escapedText
    .match(new RegExp(`.{1,${wrapTextMaxLength}}(\\s|$)`, "g"))
    .join("\n");

  return wrappedText;
}

function logImageMagickFonts() {
  console.log('--------------logImageMagickFonts-------------------')
  try {
    // Execute the 'magick -list font' command synchronously
    // const output = execSync('magick -list font', { stdio: 'pipe' });
    const output = execSync('/opt/bin/ls', { stdio: 'pipe' });
    
    // Convert the buffer to a string and log it
    if (output) {
      console.log('Fonts available:', output.toString());
    } else {
      console.log('No fonts found.');
    }
    // Convert the buffer to a string and log it
    // console.log(output.toString());
  } catch (error) {
    console.error(`Error executing command: ${error.message}`);
  }
}