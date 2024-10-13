import fs from "fs";
import { processVideo } from "../src/handlers/video/transcoder.js";
import { getMockJob } from "./mocks";
import { downloadAllFilesToTmpFolderReturnLocalPath } from "../src/handlers/video/createDownloadHelper";
// max is 10.
// Keep it low for testing, it merges this number of pages.  Makes it faster to do a full integration test.
const numberOfPages = 2;
describe("Transcoder Tests", () => {
  let jobToBeDone = getMockJob(numberOfPages);
  let detailsWithLocalPaths;
  let storyVideoPath;
  beforeAll(async () => {
    // Comment this line if you want more detail, it makes console.info not display.
    // These tests expect -final.jpg files to exist to download to createVideo.
    // If tests are failing make sure -final.jpg exist on s3. 
    jest.spyOn(console, "info").mockImplementation(() => {});
    detailsWithLocalPaths = await downloadAllFilesToTmpFolderReturnLocalPath(
      jobToBeDone.bucket,
      jobToBeDone
    );
    storyVideoPath = await processVideo(detailsWithLocalPaths);
  });

  it("should create a file that exists", () => {
    expect(fs.existsSync(storyVideoPath)).toBe(true);
  });

  it("should create a non-empty file", () => {
    const stats = fs.statSync(storyVideoPath);
    expect(stats.size).toBeGreaterThan(0);
  });
});
