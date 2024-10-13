# Anytales Movie Project


### AWS Organization: 
```
https://anytalesdev.signin.aws.amazon.com/console
```

### Sequence of Events
1. createImageWithPageText adds text to images.  Triggered by tasks/embedTextIntoImage/*.json
2. createVideo creates a video from the images and audio.  Triggered by tasks/createVideo/*.json
![Explanation of the process](/readme_images/overview.png)


### How embedTextIntoImage Works
1. Gets Page1.jpg
2. Uses options to override settings, and customFont can be used if there in the fonts directory.
3. Saves a new image with the title if if text is present.
4. Saves a new image with the pageText if text is present, will end in -final.jpg
5. Upload files to S3.
6. Cleans up local and json file that triggered event.

### How Create Video Works in general.
1. Gets Page1.mp3, Page1.jpg, creates a segment.
2. Iterates through the rest of the pages, and creates segments for each page.
3. Combines all the segments into a single file.
4. Uploads the file to S3.
5. Cleans up local and json file that triggered event.

### Explanation of the Architecture in general.
1. Client Makes a Request to NextJS, its a long running task.
2. NextJS creates some assets on S3, images, mp3 whatever you want to process.
3. Once the assets are created, a JSON file is created in the tasks/{event}/ folder. JSON file includes the details of the assets to be processed.
4. Client ends their connection.
5. Lambda Function is triggered by the JSON file that was created.
6. Lambda Function performs some kind of task. 
7. Lambda Function notifies a NextJS endpoint that the task is complete.
8. Lambda function deletes the JSON queue file that triggered the function.
![Explanation of the process](/readme_images/explained.png)


## Scripts to improve local development
```bash
sh ./test.sh image
```

```bash
sh ./test.sh video
```
- **`test`**: See package json for test options.

## Setup and Installation

```
nvm install
```
Install dependencies:

```
npm install
```

## Usage

### Deployment

This maybe required for it to work on AWS if you deploy from a different OS.. fine in the CI/CD pipeline.
```
rm -rf node_modules
npm install --os=linux --cpu=x64 sharp
```

In order to deploy the example, you need to run the following command:

```
serverless deploy
```

### Local development

The easiest way to develop and test your function is to use the Serverless Framework's `dev` command: aws-profile is the name of the profile in the ~/.aws/credentials file if you have multiple profiles.

```
serverless dev --aws-profile anytalesdev
```

When you are done developing, don't forget to run `serverless deploy` to deploy the function to the cloud.

## Additional Dependencies
```
brew install ffmpeg
brew install sharp
```

```
    if(process.env.IS_LOCAL){
      path = './opt/homebrew/bin/ffmpeg'      
    }
```

### Sharp
- Installed from https://serverlessrepo.aws.amazon.com/applications/us-east-1/987481058235/nodejs-sharp-lambda-layer


### Options for Sharp
You can override the defaults by passing in different options in the json file.

```
  "titleMagickOptions":{
    "fontSize": 16,    
    "customFont": "Lora-SemiBold.ttf", 
    "padding": 20,
    "color": "white",
    "backgroundColor": "none",
    "wrapTextMaxLength": 140,
    "size": 1176,
    "gravity": "north"
  },
  "pageTextMagickOptions": {  
    "fontSize": 16,
    "fontFamily": "Arial", 
    "padding": 20,
    "color": "white",
    "backgroundColor": "none",
    "wrapTextMaxLength": 140,
    "size": 1176
  }
```