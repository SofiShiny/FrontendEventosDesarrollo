import axios from 'axios';

// Base URLs can be overridden by environment variables
const EVENTS_API_URL = import.meta.env.VITE_EVENTS_API_URL || 'http://localhost:5000';
const SEATS_API_URL = import.meta.env.VITE_SEATS_API_URL || 'http://localhost:5100';

export const eventsApi = axios.create({
  baseURL: EVENTS_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const seatsApi = axios.create({
  baseURL: SEATS_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
