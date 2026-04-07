export interface SocialLink {
  platform: string;
  url: string;
  icon?: string;
}

export interface Stat {
  label: string;
  value: string;
}

export interface AboutConfig {
  badge?: string;
  title: string;
  bio: string;
  image?: string;
  yearsExperience?: string;
  projectsCompleted?: string;
}

export interface ContactConfig {
  title: string;
  description: string;
  email: string;
  phone?: string;
  address?: string;
  formTitle?: string;
  formDescription?: string;
  successMessage?: string;
}

export interface PortfolioConfig {
  siteName?: string;
  logoText?: string;
  copyrightText?: string;
  name: string;
  title: string;
  bio: string;
  email: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
  heroImage?: string;
  aboutImage?: string;
  socialLinks?: SocialLink[];
  contact?: ContactConfig;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  description?: string;
  icon?: string;
  percentage?: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  tags?: string[];
  liveUrl?: string;
  repoUrl?: string;
  order?: number;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  createdAt: any; // Firestore Timestamp
}

export interface User {
  id: string;
  email: string;
  role: 'admin';
}
