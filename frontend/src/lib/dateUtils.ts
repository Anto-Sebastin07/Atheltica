import { formatDistanceToNow, format } from 'date-fns';

/**
 * Safely formats a date to a relative time string with suffix (e.g., "2 hours ago")
 * Handles undefined, null, empty string, and invalid ISO dates from the API
 * @param dateValue - The date value (string, number, Date, undefined, or null)
 * @returns Formatted time string or "Just now" if value is invalid/missing
 */
export function safeTimeAgo(dateValue?: string | Date | null): string {
  // Check if value exists
  if (!dateValue) return "Just now";

  // Create Date object
  const date = new Date(dateValue);

  // Verify it is valid using isNaN(date.getTime())
  if (isNaN(date.getTime())) return "Just now";

  try {
    return formatDistanceToNow(date, { addSuffix: true });
  } catch (error) {
    return "Just now";
  }
}

/**
 * Safely formats a timestamp to a relative date string (without suffix)
 * @param timestamp - The timestamp value to format (string, number, or Date)
 * @param fallbackMissing - Text to return if value is missing (default: "No date")
 * @param fallbackInvalid - Text to return if date is invalid (default: "Invalid date")
 * @returns Formatted relative date string (e.g., "2 hours") or fallback text
 */
export function formatTimestampSafely(
  timestamp: any,
  fallbackMissing = "No date",
  fallbackInvalid = "Invalid date"
): string {
  // Check if value exists
  if (timestamp === null || timestamp === undefined || timestamp === '') {
    return fallbackMissing;
  }

  // Create Date object
  const date = new Date(timestamp);

  // Verify it is valid using isNaN(date.getTime())
  if (isNaN(date.getTime())) {
    return fallbackInvalid;
  }

  // Return formatted date
  try {
    return formatDistanceToNow(date);
  } catch (error) {
    return fallbackInvalid;
  }
}

/**
 * Safely formats a timestamp to a locale date string
 * @param timestamp - The timestamp value to format (string, number, or Date)
 * @param locale - Locale string (default: 'en-US')
 * @param fallbackMissing - Text to return if value is missing (default: "No date")
 * @param fallbackInvalid - Text to return if date is invalid (default: "Invalid date")
 * @returns Formatted date string or fallback text
 */
export function formatDateSafely(
  timestamp: any,
  locale = 'en-US',
  fallbackMissing = "No date",
  fallbackInvalid = "Invalid date"
): string {
  // Check if value exists
  if (timestamp === null || timestamp === undefined || timestamp === '') {
    return fallbackMissing;
  }

  // Create Date object
  const date = new Date(timestamp);

  // Verify it is valid using isNaN(date.getTime())
  if (isNaN(date.getTime())) {
    return fallbackInvalid;
  }

  // Return formatted date
  try {
    return date.toLocaleDateString(locale);
  } catch (error) {
    return fallbackInvalid;
  }
}

/**
 * Safely formats a timestamp to a full date string (e.g., "Mar 11, 2026")
 * @param timestamp - The timestamp value to format (string, number, or Date)
 * @param dateFormat - date-fns format string (default: 'MMM dd, yyyy')
 * @param fallbackMissing - Text to return if value is missing (default: "No date")
 * @param fallbackInvalid - Text to return if date is invalid (default: "Invalid date")
 * @returns Formatted date string or fallback text
 */
export function safeDateFormat(
  timestamp: any,
  dateFormat = 'MMM dd, yyyy',
  fallbackMissing = "No date",
  fallbackInvalid = "Invalid date"
): string {
  // Check if value exists
  if (timestamp === null || timestamp === undefined || timestamp === '') {
    return fallbackMissing;
  }

  // Create Date object
  const date = new Date(timestamp);

  // Verify it is valid using isNaN(date.getTime())
  if (isNaN(date.getTime())) {
    return fallbackInvalid;
  }

  // Return formatted date
  try {
    return format(date, dateFormat);
  } catch (error) {
    return fallbackInvalid;
  }
}
