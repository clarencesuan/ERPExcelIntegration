import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth";
import { metadataRouter } from "./routes/metadata";
import { submitRouter } from "./routes/submit";

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(cors({ origin: ["https://localhost:3000"], credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/metadata", metadataRouter);
app.use("/api/submit", submitRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`NeuREO backend listening on ${port}`);
});
