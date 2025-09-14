// Mock authentication utility

export const login = (username, password) => {
  // Simple mock login logic
  if (username === 'admin' && password === 'admin123') {
    return { token: 'fake-jwt-token', refreshToken: 'fake-refresh-token', role: 'admin', user_id: 'admin-uuid-123' };
  } else if (username === 'user' && password === 'user123') {
    return { token: 'fake-jwt-token', refreshToken: 'fake-refresh-token', role: 'user', user_id: 'user-uuid-456' };
  }
  return null;
};

export const saveAuth = (authData) => {
  try {
    // Merge with existing auth to avoid losing fields on refresh-token
    const existing = getAuth() || {};
    const normalizedUserId = authData.user_id || authData.userId || authData.id || existing.user_id;

    const authObj = {
      token: authData.token ?? existing.token,
      refreshToken: authData.refreshToken ?? existing.refreshToken,
      role: authData.role ?? existing.role,
      email: authData.email ?? existing.email,
      name: authData.name ?? existing.name,
      user_id: normalizedUserId
    };

    localStorage.setItem('auth', JSON.stringify(authObj));

    // Store user ID separately for easy access if needed
    if (authObj.user_id) {
      localStorage.setItem('userId', authObj.user_id);
    }
  } catch (error) {
    console.error('Error saving auth data:', error);
    throw new Error('Failed to save authentication data');
  }
};

/**
 * Gets auth data from local storage
 * @returns {Object} Auth data with token and refreshToken
 */
export const getAuth = () => {
  try {
    const authData = localStorage.getItem('auth');
    return authData ? JSON.parse(authData) : null;
  } catch (error) {
    console.error('Error retrieving auth data:', error);
    return null;
  }
};

// Helper function to get just the user ID
export const getUserId = () => {
  try {
    // Try to get from auth object first
    const auth = getAuth();
    if (auth?.user_id) return auth.user_id;
    if (auth?.id) return auth.id; // fallback if a different shape was stored

    // Fallback to direct localStorage
    return localStorage.getItem('userId') || localStorage.getItem('user_id');
  } catch (error) {
    console.error('Error getting user ID:', error);
    return null;
  }
};

export const logout = () => {
  try {
    // Remove all auth-related data from localStorage
    localStorage.removeItem('auth');
    localStorage.removeItem('userId');
    localStorage.removeItem('user_id'); // Remove legacy key if it exists
  } catch (error) {
    console.error('Error during logout:', error);
    throw new Error('Failed to complete logout');
  }
};
