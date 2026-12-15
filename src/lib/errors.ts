const AUTH_MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/user-not-found": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "permission-denied":
    "You do not have permission to change this inventory. Check your Firestore rules.",
  unavailable: "Firebase is temporarily unavailable. Try again in a moment.",
};

function readCode(error: unknown) {
  if (typeof error === "object" && error && "code" in error) {
    const code = error.code;
    if (typeof code === "string") {
      return code.replace("firestore/", "");
    }
  }

  return null;
}

export function toErrorMessage(error: unknown) {
  const code = readCode(error);
  if (code && AUTH_MESSAGES[code]) {
    return AUTH_MESSAGES[code];
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
