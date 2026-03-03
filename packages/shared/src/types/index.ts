// User roles
export type UserRole = "student" | "instructor" | "admin" | "institution";

// User interface
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

// Institution interface
export interface Institution {
  id: string;
  name: string;
  type: "university" | "polytechnic" | "college";
  state: string;
  accreditation: string;
  logo?: string;
  website?: string;
  address: string;
  programs: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Course interface
export interface Course {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  institutionId: string;
  duration: number; // in weeks
  price: number;
  level: "undergraduate" | "postgraduate" | "phd";
  createdAt: Date;
  updatedAt: Date;
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Pagination interface
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
