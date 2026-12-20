import { errorCode, errorText } from '../utils/apiError';

const t = (key) => `T:${key}`;
const apiErr = (status, data) => ({ isAxiosError: true, response: { status, data } });

describe('errorText', () => {
  test('uses the server code', () => {
    expect(errorText(apiErr(403, { code: 'tooFar', message: 'You need to be at the location to check in!' }), t)).toBe('T:error.tooFar');
  });
  test('uses a geolocation error code', () => {
    const e = new Error('Location permission denied'); e.code = 'locationDenied';
    expect(errorText(e, t)).toBe('T:error.locationDenied');
  });
  test('no response is a network error', () => {
    expect(errorCode({ isAxiosError: true, code: 'ERR_NETWORK' })).toBe('network');
  });
  test('a 5xx without a code is a server error', () => {
    expect(errorCode(apiErr(502, {}))).toBe('serverError');
  });
  test('an unknown code or no code falls back, never showing the English message', () => {
    expect(errorText(apiErr(400, { code: 'whatever', message: 'English text' }), t, 'error.loginFailed')).toBe('T:error.loginFailed');
    expect(errorText(apiErr(404, { message: 'Route not found' }), t)).toBe('T:error.generic');
  });
});
