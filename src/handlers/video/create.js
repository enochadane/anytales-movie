import {  
  getJobToBeDone, 
  createSuccessResponse,
  createErrorResponse,
  logTotalTime,
  cleanupFiles,
  removeTempFiles,
  downloadFilesToTmpFolder,
  deleteS3FileIfExists,
  uploadFileToS3
} from "../../utils.js";
import { Logger } from "@aws-lambda-powertools/logger";
import {transcodeFile} from "./transcoder.js";
import { addImageAndAudioPathsToDetails, getFilesToDownloadFromDetails,getDetailsFromS3, } from "./createDownloadHelper.js";
const logger = new Logger({ serviceName: "AnytalesMovieCreateVideo" });

export async function handler(event) {
  const startTime = Date.now();
  logger.info("event", { event });
  try {
    // downloads the json job file from s3.
    const {bucket, key, jobToBeDone} = await getJobToBeDone(event);
    
    const combinedVideoPath = await processJob(jobToBeDone, bucket, key);
    const s3Destination = combinedVideoPath.replace(/^\/tmp\//, '');
    await deleteS3FileIfExists(bucket, s3Destination);
    await uploadFileToS3(bucket, s3Destination, combinedVideoPath);
    
    if(!combinedVideoPath) {
      throw new Error("Failed to create video");
    }
    
    logTotalTime(startTime,"Total Function time: ");
    return createSuccessResponse(jobToBeDone);
  } catch (error) {
    logTotalTime(startTime,"Total Function time: ");
    return createErrorResponse({ error: error.message, stack: error.stack });
  }
}

async function processJob(jobToBeDone, bucket) {
  logger.info("jobs-to-be-done/jobs-to-be-done/createVideo", { jobToBeDone });
  const details = await getDetailsFromS3(jobToBeDone, bucket);
  let detailsWithLocalPaths = addImageAndAudioPathsToDetails(jobToBeDone, details);
  let keys = getFilesToDownloadFromDetails(detailsWithLocalPaths);
  
  // incase this failed for some reason.
  await removeTempFiles(jobToBeDone.key);
  // // download the files to tmp folder.. sample code. 
  await downloadFilesToTmpFolder(bucket, keys, jobToBeDone.key);
  
  const combinedVideoPath = await transcodeFile(detailsWithLocalPaths);
  console.log("combinedVideoPath", combinedVideoPath);

  return combinedVideoPath;
}