import fs from "fs";

export const transcodeFile = async (filePath) => {
  return fs.readFileSync(filePath);
};
