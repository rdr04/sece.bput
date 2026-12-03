export function success(data: unknown, requestId = crypto.randomUUID()) {
  return Response.json({success: true, data, meta: {requestId}}, {headers: {'Cache-Control': 'no-store', 'X-Request-ID': requestId}});
}
export function failure(code: string, status: number, requestId = crypto.randomUUID()) {
  return Response.json({success: false, error: {code, message: 'The request could not be processed.'}, meta: {requestId}}, {status, headers: {'Cache-Control': 'no-store', 'X-Request-ID': requestId}});
}
