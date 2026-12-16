import app from "./app/app.js";
import { connectToDB } from "./config/db.js";
import env from "./config/env.js";

await connectToDB();

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}...`);
});
