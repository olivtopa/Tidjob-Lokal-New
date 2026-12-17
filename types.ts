// FIX: Import React to provide the 'React' namespace for types like React.ComponentType.
import React from 'react';

export enum Screen {
  Landing,
  Login,
  SignUp,
  Home,
  Find,
  Offer,
  Profile,
  Legal,
  ServiceDetail,
  Messages,
  Chat,
  ProviderDashboard,
  RequestService,
  AccountSettings,
  ServiceHistory,
  HelpCenter,
  ProviderServices,
  ProviderHome,
  Dashboard,
  ForgotPassword,
  ResetPassword,
  ProviderProfile,
  TrustSafety,
}

export type PriceUnit = 'prestation' | 'heure' | 'km' | 'a_partir_de' | 'devis';

export interface LocationFilter {
  city: string;
  zipCode: string;
  department: string;
  latitude?: number;
  longitude?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'provider';
  avatarUrl?: string;
  city?: string;
  zipCode?: string;
  department?: string;
  accountType?: 'particulier' | 'pro';
  siret?: string;
  intentRole?: 'client' | 'provider' | 'both';
  phone?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  identityVerified?: boolean;
  isSuspended?: boolean;
  createdAt?: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  imageUrl: string;
}

export interface Provider {
  id: string;
  name: string;
  avatarUrl: string;
  rating: number;
  job: string;
  reviews: number;
  accountType?: 'particulier' | 'pro';
  siret?: string;
  city?: string;
  zipCode?: string;
  department?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  identityVerified?: boolean;
  createdAt?: string;
}

export interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  providerReply?: string | null;
  providerRepliedAt?: string | null;
  createdAt: string;
  author: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}

export interface PublicProviderProfile {
  id: string;
  name: string;
  avatarUrl: string;
  city?: string;
  zipCode?: string;
  department?: string;
  accountType?: 'particulier' | 'pro';
  siret?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  identityVerified?: boolean;
  createdAt?: string;
  servicesCount: number;
  completedMissionsCount: number;
  rating: number;
  reviewsCount: number;
  avgResponseMinutes?: number | null;
  services: Service[];
  reviews: ReviewItem[];
}

export interface ReportItem {
  id: string;
  targetType: 'service' | 'profile' | 'request';
  targetId: string;
  targetTitle?: string;
  reason: string;
  reporterEmail?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  resolutionNote?: string;
  createdAt: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  price: number;
  priceUnit?: PriceUnit;
  provider: Provider;
  category: string;
  imageUrl: string;
  zipCode?: string;
  city?: string;
  department?: string;
  latitude?: number;
  longitude?: number;
  createdAt?: string;
  expiresAt?: string;
  lastRenewedAt?: string;
  serviceRequestId?: string; // Optional, as not all services might originate from a request
}

export interface Message {
  id: string;
  content: string;
  timestamp: string;
  senderId: string; // 'user-1' for the current user, or a provider's ID
}

export interface Conversation {
  id: string;
  service?: Service | null; // Optional now
  serviceRequest?: ServiceRequest | null; // New field
  provider: Provider;
  client: User; // Added client to access the other participant
  messages: Message[];
  unread: boolean;
}

export interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  budget?: number;
  desiredDate?: string;
  zipCode?: string;
  city?: string;
  department?: string;
  latitude?: number;
  longitude?: number;
  postedAt: string;
  createdAt?: string;
  client: User;
}