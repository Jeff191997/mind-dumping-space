import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { connectDB } from './config/db.js';
import { getJwtSecret } from './config/env.js';
import adminAuthRoutes from './routes/adminAuthRoutes.js';
import adminDashboardRoutes from './routes/adminDashboardRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

const app = express();
const host = '127.0.0.1';

app.set('query parser', 'simple');
app.use(helmet());
app.use('/api/admin', (_request, response, next) => {
  response.set('Cache-Control', 'no-store');
  next();
});
app.use(cors({ origin: ['http://localhost:5173'] }));

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.use('/api/admin', adminAuthRoutes, adminDashboardRoutes);
app.use('/api', publicRoutes);
app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API route not found.' });
});

app.use((error, _request, response, next) => {
  if (response.headersSent) return next(error);
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body is too large.' });
  }
  if (error instanceof URIError || error.status === 400 || error.status === 415) {
    return response.status(400).json({ error: 'Invalid request.' });
  }

  console.error('Unexpected API request error.');
  return response.status(500).json({ error: 'Internal server error.' });
});

try {
  getJwtSecret();
  await connectDB();

  const port = Number(process.env.PORT || 3001);
  app.listen(port, host, () => {
    console.log(`API listening at http://${host}:${port}`);
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
