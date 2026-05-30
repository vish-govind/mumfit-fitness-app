import axios from 'axios';
import { getServiceUrl } from './utils/getServiceUrl';

function getUrl() {
    return getServiceUrl(5300, process.env.REACT_APP_API_URL);
}

const baseURL = getUrl();

const api = axios.create({
    baseURL
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');

    if (token) {
        config.headers = {
            ...config.headers,
            Authorization: `Bearer ${token}`
        };
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userId');
            localStorage.removeItem('username');

            if (globalThis.window !== undefined) {
                globalThis.window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);

export const trackExercise = payload => api.post(`/exercises/add`, payload);

export const getProfile = async () => {
    try {
        const response = await api.get(`/profile`);
        return response.data;
    } catch (error) {
        console.error('Error fetching profile:', error);
        throw error;
    }
};

export const updateProfile = async (profileData) => {
    try {
        const response = await api.post(`/profile`, profileData);
        return response.data;
    } catch (error) {
        console.error('Error updating profile:', error);
        throw error;
    }
};
