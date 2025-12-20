import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:3000/api',
});

// Attach token automatically
API.interceptors.request.use((req) => {
    const token = localStorage.getItem('token');
    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
});

export const loginUser = (data) => API.post('/auth/login', data);
export const signupUser = (data) => API.post('/auth/signup', data);

export const getMe = () => API.get('/auth/me');

export const getAllChats = () => API.get('/chats');

export const getMessages = (chatId) => API.get(`/messages/${chatId}`);
export const sendMessageAPI = (chatId, content) => API.post('/messages', { chatId, content });

export const createChat = (userId) => API.post("/chats", { userId });

export const getAllUsers = () => API.get("/users");

