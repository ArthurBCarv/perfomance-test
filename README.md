# Performance Test – Fake Store API (k6)

Teste de carga com [k6](https://k6.io) contra a [Fake Store API](https://fakestoreapi.com/docs#tag/Products/operation/getProductById) (`GET /products/{id}`), executado automaticamente no GitHub Actions.

## Configuração da rampa

Executor `ramping-vus`, iniciando com **7 VUs**, em **3 stages**, total de **3,5 minutos**, pico de **92 VUs**:

| Stage | Duração | Alvo de VUs | Descrição |
|-------|---------|-------------|-----------|
| 1 | 1m | 92 | Subida de 7 para 92 VUs |
| 2 | 1m30s | 92 | Platô em 92 VUs |
| 3 | 1m | 0 | Descida |

## Thresholds

| Métrica | Regra | Significado |
|---------|-------|-------------|
| `http_req_duration` | `p(90)<6800` | 90% das respostas abaixo de 6800 ms |
| `http_req_failed` | `rate<0.25` | Menos de 25% das requisições com erro |

## Checks

- Status HTTP 200
- O `id` retornado é o mesmo solicitado (ids aleatórios de 1 a 20)

## Executar localmente

```bash
k6 run tests/products-load.js
```

Outra API pode ser usada via variável de ambiente:

```bash
k6 run -e BASE_URL=https://jsonplaceholder.typicode.com -e RESOURCE=posts tests/products-load.js
```

## Pipeline

> A Fake Store API bloqueia os IPs dos runners do GitHub Actions (HTTP 403 em 100% das requisições, bloqueio Cloudflare), embora responda normalmente fora deles. A DummyJSON foi testada mas aplica rate limit sob carga sustentada. Por isso o pipeline usa por padrão a [JSONPlaceholder](https://jsonplaceholder.typicode.com) (`GET /posts/{id}`). Base URL e recurso podem ser trocados no disparo manual (`workflow_dispatch` → `base_url`, `resource`).

O workflow `.github/workflows/k6-performance.yml` roda em `push`/`pull_request` na `main` e manualmente (`workflow_dispatch`). Ele instala o k6, executa o teste e publica o `summary.json` como artefato.
