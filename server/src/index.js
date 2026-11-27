import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { connectDB } from './config/db.js';

const app = express();
const host = '127.0.0.1';

app.use(helmet());
app.use(cors({ origin: ['http://localhost:5173'] }));

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

try {
  await connectDB();

  const port = Number(process.env.PORT || 3001);
  app.listen(port, host, () => {
    console.log(`API listening at http://${host}:${port}`);
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
