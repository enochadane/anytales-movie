import { getJSONFileFromS3 } from "../../utils.js";
export function addImageAndAudioPathsToDetails(jobToBeDone, details) {
  const {
    key,
    file_prefix: filePrefix,
    start_page: startPage,
    end_page: endPage,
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

export async function getDetailsFromS3(jobToBeDone, bucket) {
  const key = jobToBeDone.key;

  const details = await getJSONFileFromS3(
    bucket,
    `${key}/${jobToBeDone.json_details}`
  );
  return details;
}
