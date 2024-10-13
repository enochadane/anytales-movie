import fs from "fs";
import { createImagesWithText } from "../src/handlers/image/createImageWithPageText.js";
import { getMockJob, getMockDetails } from "./mocks";
import {
  addImagePathsToDetails,
  getFilesToDownloadFromDetails,
} from "../src/handlers/image/createDownloadHelper";
import { removeTempFiles, downloadFilesToTmpFolder } from "../src/utils";
// max is 10.
// Keep it low for testing, it merges this number of pages.  Makes it faster to do a full integration test.
const numberOfPages = 2;
describe("Transcoder Tests", () => {
  let jobToBeDone = getMockJob(numberOfPages);
  let details = getMockDetails(numberOfPages);
  let detailsWithLocalPaths;
  beforeAll(async () => {
    // Comment this line if you want more detail, it makes console.info not display.
    // jest.spyOn(console, "info").mockImplementation(() => {});
    await removeTempFiles(jobToBeDone.key);
    jobToBeDone["details"] = details;

    detailsWithLocalPaths = addImagePathsToDetails(jobToBeDone);

    let keys = getFilesToDownloadFromDetails(detailsWithLocalPaths);
    const bucket = jobToBeDone.bucket;
    await downloadFilesToTmpFolder(bucket, keys, jobToBeDone.key);
  });

  it("should create an image with page text", async () => {
    const totalPages = await createImagesWithText(
      detailsWithLocalPaths,      
      jobToBeDone.title_magick_options,
      jobToBeDone.page_text_magick_options      
    );
    
    expect(totalPages.length).toBe(numberOfPages);    
  });
});
