import { execSync } from "child_process";
import ffmpeg from "fluent-ffmpeg";
import path from "path";
import fs from "fs";
import { logTotalTime } from "../../utils.js";

function returnMediaPages(details) {
  return details.map((detail) => ({
    localImagePath: detail.localImagePath,
    localAudioPath: detail.localAudioPath,
    audiolength: detail.audiolength,
    pageNum: detail.pageNum,
    outputPath: detail.outputPath,
  }));
}

async function setFfmpegPath() {
  try {
    var path = "./opt/bin/ffmpeg";
    if (process.env.IS_LOCAL) {
      path = "./opt/homebrew/bin/ffmpeg";
    }    

    ffmpeg.setFfmpegPath(path);
  } catch (error) {
    console.error("Error setting FFmpeg path:", error);
    throw new Error("Failed to set FFmpeg path");
  }
}

export const transcodeFile = async (details) => {
  await setFfmpegPath();
  const mediaPages = returnMediaPages(details);

  const mp4s = {};
  let success = true;

  for (const mediaPage of mediaPages) {
    const outputFile = `${mediaPage.outputPath}${mediaPage.pageNum}.mp4`;
    mp4s[mediaPage.pageNum] = outputFile;

    let hasVideoCreated = await createVideoSegment(
      mediaPage.localImagePath,
      mediaPage.localAudioPath,
      outputFile
    );
    if (!hasVideoCreated) {
      success = false;
      break;
    }
  }

  return await combineVideoSegments(mp4s, mediaPages[0].outputPath);
};

export function createVideoSegment(imagePath, audioPath, outputPath) {
  const startTime = Date.now();
  console.log(`createVideoSegment: ${imagePath}, ${audioPath}, ${outputPath}`);
  try {
    // Build the ffmpeg command

    // const command = `ffmpeg -loop 1 -i ${imagePath} -i ${audioPath} -tune stillimage -c:v libx264 -preset slow -crf 18 -shortest -y ${outputPath}`;
    const command = `ffmpeg -loop 1 -i ${imagePath} -i ${audioPath} -tune stillimage -c:v libx264 -preset medium -crf 18 -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -y ${outputPath}`;

    // Execute the command synchronously, only outputting errors
    execSync(command, { stdio: "ignore" });
    logTotalTime(
      startTime,
      `Video created successfully: ${outputPath} createVideoSegment`
    );

    return true;
  } catch (error) {
    console.error("Error executing FFmpeg command:", error);
    logTotalTime(startTime, "createVideoSegment");
    return false;
  }
}

export function combineVideoSegments(mp4s, outputPath) {
  const startTime = Date.now();
  console.log(`combineVideoSegments: ${mp4s}, ${outputPath}`);
  try {
    // Build the ffmpeg command
    const { command, combinedVideoPath } = buildFFmpegConcatCommand(
      mp4s,
      outputPath
    );

    // Execute the command synchronously, only outputting errors
    execSync(command, { stdio: "ignore" });

    logTotalTime(
      startTime,
      `Video created successfully: ${outputPath} combineVideoSegments`
    );
    return combinedVideoPath;
  } catch (error) {
    console.error("Error executing FFmpeg command:", error);
    logTotalTime(startTime, "combineVideoSegments");
    return null;
  }
}

function buildFFmpegConcatCommand(mp4s, outputPath) {
  const maxFiles = Object.keys(mp4s).length; // Get the total number of entries in the object
  let filesString = "";

  // Iterate over the object based on the index
  for (let i = 1; i <= maxFiles; i++) {
    filesString += `file '${mp4s[i.toString()]}'\n`;
  }

  // Create a temporary file to store the list of files
  const fileListPath = path.join(outputPath, "fileList.txt");
  fs.writeFileSync(fileListPath, filesString.trim()); // Write the file list
  outputPath = path.join(outputPath, "story.mp4");
  // Build the ffmpeg command to use the file list
  const command = `ffmpeg -f concat -safe 0 -i ${fileListPath} -c copy ${outputPath}`;
  return { command, combinedVideoPath: outputPath };
}
