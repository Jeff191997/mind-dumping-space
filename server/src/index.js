import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';

dotenv.config({ quiet: true });

const app = express();
const host = '127.0.0.1';
const port = Number(process.env.PORT || 3001);

app.use(helmet());
app.use(cors({ origin: ['http://localhost:5173'] }));

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.listen(port, host, () => {
  console.log(`API listening at http://${host}:${port}`);
});
