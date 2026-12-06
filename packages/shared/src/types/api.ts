// The one error shape every API endpoint returns.
export type ApiError = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};
