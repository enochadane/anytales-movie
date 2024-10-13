import {
  getJobToBeDone,
  createSuccessResponse,
  createErrorResponse,
  logTotalTime,
  deleteFileFromS3,
  removeTempFiles,
  downloadFilesToTmpFolder,
  deleteS3FileIfExists,
  uploadFileToS3,
  uploadJSONToS3,
  executeCommand
} from "../../utils.js";
import { Logger } from "@aws-lambda-powertools/logger";
import {
  addImagePathsToDetails,
  getFilesToDownloadFromDetails,  
} from "./createDownloadHelper.js";
import { createImagesWithText } from "./createImageWithPageText.js";
const logger = new Logger({ serviceName: "createImageWithPageText" });

export async function handler(event) {
  const startTime = Date.now();
  logger.info("event", { event });
  try {

    executeCommand();
    // downloads the json job file from s3.
    const { bucket, key, jobToBeDone } = await getJobToBeDone(event);

    const pages = await processJob(jobToBeDone, bucket);
    if (!pages && pages.length == 0) {
      throw new Error("Failed to create images");
    }
    
    for(let page of pages) {
      await uploadImageToS3(bucket, page);
    }
    await triggerVideoCreate(bucket,jobToBeDone);
    await deleteImageJobToBeDoneTriggerFile(bucket, key);

    logTotalTime(startTime, "Total Function time: ");
    return createSuccessResponse(jobToBeDone);
  } catch (error) {
    logTotalTime(startTime, "Total Function: ");
    return createErrorResponse({ error: error.message, stack: error.stack });
  }
}
async function triggerVideoCreate(bucket, jobToBeDone) {
  await uploadJSONToS3(bucket, `jobs-to-be-done/createVideo/${jobToBeDone.storyUuid}.json`, jobToBeDone);
}

async function deleteImageJobToBeDoneTriggerFile(bucket, key){
  await deleteFileFromS3(bucket, key);
}

async function uploadImageToS3(bucket, page) {
  console.log('uploading: ', page);
  const s3Destination = page.replace(/^\/tmp\//, "");
  console.info("s3Destination", s3Destination);
  await deleteS3FileIfExists(bucket, s3Destination);  
  await uploadFileToS3(bucket, s3Destination, page);
}

async function processJob(jobToBeDone, bucket) {
  logger.info("jobs-to-be-done/jobs-to-be-done/createImageWithPageText", { jobToBeDone });
  
  let detailsWithLocalPaths = addImagePathsToDetails(
    jobToBeDone,    
  );
  let keys = getFilesToDownloadFromDetails(detailsWithLocalPaths);

  // incase this failed for some reason.
  await removeTempFiles(jobToBeDone.key);
  // // download the files to tmp folder.. sample code.
  await downloadFilesToTmpFolder(bucket, keys, jobToBeDone.key);

  return await createImagesWithText(detailsWithLocalPaths, jobToBeDone.title_magick_options, jobToBeDone.page_text_magick_options);  
}
