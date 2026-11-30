import http from 'k6/http';
import { check, sleep } from 'k6';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

const BASE_URL = __ENV.BASE_URL || 'https://fakestoreapi.com';
const RESOURCE = __ENV.RESOURCE || 'products';

export const options = {
  scenarios: {
    rampa_produtos: {
      executor: 'ramping-vus',
      startVUs: 7,
      stages: [
        { duration: '1m', target: 92 },
        { duration: '1m30s', target: 92 },
        { duration: '1m', target: 0 },
      ],
      gracefulRampDown: '0s',
    },
  },
  thresholds: {
    http_req_duration: ['p(90)<6800'],
    http_req_failed: ['rate<0.25'],
  },
};

export default function () {
  const id = Math.floor(Math.random() * 20) + 1;
  const res = http.get(`${BASE_URL}/${RESOURCE}/${id}`, {
    headers: { Accept: 'application/json' },
  });

  check(res, {
    'status é 200': (r) => r.status === 200,
    'id retornado correto': (r) => {
      try {
        return r.json('id') === id;
      } catch (e) {
        return false;
      }
    },
  });

  sleep(1);
}

export function handleSummary(data) {
  return {
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    'summary.json': JSON.stringify(data, null, 2),
  };
}
