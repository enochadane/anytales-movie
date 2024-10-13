import { processImages } from "../src/handlers/image/embedTextIntoImage.js";
import { getMockJob } from "./mocks.js";
import {
  downloadAllFilesToTmpFolderReturnLocalPath,
} from "../src/handlers/image/createDownloadHelper.js";
// max is 10.
// Keep it low for testing, it merges this number of pages.  Makes it faster to do a full integration test.
const numberOfPages = 2;
describe("Transcoder Tests", () => {
  let jobToBeDone = getMockJob(numberOfPages);  
  let detailsWithLocalPaths;
  beforeAll(async () => {    
    // Comment this line if you want more detail, it makes console.info not display.
    // jest.spyOn(console, "info").mockImplementation(() => {});
    detailsWithLocalPaths = await downloadAllFilesToTmpFolderReturnLocalPath(jobToBeDone.bucket, jobToBeDone);        
  });

  it("should create an image with page text", async () => {
    const totalPages = await processImages(
      detailsWithLocalPaths,      
      jobToBeDone.title_magick_options,
      jobToBeDone.page_text_magick_options      
    );
    
    expect(totalPages.length).toBe(numberOfPages);    
  });
});
