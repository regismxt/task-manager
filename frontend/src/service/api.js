import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:3001/api' })

export const getTasks   = ()       => api.get('/tasks')
export const createTask = (data)   => api.post('/tasks', data)
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data)
export const deleteTask = (id)     => api.delete(`/tasks/${id}`)