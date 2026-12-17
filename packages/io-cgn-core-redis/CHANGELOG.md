# @pagopa/io-cgn-core-redis

## 1.0.0

### Major Changes

- 8cb9f7b: Upgrade Merchant to Node.js 24.24.0 and use Node.js 24 types in the shared Redis package.

## 0.3.0

### Minor Changes

- ba3daf8: Remove the password and single-node Redis clients: only a cluster is supported, with Entra ID authentication over TLS by default or a plain cluster when `entraIdEnabled` is `false`

## 0.2.0

### Minor Changes

- a990a65: Support a plain Redis cluster for local development and check Redis (PING) in the health endpoints

## 0.1.0

### Minor Changes

- 475842e: Update `redis` to v5 and move the Redis connection logic to `@pagopa/io-cgn-core-redis`, adding Entra ID authentication on a Redis cluster enabled by `REDIS_CLUSTER_ENABLED` and `REDIS_ENTRA_ID_ENABLED`
