const fs = require("fs");
const path = require("path");
const { transcodeFile } = require("../handlers/video/transcoder");

describe("Transcoder Tests", () => {
  const testDir = path.join(__dirname, "./tmp");
  const testFilePath = path.join(testDir, "mockfile.mp3");

  beforeAll(() => {
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir);
    }

    fs.writeFileSync(testFilePath, "This is a mock MP3 file.");
  });

  afterAll(() => {
    fs.unlinkSync(testFilePath);
    fs.rmdirSync(testDir);
  });

  it("should transcode a file", async () => {
    const result = await transcodeFile(testFilePath);
    expect(result).toBeDefined();
    expect(result.toString()).toBe("This is a mock MP3 file.");
  });
});
