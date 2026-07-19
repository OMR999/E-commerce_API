import path from "path";
import fs from "fs";

export default (fileName: string): void => {
  let imageAbsPath = path.join(__dirname, "../../images/", fileName);
  console.log(imageAbsPath);
  fs.unlink(imageAbsPath, (err) => {
    if (err) {
      console.log("File deletion fail", err);
    } else {
      console.log("File deletion success");
    }
  });
};
