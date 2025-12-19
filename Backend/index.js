import dotenv from "dotenv";
import { app } from "./app.js";
import connectDB from "./config/db.js";
import { startEtaWorker } from "./workers/etaWorker.js";

dotenv.config({
  path: "./.env",
});

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server is running at port:${process.env.PORT}`);
      startEtaWorker();
    });
  })
  .catch((error) => {
    console.log("MONGO db connection failed !!!", err);
  });
