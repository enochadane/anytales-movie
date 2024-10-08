import fs from "fs";
import { pipeline } from "stream";
import { promisify } from "util";

import { Logger, injectLambdaContext } from "@aws-lambda-powertools/logger";
import { Metrics, logMetrics } from "@aws-lambda-powertools/metrics";
import { Tracer, captureLambdaHandler } from "@aws-lambda-powertools/tracer";
import middy from "@middy/core";
import errorLogger from "@middy/error-logger";
import {
  S3Client,
  GetObjectCommand,
  GetObjectCommandOutput,
} from "@aws-sdk/client-s3";

const logger = new Logger({ serviceName: "createVideo" });
const tracer = new Tracer({ serviceName: "createVideo" });
const metrics = new Metrics({ namespace: "anytales-movie" });

const s3Client = new S3Client({ region: process.env.AWS_REGION });
const pipelineAsync = promisify(pipeline);

const handler = async (event: any) => {
  logger.info("S3 Event received", { event });

  const {
    bucket,
    object: { key },
  } = event.Records[0].s3;
  const decodedKey = decodeURIComponent(key.replace(/\+/g, " "));

  logger.info(`File uploaded: ${decodedKey} in bucket ${bucket}`);

  try {
    const getObjectParams = { Bucket: bucket, Key: decodedKey };
    const getObjectCommand = new GetObjectCommand(getObjectParams);
    const response: GetObjectCommandOutput =
      await s3Client.send(getObjectCommand);
    const { Body } = response;

    if (!(Body instanceof ReadableStream) && Body !== null) {
      throw new Error(`No content found for key: ${decodedKey}`);
    }

    const filePath = `/tmp/${decodedKey.split("/").pop()}`;

    await pipelineAsync(Body as ReadableStream, fs.createWriteStream(filePath));
    logger.info(`File downloaded to ${filePath}`);

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "Success" }),
    };
  } catch (error) {
    logger.error("Error processing S3 event", { error });
    throw error;
  }
};

const middyHandler = middy(handler)
  .use(injectLambdaContext(logger, { logEvent: true }))
  .use(logMetrics(metrics, { captureColdStartMetric: true }))
  .use(captureLambdaHandler(tracer))
  .use(errorLogger());

export { middyHandler as handler };
