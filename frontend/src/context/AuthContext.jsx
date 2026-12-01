import React, { createContext, useContext, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('crm_access_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('crm_user');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (accessToken, userData) => {
    localStorage.setItem('crm_access_token', accessToken);
    localStorage.setItem('crm_user', JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const register = async (name, email, password) => {
    const response = await axiosClient.post('/auth/register', { name, email, password });
    saveSession(response.data.accessToken, response.data.user);
    return response.data.user;
  };

  const login = async (email, password) => {
    const response = await axiosClient.post('/auth/login', { email, password });
    saveSession(response.data.accessToken, response.data.user);
    return response.data.user;
  };

  const logout = () => {
    localStorage.removeItem('crm_access_token');
    localStorage.removeItem('crm_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, user, register, login, logout, isAuthenticated: Boolean(token) }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);