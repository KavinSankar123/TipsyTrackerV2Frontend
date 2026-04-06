import { apiClient, ApiResponse } from './client';
import { ENDPOINTS } from '../config/api';

// Request types
export interface CreateEventRequest {
  email: string;
  event_name: string;
  start_time: string; // ISO timestamp
  end_time: string;   // ISO timestamp
  invite_code: string;
}

export interface JoinEventRequest {
  email: string;
  invite_code: string;
}

// Response types
export interface Event {
  email: string;
  event_name: string;
  start_time: string;
  end_time: string;
  invite_code: string;
  is_active: boolean;
}

export interface EventParticipant {
  email: string;
  name: string;
  status: 'safe' | 'warning' | 'danger' | 'pending';
  last_check_in?: string;
}

export interface CreateEventResponse {
  event: Event;
  message?: string;
}

export interface JoinEventResponse {
  event: Event;
  message?: string;
}

export interface EventDetailsResponse {
  event: Event;
  participants: EventParticipant[];
}

// Events API functions
export const eventsApi = {
  create: async (data: CreateEventRequest): Promise<ApiResponse<CreateEventResponse>> => {
    return apiClient.post<CreateEventResponse>(ENDPOINTS.EVENTS.CREATE, data);
  },

  join: async (data: JoinEventRequest): Promise<ApiResponse<JoinEventResponse>> => {
    return apiClient.post<JoinEventResponse>(ENDPOINTS.EVENTS.JOIN, data);
  },

  getDetails: async (eventId: number): Promise<ApiResponse<EventDetailsResponse>> => {
    return apiClient.get<EventDetailsResponse>(`${ENDPOINTS.EVENTS.LIST}/${eventId}`);
  },

  getMyEvents: async (email: string): Promise<ApiResponse<Event[]>> => {
    return apiClient.get<Event[]>(`${ENDPOINTS.EVENTS.LIST}?email=${encodeURIComponent(email)}`);
  },

  endEvent: async (eventId: number): Promise<ApiResponse<void>> => {
    return apiClient.put<void>(`${ENDPOINTS.EVENTS.LIST}/${eventId}/end`, {});
  },
};
