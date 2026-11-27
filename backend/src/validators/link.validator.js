import validator from 'validator';
import { isValidAlias } from '../utils/generateCode.js';

export const validateCreateLinkInput = ({ originalUrl, customAlias, expiresAt, baseUrl }) => {
  const errors = [];

  // 1. Check Original URL
  if (!originalUrl || typeof originalUrl !== 'string') {
    errors.push('A valid originalUrl string is required.');
  } else {
    const trimmed = originalUrl.trim();
    if (!validator.isURL(trimmed, { require_protocol: true, protocols: ['http', 'https'] })) {
      errors.push('The URL must be a valid HTTP or HTTPS address (e.g., https://example.com).');
    }

    // Prevent recursive loop: shortening our own domain
    try {
      const parsedTarget = new URL(trimmed);
      const parsedBase = new URL(baseUrl || 'http://localhost:5000');
      if (parsedTarget.host === parsedBase.host) {
        errors.push('Cannot shorten a link that belongs to this shortener service.');
      }
    } catch {
      errors.push('Invalid URL structure.');
    }
  }

  // 2. Check Custom Alias if supplied
  if (customAlias) {
    const trimmedAlias = String(customAlias).trim();
    if (!isValidAlias(trimmedAlias)) {
      errors.push('Custom alias must be 3-30 characters long and contain only letters, numbers, hyphens, and underscores.');
    }

    // Reserved system words
    const reservedWords = ['health', 'api', 'admin', 'analytics', 'dashboard', 'static', 'auth', 'login', 'signup'];
    if (reservedWords.includes(trimmedAlias.toLowerCase())) {
      errors.push(`'${trimmedAlias}' is a reserved system path and cannot be used as an alias.`);
    }
  }

  // 3. Check Expiration Date if supplied
  if (expiresAt) {
    const expDate = new Date(expiresAt);
    if (isNaN(expDate.getTime())) {
      errors.push('expiresAt must be a valid ISO date string.');
    } else if (expDate <= new Date()) {
      errors.push('expiresAt must be a future date and time.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
