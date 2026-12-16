import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';

function parseClientUrls(value) {
  const fallback = ['http://localhost:5173', 'http://127.0.0.1:5173'];

  if (!value) return fallback;

  const urls = value
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean);

  return urls.length > 0 ? urls : fallback;
}

const jwtSecret =
  process.env.JWT_SECRET?.trim() ||
  (isProduction ? '' : 'estatehub-dev-secret-change-me');

if (isProduction && !jwtSecret) {
  throw new Error('JWT_SECRET trebuie definit în producție.');
}

export const env = Object.freeze({
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI?.trim() || '',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  clientUrls: parseClientUrls(process.env.CLIENT_URL),
});
