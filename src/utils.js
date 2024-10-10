import fs from "fs";
import { pipeline } from "stream";
import { promisify } from "util";
import { Logger } from "@aws-lambda-powertools/logger";
import {
  S3Client,
  GetObjectCommand,
  DeleteObjectCommand, // Add this import
} from "@aws-sdk/client-s3";
import crypto from "crypto";

import path from "path";

const logger = new Logger({ serviceName: "AnytalesMovieUtils" });
const s3Client = new S3Client({ region: process.env.AWS_REGION });
const pipelineAsync = promisify(pipeline);

export function getS3PathFromEvent(event) {
  const {
    bucket,
    object: { key },
  } = event.Records[0].s3;
  const decodedKey = decodeURIComponent(key.replace(/\+/g, " "));

  return { bucket, key: decodedKey };
}

export async function downloadFilesToTmpFolder(bucket, keys, subfolder = "") {
  const promises = keys.map((key) =>
    downloadFileToTmpFolder(bucket, key, subfolder)
  );
  return await Promise.all(promises);
}

export async function downloadFileToTmpFolder(bucket, key, subfolder = "") {
  console.log(
    "---------------------------------------downloadFileToTmpFolder---------------------------------------------------"
  );
  const rootFolder = "/tmp";

  const startTime = Date.now();
  const bucketName = bucket.name;
  const fileName = path.basename(key);

  // Generate a GUID if subfolder is not provided
  if (!subfolder) {
    subfolder = crypto.randomUUID();
  }

  const tmpSubfolderPath = path.join(rootFolder, subfolder);
  const tmpFilePath = path.join(tmpSubfolderPath, fileName);

  // Create subfolder if it doesn't exist
  await fs.promises.mkdir(tmpSubfolderPath, { recursive: true });
  console.log(
    `Starting download from S3: ${bucketName}/${key}\nSaving to: ${tmpFilePath}`
  );
  const getObjectParams = { Bucket: bucketName, Key: key };
  const getObjectCommand = new GetObjectCommand(getObjectParams);
  const response = await s3Client.send(getObjectCommand);
  const { Body: body } = response;

  if (!body) {
    throw new Error(`No content found for key: ${key}`);
  }

  await pipelineAsync(body, fs.createWriteStream(tmpFilePath));

  console.log(`File downloaded to: ${tmpFilePath}.\n`);
  logTotalTime(startTime, "downloadFileToTmpFolder Total time: ");

  return { tmpFilePath, subfolder, fileName, rootFolder };
}

export async function getJSONFileFromS3(bucket, key) {
  console.log(
    "---------------------------------------getJSONFileFromS3---------------------------------------------------"
  );
  const startTime = Date.now();

  const bucketName = bucket.name;
  console.log(`Reading JSON file from S3: ${bucketName}/${key}`);
  const getObjectParams = { Bucket: bucketName, Key: key };
  const getObjectCommand = new GetObjectCommand(getObjectParams);
  const response = await s3Client.send(getObjectCommand);
  const { Body: body } = response;

  if (!body) {
    throw new Error(`No content found for key: ${key}`);
  }

  const jsonString = await body.transformToString();

  console.info(`JSON content retrieved from S3: ${bucketName}/${key}`);
  logTotalTime(startTime, "getJSONFileFromS3 Total time: ");

  return JSON.parse(jsonString);
}
export function endTime(startTime) {
  const endTime = Date.now();
  const totalTime = endTime - startTime;
  return { totalTime, endTime };
}

export function createSuccessResponse(data = {}) {
  return {
    statusCode: 200,
    body: JSON.stringify(data),
  };
}

export function createErrorResponse(error) {
  logger.error("An error occurred", error);
  return {
    statusCode: 500,
    body: JSON.stringify({ message: "Internal Server Error" }),
  };
}

export function logTotalTime(startTime, message = "Total time: ") {
  const totalTime = endTime(startTime).totalTime;
  console.info(`${message}${totalTime}ms`);
}

export async function deleteFileFromS3(bucket, key) {
  console.log(
    "---------------------------------------deleteFileFromS3---------------------------------------------------"
  );
  const startTime = Date.now();

  const bucketName = bucket.name;
  console.log(`Deleting file from S3: ${bucketName}/${key}`);

  const deleteParams = { Bucket: bucketName, Key: key };
  const deleteCommand = new DeleteObjectCommand(deleteParams);

  try {
    await s3Client.send(deleteCommand);
    console.info(`File successfully deleted from S3: ${bucketName}/${key}`);
    logTotalTime(startTime, "deleteFileFromS3 Total time: ");
    return true;
  } catch (error) {
    console.error(`Error deleting file from S3: ${bucketName}/${key}`, error);
    logTotalTime(startTime, "deleteFileFromS3 Total time: ");
    throw error;
  }
}

async function removeTempFiles(filePaths) {
  console.log(
    "---------------------------------------removeTempFiles---------------------------------------------------"
  );
  const startTime = Date.now();
  for (const file of filePaths) {
    if (file.tmpFilePath) {
      try {
        await fs.promises.unlink(file.tmpFilePath);
        console.info(`Deleted temporary file: ${file.tmpFilePath}`);
        logTotalTime(startTime, "removeTempFiles Total time: ");
      } catch (error) {
        console.error(
          `Failed to delete temporary file: ${file.tmpFilePath}`,
          error
        );
        logTotalTime(startTime, "removeTempFiles Total time: ");
      }
    }
  }
}

export async function cleanupFiles(bucket, key, filePaths=[]) {
  await deleteFileFromS3(bucket, key);
  if (filePaths.length > 0) {
    await removeTempFiles(filePaths);
  }else{
    console.log("filePaths not provided. No file paths to cleanup..");
  }
}

export async function getJobToBeDone(event) {
  const { bucket, key } = getS3PathFromEvent(event);
  const jobToBeDone = await getJSONFileFromS3(bucket, key);
  return {bucket, key, jobToBeDone};
}