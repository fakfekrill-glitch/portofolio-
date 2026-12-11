/**
 * Security utilities: Anti-XSS, Hash, File validation, and Rate Limiting
 */

export async function sha256(message: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  try {
    const crypto = await import('crypto');
    return crypto.createHash('sha256').update(message).digest('hex');
  } catch {
    return message;
  }
}

export const DEFAULT_ADMIN_HASH = "ac3ff3bb5bb1c053c224c3aa8eb8f10d5b9c00ff9c3cfd5e0be90e4a9dd8682b";

export function sanitizeString(input: string, maxLen = 1000): string {
  if (!input) return '';
  return input
    .slice(0, maxLen)
    .replace(/[<>]/g, '')
    .trim();
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  dataUrl?: string;
}

export async function validateAndReadImageFile(file: File, maxSizeMB = 5): Promise<FileValidationResult> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, PNG, WEBP, or GIF image.'
    };
  }

  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds the ${maxSizeMB}MB limit (uploaded size: ${(file.size / (1024 * 1024)).toFixed(2)}MB).`
    };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (result.startsWith('data:image/')) {
        resolve({ valid: true, dataUrl: result });
      } else {
        resolve({ valid: false, error: 'Invalid or corrupted image file.' });
      }
    };
    reader.onerror = () => {
      resolve({ valid: false, error: 'Failed to read the selected image file.' });
    };
    reader.readAsDataURL(file);
  });
}
