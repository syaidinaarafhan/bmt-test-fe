import axiosInstance from './axios.js';

export async function getMe() {
    const { data } = await axiosInstance.get('/me');
    return data;
}