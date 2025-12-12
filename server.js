const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const analyzeRoutes = require("./routes/analyzeRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/analyze", analyzeRoutes);

app.listen(process.env.PORT || 5000, () => {
  console.log("Backend running on port 5000");
});
