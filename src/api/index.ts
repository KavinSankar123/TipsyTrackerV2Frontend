export { apiClient } from './client';
export type { ApiResponse, ApiError } from './client';

export { authApi } from './auth';
export type { 
  SignUpRequest, 
  SignUpResponse, 
  LoginRequest, 
  LoginResponse,
  AuthUser,
} from './auth';

export { eventsApi } from './events';
export type {
  CreateEventRequest,
  JoinEventRequest,
  Event,
  EventParticipant,
  CreateEventResponse,
  JoinEventResponse,
  EventDetailsResponse,
} from './events';
