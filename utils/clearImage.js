const path = require("path");
const fs = require("fs");

module.exports = (fileName) => {
  let imageAbsPath = path.join(__dirname, "../images/", fileName);
  console.log(imageAbsPath);
  fs.unlink(imageAbsPath, (err) => {
    if (err) {
      console.log("file Deletion fail", err);
    } else {
      console.log("file Deletion success");
    }
  });
};
