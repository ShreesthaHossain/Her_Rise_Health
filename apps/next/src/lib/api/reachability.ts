/** Clear client message when fetch cannot reach the FastAPI process. */
export function apiUnreachableMessage() {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return "You appear to be offline. Check your connection and try again.";
  }
  return "The HerRise API could not be reached. Confirm it is running on this computer.";
}
