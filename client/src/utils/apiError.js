// An error from the API (or from asking for the position) as text in the
// player's language. The server sends a `code` with every error a player can
// meet (its `message` stays English, for logs); getCurrentPosition's errors
// carry one too. Unknown codes fall back to `fallbackKey`.
const CODES = new Set([
  'missingFields', 'accountTaken', 'invalidCredentials', 'invalidInput',
  'locationNotFound', 'alreadyCheckedIn', 'positionRequired', 'tooFar',
  'noHunt', 'noClueLeft', 'sessionExpired', 'adminOnly', 'storyLocked',
  'serverError', 'locationOff', 'noGeolocation', 'locationDenied', 'locationUnavailable',
]);

export function errorCode(err) {
  const code = err?.response?.data?.code ?? (err?.isAxiosError ? undefined : err?.code);
  if (typeof code === 'string' && CODES.has(code)) return code;
  if (err?.isAxiosError && !err.response) return 'network';
  if (err?.response?.status >= 500) return 'serverError';
  return null;
}

export function errorText(err, t, fallbackKey = 'error.generic') {
  const code = errorCode(err);
  return t(code ? `error.${code}` : fallbackKey);
}
