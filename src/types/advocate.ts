export interface Advocate {
  id?: number;
  firstName: string;
  lastName: string;
  city: string;
  degree: string;
  specialties: string[];
  yearsOfExperience: number;
  phoneNumber: number;
  createdAt?: Date | string;
}

export interface AdvocatesResponse {
  data: Advocate[];
  total?: number;
  page?: number;
  limit?: number;
  error?: string;
}

