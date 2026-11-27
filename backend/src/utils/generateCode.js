import { customAlphabet } from 'nanoid';

// URL-friendly alphanumeric alphabet without easily confused characters (like 0 and O, 1 and l)
const ALPHABET = '23456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
const nanoid = customAlphabet(ALPHABET, 7);

export const generateShortCode = (length = 7) => {
  return nanoid(length);
};

export const isValidAlias = (alias) => {
  // Allow letters, numbers, hyphens, and underscores between 3 and 30 characters
  const aliasRegex = /^[a-zA-Z0-9_-]{3,30}$/;
  return aliasRegex.test(alias);
};
