const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Validates an email address.
 * @param {string} email
 * @returns {string} Error message or empty string when valid
 */
export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

/**
 * Validates a password (minimum 6 characters).
 * @param {string} password
 * @returns {string}
 */
export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

/**
 * Validates a username for signup.
 * @param {string} username
 * @returns {string}
 */
export function validateUsername(username) {
  const trimmed = (username || '').trim();
  if (!trimmed) return 'Username is required.';
  if (trimmed.length < 2) return 'Username must be at least 2 characters.';
  if (trimmed.length > 32) return 'Username must be 32 characters or fewer.';
  return '';
}

/**
 * Validates an uploaded image file for MIME type and max 5 MB size.
 * @param {File} file
 * @returns {string}
 */
export function validateImageFile(file) {
  if (!file) return '';
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, WebP, or GIF images are supported.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image size must be 5 MB or smaller.';
  }
  return '';
}
