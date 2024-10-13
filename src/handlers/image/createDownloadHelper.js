import {
  removeTempFiles,
  downloadFilesToTmpFolder,
} from "../../utils.js";

export function addImagePathsToDetails(jobToBeDone) {
  const details = jobToBeDone.details;  
  console.log(jobToBeDone);
  const {
    key,
    filePrefix,
    startPage,
    endPage,
  } = jobToBeDone;

  for (let pageNum = startPage; pageNum <= endPage; pageNum++) {
    details[pageNum - 1].baseImagePath = `${key}/${filePrefix}${pageNum}.jpg`;
    `/tmp/${key}/${filePrefix}${pageNum}.jpg`;
    details[pageNum - 1].localImagePath =
      `/tmp/${key}/${filePrefix}${pageNum}.jpg`;
    details[pageNum - 1].outputPath = `/tmp/${key}/`;
  }

  return details;
}

export function getFilesToDownloadFromDetails(details) {
  const fileNames = details.flatMap((detail) => [detail.baseImagePath]);
  return fileNames;
}

export async function downloadAllFilesToTmpFolderReturnLocalPath(bucket, jobToBeDone) {
  let detailsWithLocalPaths = addImagePathsToDetails(
    jobToBeDone,    
  );
  
  const keys = getFilesToDownloadFromDetails(detailsWithLocalPaths);

  // incase this failed for some reason.
  await removeTempFiles(jobToBeDone.key);
  // // download the files to tmp folder.. sample code.
  await downloadFilesToTmpFolder(bucket, keys, jobToBeDone.key);

  return detailsWithLocalPaths;
}

