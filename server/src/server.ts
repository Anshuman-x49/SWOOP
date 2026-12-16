import "./config/db.js";
import app from "./app/app.js";
import env from "./config/env.js";

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}...`);
});
