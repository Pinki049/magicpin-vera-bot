const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/health.routes");
const metadataRoutes = require("./routes/metadata.routes");
const contextRoutes = require("./routes/context.routes");
const tickRoutes = require("./routes/tick.routes");
const replyRoutes = require("./routes/reply.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/v1/healthz", healthRoutes);
app.use("/v1/metadata", metadataRoutes);
app.use("/v1/context", contextRoutes);
app.use("/v1/tick", tickRoutes);
app.use("/v1/reply", replyRoutes);

module.exports = app;