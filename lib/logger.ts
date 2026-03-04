export function logInfo(event: string, data: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ level: 'info', event, ...data, timestamp: new Date().toISOString() }));
}

export function logError(event: string, data: Record<string, unknown> = {}) {
  console.error(JSON.stringify({ level: 'error', event, ...data, timestamp: new Date().toISOString() }));
}
