export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong') {
  const e = error as {
    response?: {
      data?: {
        message?: string;
        errors?: Array<{ message?: string }>;
      };
    };
    message?: string;
  };

  if (e?.response?.data?.message) {
    return e.response.data.message;
  }

  if (Array.isArray(e?.response?.data?.errors)) {
    const messages = e.response.data.errors
      .map((item) => item?.message)
      .filter(Boolean)
      .join(', ');
    if (messages) {
      return messages;
    }
  }

  if (e?.message) {
    return e.message;
  }

  return fallback;
}
