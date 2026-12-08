// The launcher passes a new token in the URL fragment (#token=...) on each start.
// It is kept only in memory. The fragment stays in the URL so that reloading the
// page can read it again.
export const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
