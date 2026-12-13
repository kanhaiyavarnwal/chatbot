export const handleAIError = (error) => {
  const status = error.status || error.code;

  if (status === 429 || error.message?.includes("RESOURCE_EXHAUSTED")) {
    return {
      statusCode: 429,
      message: "Your API quota has been exceeded. Please try again later.",
      code: "QUOTA_EXCEEDED",
    };
  }

  if (status === 403) {
    return {
      statusCode: 403,
      message: "API access denied. Please check your API key.",
      code: "ACCESS_DENIED",
    };
  }

  if (status === 400) {
    return {
      statusCode: 400,
      message: "Invalid request. Please try again.",
      code: "INVALID_REQUEST",
    };
  }

  if (status === 503 || status === 504) {
    return {
      statusCode: 503,
      message: "AI service is temporarily unavailable facing so many users.",
      code: "SERVICE_UNAVAILABLE",
    };
  }

  return {
    statusCode: 500,
    message: "Something went wrong. Please try again.",
    code: "AI_ERROR",
  };
};
