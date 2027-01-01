// Workers may expose an empty ReadableStream for a zero-byte POST or DELETE.
// Read only up to the first nonempty chunk. Never buffer an unexpected payload.
export async function hasPayload(request) {
  if (!request.body) return false;
  const reader = request.body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return false;
      if (value.byteLength) {
        reader.cancel().catch(() => {});
        return true;
      }
    }
  } catch {
    return true;
  } finally {
    reader.releaseLock();
  }
}
