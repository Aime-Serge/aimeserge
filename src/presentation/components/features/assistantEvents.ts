/**
 * Open the AI assistant (the site's search) from anywhere: the phone menu,
 * a button, or the keyboard shortcut. Kept separate from AIChat so callers
 * don't download the chat code until it is actually opened.
 */
export const OPEN_ASSISTANT_EVENT = "open-ai-assistant";

export function openAssistant() {
  window.dispatchEvent(new Event(OPEN_ASSISTANT_EVENT));
}
