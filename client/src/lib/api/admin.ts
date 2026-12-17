import { apiRequest } from "./client";
import type { Car, Enquiry, Paginated, Role, TestDrive, User } from "./types";

export type Analytics = {
  total_cars: number;
  available_cars: number;
  sold_cars: number;
  total_enquiries: number;
  pending_enquiries: number;
};

export function getAnalytics() {
  return apiRequest<Analytics>("/admin/analytics", { auth: true });
}

export function getPopularCars() {
  return apiRequest<{ most_viewed: Car[]; most_favourited: Car[] }>("/admin/cars/popular", {
    auth: true,
  });
}

export function listUsers(params: { page?: number; limit?: number } = {}) {
  return apiRequest<Paginated<"users", User>>("/admin/users", { auth: true, params });
}

export function updateUserRole(userId: number, role: Role) {
  return apiRequest<{ user: User }>(`/admin/users/${userId}/role`, {
    method: "PUT",
    body: { role },
    auth: true,
  });
}

/**
 * Detailed profile and history for one account.
 * Related collections are optional — the backend may omit any of them.
 */
export type UserDetail = {
  user: User;
  cars?: Car[];
  enquiries?: Enquiry[];
  test_drives?: TestDrive[];
  favourites?: { id: number; car_id: number; created_at: string; car?: Partial<Car> }[];
};

export function getUserDetail(userId: number) {
  return apiRequest<UserDetail>(`/admin/users/${userId}`, { auth: true });
}

export function listAllEnquiries(params: { page?: number; limit?: number } = {}) {
  return apiRequest<Paginated<"enquiries", Enquiry>>("/admin/enquiries", {
    auth: true,
    params,
  });
}

export function listAllTestDrives(params: { page?: number; limit?: number } = {}) {
  return apiRequest<Paginated<"test_drives", TestDrive>>("/admin/test-drives", {
    auth: true,
    params,
  });
}

export type MarketingSubscriber = {
  id: number;
  name: string;
  email: string;
  marketing_consent_updated_at: string | null;
};

export type MarketingSubscribersResponse = {
  resend_configured: boolean;
  total_users: number;
  opted_in_count: number;
  subscribers: MarketingSubscriber[];
};

export function getMarketingSubscribers() {
  return apiRequest<MarketingSubscribersResponse>("/admin/marketing/subscribers", {
    auth: true,
  });
}

export type MarketingBroadcastResult = {
  message: string;
  sent: number;
  failed: number;
  total_opted_in: number;
  errors: string[];
};

export function sendMarketingBroadcast(payload: {
  subject: string;
  headline: string;
  message: string;
  cta_label?: string;
  cta_url?: string;
}) {
  return apiRequest<MarketingBroadcastResult>("/admin/marketing/broadcast", {
    method: "POST",
    body: payload,
    auth: true,
  });
}
