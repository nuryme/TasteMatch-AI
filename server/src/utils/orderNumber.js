export function generateOrderNumber() {
  return `SM-${Date.now().toString(36).toUpperCase()}`
}
