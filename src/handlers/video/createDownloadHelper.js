import {
  removeTempFiles,
  downloadFilesToTmpFolder,
} from "../../utils.js";

export function addImageAndAudioPathsToDetails(jobToBeDone) {
  const details = jobToBeDone.details;

  const {
    key,
    filePrefix,
    startPage,
    endPage,
  } = jobToBeDone;

  for (let pageNum = startPage; pageNum <= endPage; pageNum++) {
    details[pageNum - 1].baseImagePath = `${key}/${filePrefix}${pageNum}-final.jpg`;
    details[pageNum - 1].baseAudioPath = `${key}/${filePrefix}${pageNum}.mp3`;
    details[pageNum - 1].localImagePath =
      `/tmp/${key}/${filePrefix}${pageNum}-final.jpg`;
    details[pageNum - 1].localAudioPath =
      `/tmp/${key}/${filePrefix}${pageNum}.mp3`;
    details[pageNum - 1].outputPath = `/tmp/${key}/`;
  }
  return details;
}

export function getFilesToDownloadFromDetails(details) {
  const fileNames = details.flatMap((detail) => [
    detail.baseImagePath,
    detail.baseAudioPath,
  ]);
  return fileNames;
}

export async function downloadAllFilesToTmpFolderReturnLocalPath(bucket,jobToBeDone) {
  let detailsWithLocalPaths = addImageAndAudioPathsToDetails(
    jobToBeDone,    
  );
  let keys = getFilesToDownloadFromDetails(detailsWithLocalPaths);

  // incase this failed for some reason.
  await removeTempFiles(jobToBeDone.key);
  // // download the files to tmp folder.. sample code.
  await downloadFilesToTmpFolder(bucket, keys, jobToBeDone.key);

  return detailsWithLocalPaths;
}