const express = require("express");
const routes = require("./routes/orchestrator.routes");

const app = express();
app.use(express.json());
app.use("/", routes);
module.exports = app;
