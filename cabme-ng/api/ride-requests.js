const PHONE_PATTERN = /^(?:(?:\+?234)|0)?[789]\d{9}$/;
const ALLOWED_RIDE_TYPES = new Set(['standard', 'comfort']);
const MAX_LOCATION_LENGTH = 160;

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function normalizeText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return sendJson(res, 503, { error: 'Ride requests are not available yet. Please call 0813 109 0386.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const pickup = normalizeText(body.pickup, MAX_LOCATION_LENGTH);
  const dropoff = normalizeText(body.dropoff, MAX_LOCATION_LENGTH);
  const phone = normalizeText(body.phone, 20).replace(/[\s()-]/g, '');
  const rideType = normalizeText(body.rideType, 20);
  const pickupAt = typeof body.pickupAt === 'string' ? new Date(body.pickupAt) : null;

  if (!pickup || !dropoff || pickup === dropoff || !PHONE_PATTERN.test(phone) || !ALLOWED_RIDE_TYPES.has(rideType) || !pickupAt || Number.isNaN(pickupAt.getTime())) {
    return sendJson(res, 400, { error: 'Please check your pickup, destination, phone number, ride type and pickup time.' });
  }
  if (pickupAt.getTime() < Date.now() - 60_000) {
    return sendJson(res, 400, { error: 'Pickup time must be in the future.' });
  }

  try {
    const response = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/ride_requests`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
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
      return sendJson(res, 502, { error: 'We could not save your request. Please call 0813 109 0386.' });
    }
    return sendJson(res, 201, { received: true });
  } catch {
    return sendJson(res, 502, { error: 'We could not reach our booking service. Please call 0813 109 0386.' });
  }
};
