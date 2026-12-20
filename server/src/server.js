import 'dotenv/config';
import { createApp } from './app.js';
import { connect } from './config/db.js';

const port = process.env.PORT ?? 5000;
const uri = process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/job_tracker';

await connect(uri);
console.log(`connected to ${uri}`);

createApp().listen(port, () => console.log(`api on http://localhost:${port}`));
