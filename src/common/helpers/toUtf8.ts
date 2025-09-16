import { Buffer } from 'node:buffer';

export const toUtf8 = (text: string) =>
  Buffer.from(text, 'binary').toString('utf8');
