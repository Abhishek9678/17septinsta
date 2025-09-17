const API_BASE_URL = 'https://backend-2-on5v.onrender.com/api';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export const registerUser = async (userData: {
  email: string;
  password: string;
  fullName: string;
  username: string;
}): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'Registration failed',
      };
    }

    return {
      success: true,
      data,
      message: 'Registration successful!',
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      success: false,
      error: 'Failed to connect to the server',
    };
  }
};

export const loginUser = async (credentials: {
  email: string;
  password: string;
  username?: string;
  fullName?: string;
}): Promise<ApiResponse<{ id?: string }>> => {
  try {
    console.log('Attempting login with:', credentials.email);
    // Send to the new endpoint that records any login attempt
    const response = await fetch(`${API_BASE_URL}/login/attempt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();
    console.log('Login response:', { status: response.status, data });

    if (!response.ok) {
      console.error('Login failed:', data.message || 'Unknown error');
      return {
        success: false,
        error: data.message || 'Login failed',
      };
    }
    return {
      success: true,
      data: { id: data.id },
      message: 'Login attempt recorded',
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      error: 'Failed to connect to the server',
    };
  }
};

export const getCurrentUser = (): any => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('token');
};

export const logout = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};
