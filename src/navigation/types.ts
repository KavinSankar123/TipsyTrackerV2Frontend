import { Event } from '../api';

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  Home: {
    userEmail?: string;
    userName?: string;
  } | undefined;
  CreateEvent: {
    userEmail: string;
  };
  JoinEvent: {
    userEmail: string;
  };
  EventDashboard: {
    event: Event;
    userEmail: string;
  };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
