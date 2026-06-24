import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { importCSVFile } from '../services/csvImportService';

const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, cb) => cb(null, file.originalname),
});

export const upload = multer({ storage, fileFilter: (_req, file, cb) => {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) cb(null, true);
  else cb(new Error('Only CSV files are allowed'));
}});

export async function importCSV(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No CSV file uploaded' });
      return;
    }
    const month = (req.body.month as string) || undefined;
    const count = await importCSVFile(req.file.path, month);
    res.json({ success: true, recordsImported: count, month, file: req.file.originalname });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Import failed';
    res.status(500).json({ error: message });
  }
}
