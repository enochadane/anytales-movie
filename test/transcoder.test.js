import fs from "fs";
import { transcodeFile } from "../src/handlers/video/transcoder.js";
import { getMockJob, getMockDetails } from "./mocks";
import {
  addImageAndAudioPathsToDetails,
  getFilesToDownloadFromDetails,
} from "../src/handlers/video/createDownloadHelper";
import {
  removeTempFiles,
  downloadFilesToTmpFolder,
  getDetailsFromS3,
} from "../src/utils";
// max is 10.
// Keep it low for testing, it merges this number of pages.  Makes it faster to do a full integration test.
const numberOfPages = 2;
describe("Transcoder Tests", () => {
  let jobToBeDone = getMockJob(numberOfPages);
  let details = getMockDetails(numberOfPages);
  let detailsWithLocalPaths;
  beforeAll(async () => {
    // Comment this line if you want more detail, it makes console.info not display.
    jest.spyOn(console, "info").mockImplementation(() => {});
    await removeTempFiles(jobToBeDone.key);

    detailsWithLocalPaths = addImageAndAudioPathsToDetails(
      jobToBeDone,
      details
    );
    let fileNames = getFilesToDownloadFromDetails(detailsWithLocalPaths);
    const bucket = jobToBeDone.bucket;
    await downloadFilesToTmpFolder(bucket, fileNames, jobToBeDone.key);
  });

  describe("Transcoded File Tests", () => {
    let combinedVideoPath;

    beforeAll(async () => {
      combinedVideoPath = await transcodeFile(detailsWithLocalPaths);
    });

    it("should create the transcoded file in the correct location", () => {
      const storyFile = `${detailsWithLocalPaths[0].outputPath}/story.mp4`;
      const normalizedStoryFile = storyFile.replace(/\/+/g, "/");
      const normalizedCombinedVideoPath = combinedVideoPath.replace(
        /\/+/g,
        "/"
      );

      expect(normalizedCombinedVideoPath).toEqual(normalizedStoryFile);
    });

    it("should create a file that exists", () => {
      expect(fs.existsSync(combinedVideoPath)).toBe(true);
    });

    it("should create a non-empty file", () => {
      const stats = fs.statSync(combinedVideoPath);
      expect(stats.size).toBeGreaterThan(0);
    });
  });
});
