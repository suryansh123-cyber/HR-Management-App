const API_BASE_URL = process.env.REACT_APP_API_URL;

const apiFetch = async (url, options = {}) => {
    const token = localStorage.getItem("hr_token");

    const defaultHeaders = {
        "Content-Type": "application/json",
    };

    if (token) {
        defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    // If the URL is relative, prepend the backend URL
    const fullUrl = url.startsWith("http")
        ? url.replace("http://localhost:5000", API_BASE_URL)
        : `${API_BASE_URL}${url}`;

    const response = await fetch(fullUrl, config);
    const data = await response.json();

    if (response.status === 401) {
        localStorage.removeItem("hr_user");
        localStorage.removeItem("hr_token");
        window.location.reload();
    }

    return data;
};

export default apiFetch;