export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  code: string;
}
