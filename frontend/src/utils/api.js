import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Users
export const getUserProfile = (username) => API.get(`/users/${username}`);
export const updateProfile = (data) => API.put('/users/profile', data);
export const updateProfilePicture = (data) => API.put('/users/profile-picture', data);
export const followUser = (id) => API.post(`/users/${id}/follow`);
export const searchUsers = (q) => API.get(`/users/search?q=${q}`);
export const getSuggestedUsers = () => API.get('/users/suggestions');
export const savePost = (postId) => API.post(`/users/save/${postId}`);
export const getSavedPosts = () => API.get('/users/saved');

// Posts
export const getFeedPosts = (page = 1) => API.get(`/posts/feed?page=${page}`);
export const getExplorePosts = (page = 1) => API.get(`/posts/explore?page=${page}`);
export const createPost = (data) => API.post('/posts', data);
export const getPost = (id) => API.get(`/posts/${id}`);
export const likePost = (id) => API.post(`/posts/${id}/like`);
export const deletePost = (id) => API.delete(`/posts/${id}`);

// Comments
export const getComments = (postId) => API.get(`/comments/${postId}`);
export const addComment = (postId, data) => API.post(`/comments/${postId}`, data);
export const deleteComment = (id) => API.delete(`/comments/${id}`);
export const likeComment = (id) => API.post(`/comments/${id}/like`);
export const addReply = (id, data) => API.post(`/comments/${id}/reply`, data);

// Notifications
export const getNotifications = () => API.get('/notifications');
export const markNotificationsRead = () => API.put('/notifications/read');
export const getUnreadCount = () => API.get('/notifications/unread-count');

// Messages
export const getConversations = () => API.get('/messages/conversations');
export const getMessages = (userId, page = 1) => API.get(`/messages/${userId}?page=${page}`);
export const sendMessage = (userId, data) => API.post(`/messages/${userId}`, data);

// Stories
export const getStories = () => API.get('/stories');
export const createStory = (data) => API.post('/stories', data);
export const viewStory = (id) => API.put(`/stories/${id}/view`);
export const deleteStory = (id) => API.delete(`/stories/${id}`);

export default API;
