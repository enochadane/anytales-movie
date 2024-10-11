import fs from "fs";
import { transcodeFile } from "../src/handlers/video/transcoder.js";
import { getMockJob, getMockDetails } from './mocks';
import { addImageAndAudioPathsToDetails, getFilesToDownloadFromDetails } from '../src/handlers/video/createDownloadHelper';
import { removeTempFiles,downloadFilesToTmpFolder,getDetailsFromS3 } from '../src/utils';

const numberOfPages = 2;
describe("Transcoder Tests", () => {  
  let localPaths;   
  
  let jobToBeDone = getMockJob(numberOfPages);
  let details = getMockDetails(numberOfPages);
  let detailsWithLocalPaths;
  beforeAll(async () => { 
    jest.spyOn(console, 'info').mockImplementation(() => {});
    await removeTempFiles(jobToBeDone.key);

    console.log(details);
    detailsWithLocalPaths = addImageAndAudioPathsToDetails(jobToBeDone, details);
    let fileNames = getFilesToDownloadFromDetails(detailsWithLocalPaths);    
    const bucket = jobToBeDone.bucket
    await downloadFilesToTmpFolder(bucket, fileNames, jobToBeDone.key);   
    // console.log(detailsWithLocalPaths);
  });

  afterAll(async () => {
    // await removeTempFiles(jobToBeDone.key);
  });

  it("should transcode a file", async () => {
    const storyFile = `${detailsWithLocalPaths[0].outputPath}/story.mp4`;
    const combinedVideoPath = await transcodeFile(detailsWithLocalPaths);
    
    // Remove any double slashes from both paths
    const normalizedStoryFile = storyFile.replace(/\/+/g, '/');
    const normalizedCombinedVideoPath = combinedVideoPath.replace(/\/+/g, '/');
    
    expect(normalizedCombinedVideoPath).toEqual(normalizedStoryFile);
    
    // Check if file exists and is not empty
    expect(fs.existsSync(combinedVideoPath)).toBe(true);
    const stats = fs.statSync(combinedVideoPath);
    expect(stats.size).toBeGreaterThan(0);
  });
});
