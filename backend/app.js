import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';
import routes from './routes/index.js';
import { AppError } from './utils/AppError.js';
import { uploadDirectory } from './services/image-upload.service.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientUrls.includes(origin)) {
        return callback(null, true);
      }

      return callback(new AppError(403, 'Origine neautorizată de CORS.'));
    },
  }),
);

app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadDirectory, { setHeaders: (res) => res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin') }));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
