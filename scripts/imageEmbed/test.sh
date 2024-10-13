#!/bin/bash
echo "Uploading test.json to S3"
# Set variables
FILE_NAME="282f71c6-fdea-4905-9c8d-51369c02e27e.json"
BUCKET_NAME="anytales-movie-dev"
S3_PATH="jobs-to-be-done/createImageWithPageText"

# Check if the file exists in the current directory
if [ ! -f "$FILE_NAME" ]; then
    echo "Error: File not found: $FILE_NAME"
    exit 1
fi

# Delete the file from S3 if it exists
echo "Attempting to delete existing file from S3..."
echo "s3://$BUCKET_NAME/$S3_PATH/$FILE_NAME"
aws s3 ls "s3://$BUCKET_NAME/$S3_PATH/$FILE_NAME"
aws s3 rm "s3://$BUCKET_NAME/$S3_PATH/$FILE_NAME"

# Upload the file to S3
echo "Uploading new file to S3..."
aws s3 cp "$FILE_NAME" "s3://$BUCKET_NAME/$S3_PATH/$FILE_NAME"

# Check if the upload was successful
if [ $? -eq 0 ]; then
    echo "File uploaded successfully to s3://$BUCKET_NAME/$S3_PATH/$FILE_NAME"
else
    echo "Error: Failed to upload the file."
    exit 1
fi
