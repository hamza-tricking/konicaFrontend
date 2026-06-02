/**
 * Utility functions for handling image URLs
 */

/**
 * Converts Google Drive share URL to direct image URL
 * @param url The original Google Drive URL
 * @returns The direct image URL or the original URL if not a Google Drive URL
 */
export const convertGoogleDriveUrl = (url: string): string => {
  if (!url) return url;
  
  // Decode HTML entities first (handle &amp; -> &)
  const decodedUrl = url.replace(/&amp;/g, '&');
  
  // Match Google Drive share URL format: https://drive.google.com/file/d/FILE_ID/view
  const googleDriveMatch = decodedUrl.match(/https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  
  if (googleDriveMatch) {
    const fileId = googleDriveMatch[1];
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }

  // Match open?id= format: https://drive.google.com/open?id=FILE_ID
  const openIdMatch = decodedUrl.match(/https:\/\/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
  
  if (openIdMatch) {
    const fileId = openIdMatch[1];
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }
  
  // Return the decoded URL if it's not a Google Drive URL
  return decodedUrl;
};

/**
 * Validates if a URL is a proper image URL
 * @param url The URL to validate
 * @returns True if it's a valid image URL
 */
export const isValidImageUrl = (url: string): boolean => {
  if (!url) return false;
  
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Processes an image URL - converts Google Drive URLs and validates
 * @param url The image URL to process
 * @returns The processed and validated URL or null if invalid
 */
export const processImageUrl = (url: string): string | null => {
  if (!url) return null;
  
  // Convert Google Drive URL to direct URL (includes HTML decoding)
  const convertedUrl = convertGoogleDriveUrl(url);
  
  // Validate the URL
  if (isValidImageUrl(convertedUrl)) {
    return convertedUrl;
  }
  
  return null;
};

/**
 * Decodes URL for display (handles HTML entities)
 * @param url The URL to decode
 * @returns The decoded URL safe for display
 */
export const decodeImageUrl = (url: string): string => {
  if (!url) return url;
  
  // Decode HTML entities
  return url.replace(/&amp;/g, '&');
};
