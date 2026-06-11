import { promises as fs } from 'fs';
import path from 'path';

const dataDir = path.resolve(__dirname, '..', '..', 'data');

async function ensureDataDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

export async function readJson<T>(file: string, fallback: T): Promise<T> {
  await ensureDataDir();
  const p = path.join(dataDir, file);
  try {
    const txt = await fs.readFile(p, 'utf8');
    return JSON.parse(txt) as T;
  } catch (e) {
    return fallback;
  }
}

export async function writeJson<T>(file: string, data: T): Promise<void> {
  await ensureDataDir();
  const p = path.join(dataDir, file);
  await fs.writeFile(p, JSON.stringify(data, null, 2), 'utf8');
}
