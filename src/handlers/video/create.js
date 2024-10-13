import {
  getJobToBeDone,
  createSuccessResponse,
  createErrorResponse,
  logTotalTime,
  cleanupFiles,
  deleteS3FileIfExists,
  uploadFileToS3,
} from "../../utils.js";
import { Logger } from "@aws-lambda-powertools/logger";
import { processVideo } from "./transcoder.js";
import {
  downloadAllFilesToTmpFolderReturnLocalPath,  
} from "./createDownloadHelper.js";
const logger = new Logger({ serviceName: "AnytalesMovieCreateVideo" });

export async function handler(event) {
  const startTime = Date.now();
  logger.info("event", { event });
  try {
    // downloads the json job file from s3.
    const { bucket, key, jobToBeDone, timestamp } = await getJobToBeDone(event);

    await processJob(jobToBeDone, bucket);
 
    cleanupFiles(bucket, key);

    logTotalTime(startTime, "Total Function time: ");
    return createSuccessResponse(jobToBeDone);
  } catch (error) {
    logTotalTime(startTime, "Total Function: ");
    return createErrorResponse({ error: error.message, stack: error.stack });
  }
}

async function uploadCombinedVideoToS3(storyVideoPath, bucket) {
  console.info(`uploadCombinedVideoToS3: ${storyVideoPath} ${bucket}`);
  const s3Destination = storyVideoPath.replace(/^\/tmp\//, "");
  await deleteS3FileIfExists(bucket, s3Destination);
  await uploadFileToS3(bucket, s3Destination, storyVideoPath);
}

async function processJob(jobToBeDone, bucket) {
  logger.info(`tasks/tasks/embedTextIntoImage - ${jobToBeDone.storyUuid}`);
  
  const detailsWithLocalPaths = await downloadAllFilesToTmpFolderReturnLocalPath(bucket, jobToBeDone);
  const storyVideoPath = await processVideo(detailsWithLocalPaths);
  if (!storyVideoPath) {
    throw new Error("Failed to create video");
  }
  await uploadCombinedVideoToS3(storyVideoPath, bucket);
  return storyVideoPath;
}
