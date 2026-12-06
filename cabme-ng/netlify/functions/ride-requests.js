const PHONE_PATTERN = /^(?:(?:\+?234)|0)?[789]\d{9}$/;
const ALLOWED_RIDE_TYPES = new Set(['standard', 'comfort']);
const MAX_LOCATION_LENGTH = 160;
const MAX_BODY_BYTES = 10_000;

function json(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
    body: JSON.stringify(payload),
  };
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { ...json(405, { error: 'Method not allowed.' }), headers: { ...json(405, {}).headers, Allow: 'POST' } };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return json(503, { error: 'Ride requests are not available yet. Please call 0813 109 0386.' });
  }

  if (!event.body || Buffer.byteLength(event.body, 'utf8') > MAX_BODY_BYTES) {
    return json(413, { error: 'Request is empty or too large.' });
  }

  let body;
  try {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body;
    body = JSON.parse(rawBody);
  } catch {
    return json(400, { error: 'Request body must be valid JSON.' });
  }

  const pickup = cleanText(body.pickup, MAX_LOCATION_LENGTH);
  const dropoff = cleanText(body.dropoff, MAX_LOCATION_LENGTH);
  const phone = cleanText(body.phone, 20).replace(/[\s()-]/g, '');
  const rideType = cleanText(body.rideType, 20);
  const pickupAt = typeof body.pickupAt === 'string' ? new Date(body.pickupAt) : null;

  if (!pickup || !dropoff || pickup === dropoff || !PHONE_PATTERN.test(phone) || !ALLOWED_RIDE_TYPES.has(rideType) || !pickupAt || Number.isNaN(pickupAt.getTime())) {
    return json(400, { error: 'Please check your pickup, destination, phone number, ride type and pickup time.' });
  }
  if (pickupAt.getTime() < Date.now() - 60_000) {
    return json(400, { error: 'Pickup time must be in the future.' });
  }

  let endpoint;
  try {
    endpoint = new URL('/rest/v1/ride_requests', supabaseUrl);
    if (endpoint.protocol !== 'https:') throw new Error('Supabase URL must use HTTPS.');
  } catch {
    return json(503, { error: 'Booking service configuration is invalid. Please call 0813 109 0386.' });
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        pickup,
        dropoff,
        phone,
        ride_type: rideType,
        pickup_at: pickupAt.toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      // Do not return or log provider response bodies; they can contain sensitive data.
      return json(502, { error: 'We could not save your request. Please call 0813 109 0386.' });
    }
    return json(201, { received: true });
  } catch {
    return json(502, { error: 'We could not reach our booking service. Please call 0813 109 0386.' });
  }
};
