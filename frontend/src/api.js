import axios from 'axios';

function getUrl() {
    if (process.env.CODESPACES === "true") {
        return `https://${process.env.CODESPACE_NAME}-5300.app.github.dev`;
    } else {
        return `http://localhost:5300`;
    }
}

const baseURL = getUrl();

const api = axios.create({
    baseURL
});

export const trackExercise = payload => api.post(`/exercises/add`, payload);

export const getProfile = async (username) => {
    try {
        const config = username ? { headers: { 'x-username': username } } : {};
        const response = await api.get(`/profile`, config);
        return response.data;
    } catch (error) {
        console.error('Error fetching profile:', error);
        throw error;
    }
};

export const updateProfile = async (profileData, username) => {
    try {
        const config = username ? { headers: { 'x-username': username } } : {};
        const response = await api.post(`/profile`, profileData, config);
        return response.data;
    } catch (error) {
        console.error('Error updating profile:', error);
        throw error;
    }
};
