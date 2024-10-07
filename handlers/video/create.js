const {
  Logger,
  injectLambdaContext,
} = require("@aws-lambda-powertools/logger");
const { Metrics, logMetrics } = require("@aws-lambda-powertools/metrics");
const {
  Tracer,
  captureLambdaHandler,
} = require("@aws-lambda-powertools/tracer");
const middy = require("@middy/core");
const errorLogger = require("@middy/error-logger");
const AWS = require("aws-sdk");
const s3 = new AWS.S3();

const logger = new Logger({ serviceName: "createVideo" });
const tracer = new Tracer({ serviceName: "createVideo" });
const metrics = new Metrics({ namespace: "anytales-movie" });

const handler = async (event) => {
  logger.info("S3 Event received", { event });

  const record = event.Records[0];
  const bucket = record.s3.bucket.name;
  const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));

  logger.info(`File uploaded: ${key} in bucket ${bucket}`);

  try {
    const params = { Bucket: bucket, Key: key };
    const data = await s3.getObject(params).promise();
    const filePath = `/tmp/${key.split("/").pop()}`;

    require("fs").writeFileSync(filePath, data.Body);
    logger.info(`File downloaded to ${filePath}`);
  } catch (error) {
    logger.error("Error processing S3 event", { error });
    throw error;
  }

  return { statusCode: 200, body: JSON.stringify({ message: "Success" }) };
};

const middyHandler = middy(handler)
  .use(injectLambdaContext(logger, { logEvent: true }))
  .use(logMetrics(metrics, { captureColdStartMetric: true }))
  .use(captureLambdaHandler(tracer))
  .use(errorLogger());

module.exports.handler = middyHandler;
