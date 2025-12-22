import dotenv from "dotenv";
import { app } from "./app.js";
import connectDB from "./config/db.js";
import { startEtaWorker } from "./workers/etaWorker.js";

dotenv.config({
  path: "./.env",
});

connectDB()
  .then(() => {
    const PORT = process.env.PORT || 8000;

    app.listen(PORT, () => {
      console.log(`Server is running at port: ${PORT}`);
      startEtaWorker();

      
    });
  })
  .catch((error) => {
    console.error("MONGO db connection failed !!!", error);
  });

