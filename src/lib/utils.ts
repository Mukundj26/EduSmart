import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import * as fs from 'fs/promises';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function toBase64(filePath: string): Promise<string> {
  const data = await fs.readFile(filePath);
  return data.toString('base64');
}
