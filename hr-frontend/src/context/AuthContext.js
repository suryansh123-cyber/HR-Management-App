import React, { createContext, useState, useEffect } from 'react';
import apiFetch from '../utils/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    // Validate token on mount
    useEffect(() => {
        const token = localStorage.getItem("hr_token");

        if (token) {
            apiFetch("http://localhost:5000/api/profile")
                .then(data => {
                    if (data.success) {
                        setUser(data.data.user);
                        localStorage.setItem("hr_user", JSON.stringify(data.data.user));
                    }
                })
                .catch(err => {
                    // 401 handled by apiFetch (logout/reload)
                    // Other errors: keep user null
                });
        }
    }, []);

    const login = async (email, password) => {
        try {
            const data = await apiFetch("http://localhost:5000/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password })
            });

            if (data.success) {
                const { user, token } = data.data;
                setUser(user);
                localStorage.setItem("hr_user", JSON.stringify(user));
                localStorage.setItem("hr_token", token);
            } else {
                throw new Error(data.message || "Login failed");
            }
        } catch (error) {
            console.error("Login error:", error);
            throw error;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("hr_user");
        localStorage.removeItem("hr_token");
    };

    const value = {
        user,
        isAuthenticated: !!user,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
