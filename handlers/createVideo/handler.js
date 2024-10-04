exports.handler = async (event) => {
  const bucket = event.Records[0].s3.bucket.name;
  const key = event.Records[0].s3.object.key;

  if (!key.endsWith(".png") && !key.endsWith(".mp3")) {
    console.log("Not a PNG or MP3 file. Skipping...");
    return;
  }

  console.log(`Creating video from file: ${key} in bucket: ${bucket}`);

  // Example logic:
  // You can check if the corresponding MP3 and PNG are present and then trigger video creation.

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: `Video creation triggered for ${key}`,
    }),
  };
};
