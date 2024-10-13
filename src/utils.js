import fs from "fs";
import { execSync } from "child_process";
import { pipeline } from "stream";
import { promisify } from "util";
import { Logger } from "@aws-lambda-powertools/logger";
import {
  S3Client,
  GetObjectCommand,
  DeleteObjectCommand, // Add this import
  HeadObjectCommand, // Add this import
  PutObjectCommand, // Add this import
} from "@aws-sdk/client-s3";
import crypto from "crypto";

import path from "path";
import { createReadStream } from "fs";

const logger = new Logger({ serviceName: "Utils" });
const s3Client = new S3Client({ region: process.env.AWS_REGION });
const pipelineAsync = promisify(pipeline);

export function getS3PathFromEvent(event) {
  const {
    s3: {
      bucket: { name: bucketName },
      object: { key },
    },
  } = event.Records[0];
  const decodedKey = decodeURIComponent(key.replace(/\+/g, " "));

  return { bucket: bucketName, key: decodedKey };
}

export async function downloadFilesToTmpFolder(bucket, keys, subfolder = "") {
  const promises = keys.map((key) =>
    downloadFileToTmpFolder(bucket, key, subfolder)
  );
  return await Promise.all(promises);
}

export async function downloadFileToTmpFolder(bucketName, key, subfolder = "") {
  console.info(`downloadFileToTmpFolder: ${bucketName}/${key}/${subfolder}`);

  const rootFolder = "/tmp";

  const startTime = Date.now();  
  const fileName = path.basename(key);

  // Generate a GUID if subfolder is not provided
  if (!subfolder) {
    subfolder = crypto.randomUUID();
  }

  const tmpSubfolderPath = path.join(rootFolder, subfolder);
  const tmpFilePath = path.join(tmpSubfolderPath, fileName);

  // Create subfolder if it doesn't exist
  await fs.promises.mkdir(tmpSubfolderPath, { recursive: true });

  // Check if file already exists and is greater than 0kb
  const fileExists = await fs.promises
    .access(tmpFilePath)
    .then(() => true)
    .catch(() => false);

  if (fileExists) {
    const stats = await fs.promises.stat(tmpFilePath);
    if (stats.size > 0) {
      logTotalTime(
        startTime,
        `Skipping download, file already exists: ${tmpFilePath} downloadFileToTmpFolder`
      );
      return { tmpFilePath, subfolder, fileName, rootFolder };
    }
  }

  console.info(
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

  logTotalTime(
    startTime,
    `File downloaded to: ${tmpFilePath}. downloadFileToTmpFolder`
  );

  return { tmpFilePath, subfolder, fileName, rootFolder };
}

export async function getJSONFileFromS3(bucketName, key) {
  const startTime = Date.now();

  console.info(`Reading JSON file from S3: ${bucketName}/${key}`);
  const getObjectParams = { Bucket: bucketName, Key: key };
  const getObjectCommand = new GetObjectCommand(getObjectParams);
  const response = await s3Client.send(getObjectCommand);
  const { Body: body } = response;

  if (!body) {
    throw new Error(`No content found for key: ${key}`);
  }

  const jsonString = await body.transformToString();

  console.info(`JSON content retrieved from S3: ${bucketName}/${key}`);
  logTotalTime(startTime, "getJSONFileFromS3");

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

export function logTotalTime(startTime, message = "") {
  const totalTime = endTime(startTime).totalTime;
  console.info(`${message}\nTotal time: ${totalTime}ms`);
}

export async function deleteFileFromS3(bucketName, key) {
  const startTime = Date.now();

  console.info(`Deleting file from S3: ${bucketName}/${key}`);

  const deleteParams = { Bucket: bucketName, Key: key };
  const deleteCommand = new DeleteObjectCommand(deleteParams);

  try {
    await s3Client.send(deleteCommand);
    console.info(`File successfully deleted from S3: ${bucketName}/${key}`);
    logTotalTime(startTime, "deleteFileFromS3");
    return true;
  } catch (error) {
    console.error(`Error deleting file from S3: ${bucketName}/${key}`, error);
    logTotalTime(startTime, "deleteFileFromS3");
    throw error;
  }
}

export async function removeTempFiles(folderPath) {
  console.info(`removeTempFiles: ${folderPath}`);

  const startTime = Date.now();
  const fullPath = path.join("/tmp", folderPath);

  try {
    if (
      await fs.promises
        .access(fullPath)
        .then(() => true)
        .catch(() => false)
    ) {
      await fs.promises.rm(fullPath, { recursive: true, force: true });
      console.info(`Deleted temporary folder: ${fullPath}`);
    } else {
      console.info(`Temporary folder does not exist: ${fullPath}`);
    }
  } catch (error) {
    console.error(`Failed to delete temporary folder: ${fullPath}`, error);
  }

  logTotalTime(startTime, "removeTempFiles");
}


export async function cleanupFiles(bucket, key) {  
  console.info(`cleanupFiles: ${bucket}/${key}`);
  await deleteFileFromS3(bucket, key);
  await removeTempFiles('/assets');
}

function convertTimestampForS3(timestamp) {
  return timestamp.replace(/[:.]/g, '_');
}

export async function getJobToBeDone(event) {
  const timestamp = convertTimestampForS3(event.Records[0].eventTime);
  const { bucket, key } = getS3PathFromEvent(event);
  const jobToBeDone = await getJSONFileFromS3(bucket, key);
  return { bucket, key, jobToBeDone, timestamp };
}

export async function checkS3FileExists(bucketName, key) {
  const startTime = Date.now();

  console.info(`Checking if file exists in S3: ${bucketName}/${key}`);

  const headObjectParams = { Bucket: bucketName, Key: key };
  const headObjectCommand = new HeadObjectCommand(headObjectParams);

  try {
    await s3Client.send(headObjectCommand);
    console.info(`File exists in S3: ${bucketName}/${key}`);
    logTotalTime(startTime, "checkS3FileExists");
    return true;
  } catch (error) {
    if (error.name === "NotFound") {
      console.info(`File does not exist in S3: ${bucketName}/${key}`);
      logTotalTime(startTime, "checkS3FileExists");
      return false;
    }
    console.error(
      `Error checking file existence in S3: ${bucketName}/${key}`,
      error
    );
    logTotalTime(startTime, "checkS3FileExists");
    throw error;
  }
}

export async function deleteS3FileIfExists(bucketName, key) {
  const startTime = Date.now();

  console.info(
    `Checking and potentially deleting file from S3: ${bucketName}/${key}`
  );

  const fileExists = await checkS3FileExists(bucketName, key);

  if (fileExists) {
    await deleteFileFromS3(bucketName, key);
    console.info(`File existed and was deleted from S3: ${bucketName}/${key}`);
  } else {
    console.info(
      `File did not exist in S3, no deletion necessary: ${bucketName}/${key}`
    );
  }

  logTotalTime(startTime, "deleteS3FileIfExists");
}

export async function uploadFileToS3(bucketName, key, localFilePath) {
  const startTime = Date.now();

  console.info(
    `Uploading file to S3: ${bucketName}/${key} from ${localFilePath}`
  );

  try {
    const fileStream = createReadStream(localFilePath);
    const uploadParams = {
      Bucket: bucketName,
      Key: key,
      Body: fileStream,
    };

    const command = new PutObjectCommand(uploadParams);
    await s3Client.send(command);

    console.info(`File successfully uploaded to S3: ${bucketName}/${key}`);
    logTotalTime(startTime, "uploadFileToS3");
    return true;
  } catch (error) {
    console.error(`Error uploading file to S3: ${bucketName}/${key}`, error);
    logTotalTime(startTime, "uploadFileToS3");
    throw error;
  }
}

export async function uploadJSONToS3(bucketName, key, jsonObject) {
  const startTime = Date.now();

  console.info(`Uploading JSON object to S3: ${bucketName}/${key}`);

  try {
    const jsonString = JSON.stringify(jsonObject);
    const uploadParams = {
      Bucket: bucketName,
      Key: key,
      Body: jsonString,
      ContentType: 'application/json',
    };

    const command = new PutObjectCommand(uploadParams);
    await s3Client.send(command);

    console.info(`JSON object successfully uploaded to S3: ${bucketName}/${key}`);
    logTotalTime(startTime, "uploadJSONToS3");
    return true;
  } catch (error) {
    console.error(`Error uploading JSON object to S3: ${bucketName}/${key}`, error);
    logTotalTime(startTime, "uploadJSONToS3");
    throw error;
  }
}


export function executeCommand(cmd='ls /opt/nodejs/node_modules/sharp') {
  console.log('--------------executeCommand-------------------')
  try {
    // Execute the 'magick -list font' command synchronously
    // const output = execSync('magick -list font', { stdio: 'pipe' });
    const output = execSync(cmd, { stdio: 'pipe' });

    // Convert the buffer to a string and log it
    console.log(output.toString());
    // Convert the buffer to a string and log it
    // console.log(output.toString());
  } catch (error) {
    console.error(`Error executing command: ${error.message}`);
  }
}
