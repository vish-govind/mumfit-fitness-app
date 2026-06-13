import axios from 'axios';
import { getServiceUrl } from './utils/getServiceUrl';

function getUrl() {
    return getServiceUrl(5300, process.env.REACT_APP_API_URL);
}

const baseURL = getUrl();

const api = axios.create({
    baseURL
});

function getHealthUrl() {
    return getServiceUrl(
        8083,
        process.env.REACT_APP_HEALTH_API_URL
    );
}

const healthApi = axios.create({
    baseURL: getHealthUrl()
});

function getJournalUrl() {
    return getServiceUrl(8082, process.env.REACT_APP_JOURNAL_API_URL);
}

const journalApi = axios.create({
    baseURL: getJournalUrl()
});

// Same Bearer-token contract as the main API: the journal-service validates the
// JWT minted by authservice using the shared secret.
journalApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');

    if (token) {
        config.headers = {
            ...config.headers,
            Authorization: `Bearer ${token}`
        };
    }

    return config;
});

// An expired/invalid token (e.g. past the 24h TTL) should bounce the user to
// login instead of failing the journal save silently — same as the main API.
journalApi.interceptors.response.use(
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

export const updateExercise = (id, payload) =>
    api.put(`/exercises/update/${id}`, payload);

export const deleteExercise = (id) => api.delete(`/exercises/${id}`);

export const getWeeklyExercises = async (start, end) => {
    const response = await api.get('/exercises/weekly', {
        params: { start, end },
    });
    return response.data;
};

export { api, journalApi };

export const getHealthRecommendations = async (healthData) => {
    try {
        const response = await healthApi.post(
            '/api/health/recommendations',
            healthData
        );
        return response.data;
    } catch (error) {
        console.error(
            'Error fetching health recommendations from health-service:',
            error
        );
        throw error;
    }
};
