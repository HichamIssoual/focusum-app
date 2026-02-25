import { AxiosError } from 'axios';

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof AxiosError) {
    const responseMessage = error.response?.data?.message;
    if (typeof responseMessage === 'string') {
      return responseMessage;
    }
    if (typeof error.message === 'string') {
      return error.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
};

export const isReactivationRequired = (error: unknown): boolean => {
  if (error instanceof AxiosError) {
    return error.response?.status === 403 && 
           typeof error.response?.data?.message === 'string' &&
           error.response.data.message.toLowerCase().includes('reactivat');
  }
  return false;
};

export const extractEmailFromError = (error: unknown): string | undefined => {
  if (error instanceof AxiosError) {
    return error.response?.data?.email;
  }
  return undefined;
};

/** Alias for getErrorMessage — preferred shorthand when catching errors in handlers */
export const parseError = getErrorMessage;
