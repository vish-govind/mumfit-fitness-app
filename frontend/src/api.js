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

export const trackExercise = payload => api.post(`/exercises/log`, payload);

export const getProfile = async () => {
    try {
        const response = await api.get(`/profile`);
        return response.data;
    } catch (error) {
        console.error('Error fetching profile:', error);
        throw error;
    }
};

export const getExercises = async () => {
    const response = await api.get('/exercises');
    return response.data;
};

export const updateProfile = async (profileData) => {
    try {
        const response = await api.put(`/profile/update`, profileData);
        return response.data;
    } catch (error) {
        console.error('Error updating profile:', error);
        throw error;
    }
};

export const getStatisticsDayActivities = async (date) => {
    const response = await api.get('/statistics/day', { params: { date } });
    return response.data;
};

export const getStatisticsWeekSummary = async (weekStart) => {
    const response = await api.get('/statistics/week', { params: { start: weekStart } });
    return response.data;
};

export const getWaterToday = async () => {
    const response = await api.get('/water/today');
    return response.data;
};

export const incrementWater = async () => {
    const response = await api.post('/water/increment');
    return response.data;
};

export const decrementWater = async () => {
    const response = await api.post('/water/decrement');
    return response.data;
};

export const freezeStreak = async () => {
    const response = await api.post('/streak/freeze', {});
    return response.data;
};

export const getCurrentProfile = getProfile;
