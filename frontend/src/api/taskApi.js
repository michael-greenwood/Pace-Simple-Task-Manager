import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL;


export const getTasks = async () => {
    const response = await axios.get(`${API_BASE_URL}/tasks`);
    return response.data;
  };
  
  export const createTask = async (taskData) => {
    const response = await axios.post(`${API_BASE_URL}/tasks`, taskData);
    return response.data;
  };
  
