const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const {
  listFolders,
  createFolder,
  renameFolder,
  deleteFolder
} = require("../controllers/folderController");

// Apply userAuth to each endpoint directly
router.get("/folders", userAuth, listFolders);
router.post("/folders", userAuth, createFolder);
router.put("/folders/:id", userAuth, renameFolder);
router.delete("/folders/:id", userAuth, deleteFolder);

module.exports = router;
