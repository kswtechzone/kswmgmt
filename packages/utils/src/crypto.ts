import { generateRandomString } from './string';

export async function generateHash(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const encoded = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function compareHash(data: string, hash: string): Promise<boolean> {
  const computedHash = await generateHash(data);
  return computedHash === hash;
}

export function generateOtp(length = 6): string {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
}

export function generateToken(bytes = 32): string {
  return generateRandomString(bytes);
}
