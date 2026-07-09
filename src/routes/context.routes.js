const express = require("express");

const router = express.Router();

const {
    context
} = require("../controllers/context.controller");

router.post("/", context);

module.exports = router;