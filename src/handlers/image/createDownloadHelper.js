export function addImagePathsToDetails(jobToBeDone) {
  const details = jobToBeDone.details;
  const {
    key,
    file_prefix: filePrefix,
    start_page: startPage,
    end_page: endPage,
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
