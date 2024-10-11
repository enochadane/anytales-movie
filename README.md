# Anytales Movie Project

## Overview
This is a **Serverless** project built to deploy and manage Lambda functions on AWS. It also uses **Jest** for testing. The project integrates AWS services and the AWS Lambda Powertools package for logging, metrics, and tracing.

## Project Structure
- **Serverless Framework**: Manages deployment and configuration for AWS Lambda functions.
- **Jest**: Used for running unit tests.
- **AWS Lambda Powertools**: Provides utilities for structured logging, custom metrics, and distributed tracing in Lambda functions.
- **Middy Middleware**: Middleware for AWS Lambda functions to handle common concerns such as error logging.

## Requirements
- **Node.js**: The project uses **Node.js LTS Iron** version. It's recommended to use **nvm** to manage Node versions. The required version is specified in the `.nvmrc` file.
- **AWS CLI**: Configured with proper credentials for deployment.

## Scripts

- **`test`**: Runs all unit tests using Jest.
  ```bash
  npm run test

## Setup and Installation

Clone the repository:

```
https://github.com/Wocketship-Labs/anytales-movie.git
```

Navigate to the project directory:

```
cd anytales-movie
```

Install the correct Node.js version using nvm:

```
nvm install
```

Install dependencies:

```
npm install
```

## Usage

### Deployment

In order to deploy the example, you need to run the following command:

```
serverless deploy
```

After running deploy, you should see output similar to:

```
Deploying "aws-node" to stage "dev" (us-west-2)

✔ Service deployed to stack aws-node-dev (90s)

functions:
  hello: aws-node-dev-hello (1.5 kB)
```

### Invocation

After successful deployment, you can invoke the deployed function by using the following command:

```
serverless invoke --function functionName
```

### Local development

The easiest way to develop and test your function is to use the Serverless Framework's `dev` command: aws-profile is the name of the profile in the ~/.aws/credentials file if you have multiple profiles.

```
serverless dev --aws-profile anytalesdev
```

This will start a local emulator of AWS Lambda and tunnel your requests to and from AWS Lambda, allowing you to interact with your function as if it were running in the cloud.

Now you can invoke the function as before, but this time the function will be executed locally. Now you can develop your function locally, invoke it, and see the results immediately without having to re-deploy.

To invoke it, do the following, this will upload a json file to the jobs-to-be-done/createVideo folder, triggering the lambda function locally. 
```
cd scripts
sh ./test.sh
```


When you are done developing, don't forget to run `serverless deploy` to deploy the function to the cloud.

## Additional Dependencies
```
brew install ffmpeg
```

```
    if(process.env.IS_LOCAL){
      path = './opt/homebrew/bin/ffmpeg'      
    }
```

### Explanation of the Architecture
1. Client Makes a Request to NextJS, its a long running task.
2. NextJS creates some assets on S3, images, mp3 whatever you want to process.
3. Once the assets are created, a JSON file is created in the jobs-to-be-done/image-to-text/ folder. JSON file includes the details of the assets to be processed.
4. Client ends their connection.
5. Lambda Function is triggered by the JSON file that was created.
6. Lambda Function performs some kind of task. 
7. Lambda Function notifies a NextJS endpoint that the task is complete.
8. Lambda function deletes the JSON queue file that triggered the function.
![Explanation of the process](explained.png)


### How Create Video Works in general.
1. Gets Page1.mp3, Page1.jpg, creates a segment.
2. Iterates through the rest of the pages, and creates segments for each page.
3. Combines all the segments into a single file.
4. Uploads the file to S3.
5. Cleans up local and json file that triggered event.


