const fs = require("fs");

exports.transcodeFile = async (filePath) => {
  return fs.readFileSync(filePath);
};
