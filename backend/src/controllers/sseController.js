// Map of userId -> Set of SSE response objects
const clients = new Map();

export const sseHandler = (req, res) => {
  const userId = req.user.id;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send a heartbeat every 25s to keep connection alive
  const heartbeat = setInterval(() => res.write(': ping\n\n'), 25000);

  if (!clients.has(userId)) clients.set(userId, new Set());
  clients.get(userId).add(res);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.get(userId)?.delete(res);
    if (clients.get(userId)?.size === 0) clients.delete(userId);
  });
};

export const notifyUser = (userId, event, data) => {
  const userClients = clients.get(userId);
  if (!userClients) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  userClients.forEach((res) => res.write(payload));
};
