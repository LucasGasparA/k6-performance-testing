# Grafana K6 Performance Testing - Hacker News API

## GitHub Actions

[![K6 Performance Testing](https://github.com/LucasGasparA/k6-performance-testing/actions/workflows/node.js.yml/badge.svg)](https://github.com/LucasGasparA/k6-performance-testing/actions/workflows/node.js.yml)

## API testada

[Hacker News API](https://github.com/HackerNews/API) (`https://hacker-news.firebaseio.com/v0`)

Fluxo executado por cada VU:

1. `GET /topstories.json` - lista das principais notícias
2. `GET /item/{id}.json` - detalhes de uma notícia aleatória da lista
3. `GET /user/{autor}.json` - perfil do autor da notícia

## Cenário

**Rampa (stages):** inicia com 7 VUs, máximo de 92 VUs, tempo total de 3,5 minutos.

| Stage | Duração | VUs |
| ----- | ------- | --- |
| 1     | 30s     | 7   |
| 2     | 1m      | 50  |
| 3     | 1m      | 92  |
| 4     | 1m      | 92  |

**Thresholds:**

- `http_req_duration: p(90)<6800` - 90% das respostas abaixo de 6800ms
- `http_req_failed: rate<0.25` - menos de 25% das requisições com erro
- Métricas customizadas (`Trend` e `Rate`) por endpoint

## Getting Started

In order to execute this project you must follow the steps below:

1. Install [Node JS](https://nodejs.org/) (version >= 22.x)
1. Install [Grafana K6](https://dl.k6.io/msi/k6-latest-amd64.msi)
1. Run `npm i --save-dev` to install all the project dependencies
1. Run `npm run ci` to execute the entire test suite

All execution reports can be found in `src/output`.
