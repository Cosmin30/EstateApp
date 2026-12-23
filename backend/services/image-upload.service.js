import multer from 'multer';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { AppError } from '../utils/AppError.js';

export const uploadDirectory = fileURLToPath(new URL('../uploads/', import.meta.url));
const receive = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 10 } }).array('images', 10);
export function receiveImages(req, res, next) {
  receive(req, res, (error) => {
    if (error) return next(new AppError(400, 'Încarcă maximum 10 fotografii de cel mult 3 MB fiecare.'));
    next();
  });
}
export async function saveImages(req, res) {
  const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  const files = req.files ?? [];
  if (!files.length || files.some((file) => !extensions[file.mimetype])) {
    throw new AppError(400, 'Alege fotografii JPG, PNG sau WebP.');
  }
  await mkdir(uploadDirectory, { recursive: true });
  const images = await Promise.all(files.map(async (file) => {
    const name = `${randomUUID()}.${extensions[file.mimetype]}`;
    await writeFile(new URL(`../uploads/${name}`, import.meta.url), file.buffer);
    return { url: `${req.protocol}://${req.get('host')}/uploads/${name}` };
  }));
  res.status(201).json({ success: true, data: images });
}
