// Central place for all API endpoints
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const API_URLS = {
  TICKET_GET: `${BASE_URL}/ticket/get`,
  TICKET: `${BASE_URL}/ticket`,
  USER_TICKETS: (userId) => `${BASE_URL}/ticket/${userId}`,
  STATION: (stationId) => `${BASE_URL}/station/${stationId}`,
  SCHEDULE: (scheduleId) => `${BASE_URL}/schedule/${scheduleId}`,
  // Add more as needed
};

export default API_URLS;
