import {  
  getJobToBeDone, 
  createSuccessResponse,
  createErrorResponse,
  logTotalTime,
  cleanupFiles,
  downloadFilesToTmpFolder
} from "../../utils.js";
import { Logger } from "@aws-lambda-powertools/logger";
const logger = new Logger({ serviceName: "AnytalesMovieCreateVideo" });

export async function handler(event) {
  const startTime = Date.now();

  try {
    // downloads the json job file from s3.
    const {bucket, key, jobToBeDone} = await getJobToBeDone(event);
    
    // do the job, whatever it is.
    const filePaths = await processJob(jobToBeDone, bucket, key);
    
    // cleanup the files.
    await cleanupFiles(bucket, key, filePaths);
    
    logTotalTime(startTime,"Total Function time: ");
    return createSuccessResponse(jobToBeDone);
  } catch (error) {
    logTotalTime(startTime,"Total Function time: ");
    return createErrorResponse({ error: error.message, stack: error.stack });
  }
}

async function processJob(jobToBeDone, bucket, key) {
  logger.info("jobs-to-be-done/jobs-to-be-done/createVideo", { jobToBeDone });

  // download the files to tmp folder.. sample code. 
  const filePaths = await downloadFilesToTmpFolder(bucket, [key]);
  console.log("filePaths", filePaths);
  return filePaths;
}
