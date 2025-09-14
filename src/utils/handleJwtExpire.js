// Utility to check API response for JWT/session expiration and redirect to login
export function handleJwtExpire(apiResponse) {
  if (!apiResponse) return;
  // Check for common JWT/session expiration messages or codes
  const statusList = apiResponse.responseStatusList?.statusList || [];
  for (const status of statusList) {
    // Check for statusCode 401 or statusDesc 'Invalid token'
    if (
      status.statusCode === 401 ||
      (status.statusDesc && status.statusDesc.toLowerCase().includes('invalid token'))
    ) {
      window.location.href = '/';
      return true;
    }
    // Check for JWT/session expiration messagesL
    if (
      status.statusDesc?.toLowerCase().includes('jwt') &&
      status.statusDesc?.toLowerCase().includes('expire')
    ) {
      window.location.href = '/';
      return true;
    }
  }
  // Check for responseObject.error containing 'jwt expired'
  if (apiResponse.responseObject?.error &&
      apiResponse.responseObject.error.toLowerCase().includes('jwt expired')) {
    window.location.href = '/';
    return true;
  }
  return false;
}

