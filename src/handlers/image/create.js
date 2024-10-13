import {
  getJobToBeDone,
  createSuccessResponse,
  createErrorResponse,
  logTotalTime,
  deleteFileFromS3,
  deleteS3FileIfExists,
  uploadFileToS3,
  uploadJSONToS3,
} from "../../utils.js";
import { Logger } from "@aws-lambda-powertools/logger";
import {
  downloadAllFilesToTmpFolderReturnLocalPath,  
} from "./createDownloadHelper.js";
import { processImages } from "./embedTextIntoImage.js";
const logger = new Logger({ serviceName: "embedTextIntoImage" });

export async function handler(event) {
  const startTime = Date.now();
  logger.info("event", { event });
  try {
    
    // downloads the json job file from s3.
    const { bucket, key, jobToBeDone, timestamp } = await getJobToBeDone(event);
    console.log('timestamp', timestamp);
    await processJob(jobToBeDone, bucket);
    
    await triggerVideoCreate(bucket,jobToBeDone);    
    await deleteImageJobToBeDoneTriggerFile(bucket, key);

    logTotalTime(startTime, "Total Function time: ");
    return createSuccessResponse(jobToBeDone);
  } catch (error) {
    logTotalTime(startTime, "Total Function: ");
    return createErrorResponse({ error: error.message, stack: error.stack });
  }
}

async function processJob(jobToBeDone, bucket) {
  logger.info(`tasks/tasks/embedTextIntoImage - ${jobToBeDone.storyUuid}, ${jobToBeDone.title_magick_options}, ${jobToBeDone.page_text_magick_options}`);
  
  const detailsWithLocalPaths = await downloadAllFilesToTmpFolderReturnLocalPath(bucket, jobToBeDone);
  const textEmbeddedImages = await processImages(detailsWithLocalPaths, jobToBeDone.title_magick_options, jobToBeDone.page_text_magick_options);  

  if (!textEmbeddedImages && textEmbeddedImages.length == 0) {
    throw new Error("Failed to create images");
  }
  
  for(let image of textEmbeddedImages) {
    await uploadImageToS3(bucket, image);
  }

  return textEmbeddedImages;
}

async function triggerVideoCreate(bucket, jobToBeDone) {
  await uploadJSONToS3(bucket, `tasks/createVideo/${jobToBeDone.storyUuid}.json`, jobToBeDone);
}

async function deleteImageJobToBeDoneTriggerFile(bucket, key){
  await deleteFileFromS3(bucket, key);
}

async function uploadImageToS3(bucket, page) {  
  const s3Destination = page.replace(/^\/tmp\//, "");
  await deleteS3FileIfExists(bucket, s3Destination);  
  await uploadFileToS3(bucket, s3Destination, page);
}

