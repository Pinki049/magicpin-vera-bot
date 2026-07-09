const express = require("express");
const router = express.Router();

const { metadata } = require("../controllers/metadata.controller");

router.get("/", metadata);

module.exports = router;