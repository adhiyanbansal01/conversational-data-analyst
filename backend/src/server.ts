import dotenv from "dotenv";
import path from "node:path";
import { app } from "./app";

dotenv.config({ path: path.resolve(process.cwd(), "../.env") });

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
