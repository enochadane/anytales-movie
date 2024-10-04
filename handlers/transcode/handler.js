exports.handler = async (event) => {
  const bucket = event.Records[0].s3.bucket.name;
  const key = event.Records[0].s3.object.key;

  if (!key.endsWith(".mp3")) {
    console.log("Not an MP3 file. Skipping...");
    return;
  }

  console.log(`Transcoding MP3 file: ${key} from bucket: ${bucket}`);

  // Here, you would implement your actual transcoding logic

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: `Successfully transcoded ${key}`,
    }),
  };
};
