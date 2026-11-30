import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/latest/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import http from 'k6/http';
import { check } from 'k6';
import { Trend, Rate } from 'k6/metrics';

export const getTopStoriesDuration = new Trend('get_top_stories', true);
export const getItemDuration = new Trend('get_item', true);
export const getUserDuration = new Trend('get_user', true);

export const RateTopStoriesOK = new Rate('top_stories_OK');
export const RateItemOK = new Rate('item_OK');
export const RateUserOK = new Rate('user_OK');

export const options = {
  vus: 7,
  thresholds: {
    http_req_duration: ['p(90)<6800'],
    http_req_failed: ['rate<0.25'],
    get_top_stories: ['p(90)<6800'],
    get_item: ['p(90)<6800'],
    get_user: ['p(90)<6800'],
    top_stories_OK: ['rate>0.75'],
    item_OK: ['rate>0.75'],
    user_OK: ['rate>0.75']
  },
  stages: [
    { duration: '30s', target: 7 },
    { duration: '1m', target: 50 },
    { duration: '1m', target: 92 },
    { duration: '1m', target: 92 }
  ]
};

export function handleSummary(data) {
  return {
    './src/output/index.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true })
  };
}

export default function () {
  const baseUrl = 'https://hacker-news.firebaseio.com/v0';

  const params = {
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const OK = 200;

  // 1. Lista das principais notícias
  const resTopStories = http.get(`${baseUrl}/topstories.json`, params);

  getTopStoriesDuration.add(resTopStories.timings.duration);

  RateTopStoriesOK.add(resTopStories.status === OK);

  check(resTopStories, {
    'GET Top Stories - Status 200': () => resTopStories.status === OK,
    'GET Top Stories - Retorna lista de IDs': () =>
      Array.isArray(resTopStories.json()) && resTopStories.json().length > 0
  });

  if (resTopStories.status !== OK) {
    return;
  }

  // 2. Detalhes de uma notícia aleatória da lista
  const ids = resTopStories.json();
  const id = ids[Math.floor(Math.random() * ids.length)];

  const resItem = http.get(`${baseUrl}/item/${id}.json`, params);

  getItemDuration.add(resItem.timings.duration);

  RateItemOK.add(resItem.status === OK);

  check(resItem, {
    'GET Item - Status 200': () => resItem.status === OK,
    'GET Item - ID correto': () => resItem.json('id') === id,
    'GET Item - Possui autor': () => typeof resItem.json('by') === 'string'
  });

  if (resItem.status !== OK || !resItem.json('by')) {
    return;
  }

  // 3. Perfil do autor da notícia
  const author = resItem.json('by');

  const resUser = http.get(`${baseUrl}/user/${author}.json`, params);

  getUserDuration.add(resUser.timings.duration);

  RateUserOK.add(resUser.status === OK);

  check(resUser, {
    'GET User - Status 200': () => resUser.status === OK,
    'GET User - Usuário correto': () => resUser.json('id') === author
  });
}
