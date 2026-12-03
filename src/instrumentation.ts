export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { environment } = await import('../backend/config/server');
    environment();
  }
}
