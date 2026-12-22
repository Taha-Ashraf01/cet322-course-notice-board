# Kubernetes Improvements

## Changes
- Corrected Docker Compose build context and SQL schema paths.
- Added a liveness probe using /health.
- Improved the readiness probe using /ready.
- Added a database Secret template without real credentials.

## Validation Results
- Docker Compose configuration validation: Passed.
- Kubernetes server-side dry run: Passed.
- Updated application image build: Passed.
- Local application replicas: 2/2 Ready.
- New application container restarts: 0.
- Health endpoint: Passed.
- Readiness endpoint: Passed.
- Existing database records: 3/3 retrieved.
- Original Stage 3 application: 4/4 Ready.
- Local application URL: http://localhost:8085

## Testing Environment
The updated application was tested using a separate
container image and the existing in-cluster PostgreSQL
database. The original Stage 3 deployment was preserved.

## Limitations
Actual Stage 4 connectivity to the external Ubuntu VM
is pending confirmation and integration testing.
Probe failure behavior has not yet been tested.

## Security
Never commit real database credentials.
The secret.example.yaml file is a template only.
Do not deploy it with the placeholder password.
