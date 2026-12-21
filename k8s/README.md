# CET322 Course Notice Board - Stage 3

## Overview

Stage 3 implements a containerized Course Notice Board
application on Kubernetes using Minikube.

The stateless Node.js application runs with two default
replicas and supports scaling to four replicas.

All application replicas share a PostgreSQL database
with persistent storage.

## Architecture

Browser
  |
NodePort Service (30080)
  |
Notice Board Application (2-4 replicas)
  |
PostgreSQL ClusterIP Service (5432)
  |
PostgreSQL Deployment (1 replica)
  |
PersistentVolumeClaim (1Gi)

## Environment

- Operating system: Windows 11
- Cluster: Minikube
- Kubernetes: v1.37.0
- Database: PostgreSQL 16.16
- Database image: postgres:16-alpine
- Application: Node.js / Express
- Application image: retaj-course-notice-board:1.0
- Namespace: course-notice-board
- StorageClass: standard
- Persistent storage: 1Gi
- Application replicas: 2 by default, tested with 4
- Database replicas: 1

## Kubernetes Files

| File | Purpose |
| --- | --- |
| namespace.yaml | Dedicated project namespace |
| db-pvc.yaml | Persistent database storage |
| db-deployment.yaml | PostgreSQL deployment |
| db-service.yaml | Internal database service |
| secret.example.yaml | Database administrator credentials template |
| app-secret.example.yaml | Application password template |
| configmap.yaml | Application environment configuration |
| deployment.yaml | Application deployment and health probes |
| service.yaml | Application NodePort Service |

## Prerequisites

- Docker Desktop
- Minikube
- kubectl
- Git
- PowerShell
- Application PostgreSQL schema from Member 2

Run all commands from the repository root.

## Fresh Installation

These instructions are for a new installation.
Do not recreate credentials or database roles in an
existing working installation.

### 1. Start Kubernetes

```powershell
minikube start
kubectl get nodes
```

### 2. Create namespace and persistent storage

```powershell
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/db-pvc.yaml
```

### 3. Create database administrator credentials

```powershell
$dbPassword = [guid]::NewGuid().ToString("N")

kubectl create secret generic db-secret `
  --from-literal=POSTGRES_USER=notice_user `
  --from-literal=POSTGRES_PASSWORD=$dbPassword `
  --from-literal=POSTGRES_DB=notice_board `
  -n course-notice-board

Remove-Variable dbPassword
```

Never commit real credentials.

### 4. Deploy PostgreSQL

```powershell
kubectl apply -f k8s/db-deployment.yaml
kubectl apply -f k8s/db-service.yaml

kubectl rollout status deployment/postgres `
  -n course-notice-board --timeout=180s
```

### 5. Initialize the application schema

Use the PostgreSQL schema supplied by Member 2.

After the application source is integrated into the
shared repository, the expected path is app/db/postgres.sql.

```powershell
Get-Content -Raw app/db/postgres.sql |
  kubectl exec -i -n course-notice-board deployment/postgres -- `
  psql -X -U notice_user -d notice_board -v ON_ERROR_STOP=1
```

If the schema is not yet present in the repository,
obtain the approved schema from Member 2 before continuing.

### 6. Create a restricted application database user

Open PostgreSQL:

```powershell
kubectl exec -it -n course-notice-board deployment/postgres -- `
  psql -U notice_user -d notice_board
```

Execute the following SQL for a fresh installation:

```sql
CREATE ROLE notice_app WITH LOGIN
NOSUPERUSER NOCREATEDB NOCREATEROLE
NOREPLICATION NOBYPASSRLS;

GRANT CONNECT ON DATABASE notice_board TO notice_app;
GRANT USAGE ON SCHEMA public TO notice_app;
GRANT SELECT, INSERT ON TABLE public.notices TO notice_app;
GRANT USAGE, SELECT ON SEQUENCE public.notices_id_seq TO notice_app;
```

Set the application password interactively:

```text
\password notice_app
```

Exit PostgreSQL:

```text
\q
```

### 7. Create the application Secret

Enter the same password assigned to notice_app.

```powershell
$securePassword = Read-Host "Application database password" -AsSecureString

$plainPassword = [System.Net.NetworkCredential]::new(
    "", $securePassword
).Password

$secret = @{
    apiVersion = "v1"
    kind = "Secret"
    metadata = @{
        name = "notice-board-app-secret"
        namespace = "course-notice-board"
    }
    type = "Opaque"
    stringData = @{
        DB_PASSWORD = $plainPassword
    }
}

$secret | ConvertTo-Json -Depth 5 | kubectl create -f -

Remove-Variable securePassword,plainPassword,secret
```

### 8. Load the application image

```powershell
docker pull ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0

docker tag ghcr.io/retajjadell190-design/retaj-course-notice-board:1.0 `
  retaj-course-notice-board:1.0

minikube image load retaj-course-notice-board:1.0
```

The tested registry digest was:

sha256:7116977cc2f4f907b4a22782ad818b3bc91e75b33e1a581fea7590f76c0302c1

Verify the pulled image against the approved team image.

### 9. Deploy the application

```powershell
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml

kubectl rollout status deployment/notice-board `
  -n course-notice-board --timeout=180s
```

### 10. Verify the deployment

```powershell
kubectl get deployments,pods,svc,pvc -n course-notice-board
```

### 11. Access the application

```powershell
minikube service notice-board-service -n course-notice-board
```

Keep the service tunnel running while accessing the
application through the browser.

## Database Configuration

| Setting | Value |
| --- | --- |
| DB_ENGINE | postgres |
| DB_HOST | postgres-service |
| DB_PORT | 5432 |
| DB_NAME | notice_board |
| DB_USER | notice_app |
| DB_PASSWORD | Kubernetes Secret |
| PORT | 3000 |

The administrator account is notice_user.

The application uses the restricted notice_app account.

PostgreSQL is exposed internally through a ClusterIP
Service rather than an external NodePort.

## Health Checks

- Liveness: GET /health
- Readiness: GET /ready
- Application port: 3000
- Readiness timeout: 10 seconds

The readiness endpoint verifies database availability
and access to the application schema.

## Scaling

```powershell
kubectl scale deployment notice-board --replicas=4 `
  -n course-notice-board

kubectl rollout status deployment/notice-board `
  -n course-notice-board --timeout=180s
```

The manifest retains two default replicas.

The live deployment was successfully scaled to four.

Reapplying the original deployment manifest may return
the desired replica count to two.

## Verified Test Results

Testing period: December 18-21, 2026.

| Test | Result |
| --- | --- |
| PostgreSQL deployment | Passed |
| PersistentVolume binding | Passed |
| Local SQL query | Passed |
| Internal database connectivity | Passed |
| Authenticated remote SQL query | Passed |
| Restricted application user authentication | Passed |
| Application deployment | Passed |
| Application browser access | Passed |
| Application database integration | Passed |
| Cross-replica data sharing | Passed |
| Scaling from 2 to 4 replicas | Passed |
| Application Pod self-healing | Passed |
| PostgreSQL Pod self-healing | Passed |
| Announcement persistence | Passed |
| CPU and memory measurements | Completed |
| Storage and image measurements | Completed |
| Application startup benchmark | Completed |

## Database Persistence Evidence

Initial database test on December 18:

Original Pod:
postgres-5bd8f884db-ngmnz

Replacement Pod:
postgres-5bd8f884db-492cd

The following record survived database Pod replacement:

- ID: 1
- Message: Kubernetes persistence test successful
- Timestamp: 2026-12-18 16:02:59.074697

A temporary PostgreSQL client Pod also retrieved this
record through postgres-service.

## Application Self-Healing Evidence

Deleted application Pod:
notice-board-78499546b7-lsmsn

Replacement application Pod:
notice-board-78499546b7-vm5nc

Recovery time: 11.01 seconds.

The deployment returned to four ready replicas.
All existing announcements remained in PostgreSQL.

## Integrated Database Recovery Evidence

Test date: December 21, 2026.

Original PostgreSQL Pod:
postgres-5bd8f884db-492cd

Replacement PostgreSQL Pod:
postgres-5bd8f884db-xc76j

Recovery time: 6.51 seconds.

The same PersistentVolumeClaim remained Bound.

PersistentVolume:
pvc-edd786a5-83fb-4894-8b4c-0ce64a710522

All three application records survived:

| ID | Title |
| --- | --- |
| 2 | Kubernetes Stage 3 Test |
| 3 | lab 2 change |
| 4 | lab 1 |

All four application replicas returned to or remained
in the Ready state.

## Table 7 - Performance Measurements

Measurement date: December 21, 2026.

| Metric | Result |
| --- | --- |
| Warm application startup | 11.11 seconds |
| Scaling from 2 to 4 replicas | 21.38 seconds |
| Application Pod recovery | 11.01 seconds |
| PostgreSQL Pod recovery | 6.51 seconds |
| Application image in Minikube | 76.3 MB |
| PostgreSQL image in Minikube | 119 MB |
| Combined reported image sizes | 195.3 MB |
| Application image reported by Docker | 278.15 MiB |
| Database directory usage | 46.2 MiB |
| Persistent storage allocation | 1 GiB |
| Average application replica memory | 34.75 MiB |
| Four application replicas memory | 139 MiB |
| PostgreSQL memory | 29 MiB |
| Combined workload memory | 168 MiB |
| Combined workload CPU | 19 millicores |
| Minikube node memory | 1213 MiB |
| Minikube node CPU | 270 millicores (4%) |
| Effort to run four copies | One scaling command |
| Behavior after Pod deletion | Automatic replacement |
| Data persistence | All three records preserved |

## Benchmark Methodology

Startup time was measured from applying a temporary
two-replica Deployment until successful rollout.

The application image was already loaded, PostgreSQL
was running, and four main application replicas remained
active during the benchmark.

The temporary Deployment used separate labels and was
removed after measurement.

Scaling and recovery times were measured using PowerShell
timestamps and Kubernetes rollout completion.

CPU and memory were measured using Kubernetes Metrics Server.

```powershell
kubectl top pods -n course-notice-board --containers
kubectl top nodes
```

Image sizes were obtained from the container runtime:

```powershell
minikube ssh -- "sudo crictl images"
```

Database directory usage was measured using:

```powershell
kubectl exec -n course-notice-board deployment/postgres -- `
  du -sh /var/lib/postgresql/data
```

## Limitations

- Startup measurement represents warm application startup,
  not complete cluster or cold system startup.
- Performance timings represent individual test runs.
- Resource measurements are snapshots, not load tests.
- Reported image sizes are not equivalent to total
  physical disk consumption.
- The PVC capacity is a requested allocation and is not
  necessarily an enforced filesystem quota in Minikube.
- Single-replica PostgreSQL recovery may cause temporary
  application unavailability.
- Recovery tests do not establish zero downtime.
- Minikube host-local storage does not provide protection
  against complete node or cluster loss.
- Backup creation was verified, but a Kubernetes database
  backup restoration was not tested.

## Security and Operational Notes

- Never commit actual credentials or database backups.
- Example Secret files contain placeholders only.
- Do not apply example Secrets directly.
- Do not apply the entire k8s directory at once.
- Preserve existing credentials when reusing the PVC.
- Changing a Secret does not automatically change an
  existing PostgreSQL role password.
- Do not delete the PVC unless data removal is intended.
- Do not scale PostgreSQL like a stateless application.
- Use the restricted notice_app account for the application.

## Final Stage 3 Status

Technical implementation, integration testing, scaling,
self-healing, persistence testing and benchmarking are
complete.

Remaining administrative tasks:

- Final GitHub integration and review.
- Organize testing screenshots.
- Prepare the demonstration video.

## Stage 4 - Hybrid Deployment

Stage 4 is pending.

The same application image will connect to PostgreSQL
hosted on the external Ubuntu VM.

The VM address, database credentials, network connectivity
and remote database configuration must be confirmed before
Stage 4 integration.

Stage 3 resources should be preserved for demonstration.

## Final Stage 3 Verification and Updated Measurements

Test date: December 21, 2026.

### Infrastructure Verification

| Component | Verified result |
| --- | --- |
| Kubernetes node | Ready, v1.37.0 |
| Application replicas | 4/4 Ready |
| PostgreSQL replicas | 1/1 Ready |
| Container restarts | 0 |
| PersistentVolumeClaim | Bound |
| PersistentVolume | Bound |
| Health endpoint | OK |
| Readiness endpoint | OK |
| Notices API | All three records returned |

### Idle Resource Measurements

The workload consisted of four application replicas
and one PostgreSQL replica.

A 120-second idle preparation period was followed by
three measurements at 30-second intervals.

All memory values below are in MiB.

| Component | Sample 1 | Sample 2 | Sample 3 | Average |
| --- | --- | --- | --- | --- |
| Application replicas | 210 | 210 | 170 | 196.67 |
| PostgreSQL | 53 | 53 | 52 | 52.67 |
| Total workload | 263 | 263 | 222 | 249.33 |
| Minikube node | 1367 | 1367 | 1264 | 1332.67 |

Average workload CPU: 13.67 millicores.

Average Minikube node CPU: 224 millicores.

These measurements supersede the earlier memory
snapshot for idle-memory reporting.

### Disk Usage Measurements

| Component | Measured size |
| --- | --- |
| Backing filesystem used space | 5.4 GiB |
| Container runtime directory | 1.8 GiB |
| Kubelet directory | 1.4 MiB |
| PostgreSQL data directory | 46.2 MiB |
| Application image | 76.3 MB |
| PostgreSQL image | 119 MB |
| Combined reported image sizes | 195.3 MB |
| Requested PVC capacity | 1 GiB |

Persistent volume host path:

`/tmp/hostpath-provisioner/course-notice-board/db-pvc`

The backing filesystem includes shared storage.
Container runtime usage includes infrastructure images
and previously loaded images.

These measurements overlap and must not be added
together as total application disk consumption.

### Live Availability and Self-Healing Test

The application Service was monitored using 60
HTTP requests to the notices API.

Each response was checked for the presence of
the three expected notice IDs.

| Metric | Result |
| --- | --- |
| Total requests | 60 |
| Successful requests | 60 |
| Failed requests | 0 |
| Data mismatches | 0 |
| Observed request success | 100% |
| Deleted application Pod | notice-board-78499546b7-mphk7 |
| Replacement Pod | notice-board-78499546b7-cpv77 |
| Replacement Pod IP | 10.244.0.15 |
| Ready application Pods after recovery | 4 |
| Ready PostgreSQL Pods | 1 |
| Preserved database records | 3/3 |
| Current container restarts | 0 |

All monitored requests succeeded.

The deleted application Pod was replaced automatically,
and all three database records remained available
after recovery.

This finite sampling test does not establish guaranteed
zero downtime. Screenshot evidence should establish
the timing of Pod deletion relative to HTTP monitoring.

### Final Table 7 Results

| Required metric | Stage 3 result |
| --- | --- |
| Time to start service | 11.11 seconds, warm application startup |
| Disk space used | 1.8 GiB runtime storage; 46.2 MiB database data; 195.3 MB reported workload image sizes |
| Idle memory | 249.33 MiB workload; 1332.67 MiB node |
| Behaviour when application is stopped | Automatic Pod replacement; earlier recovery measured at 11.01 seconds; 60/60 successful requests in the final monitoring test |
| Effort to run four copies | One scaling command; 21.38 seconds |

### Additional Measurement Limitations

- Idle measurements represent three samples rather than
  a long-duration performance benchmark.
- Identical consecutive readings may reflect the
  Metrics Server refresh interval.
- Node memory includes Kubernetes infrastructure.
- Disk usage is not an isolated application-only total.
- Startup and storage measurement scopes should be
  aligned across all four deployment models.
- Successful sampled requests do not prove continuous
  availability between samples.

### Final Technical Status

Stage 3 implementation and final technical verification
are complete.

The remaining work consists of evidence organization,
repository review, team integration and demonstration
preparation.

Stage 4 integration remains dependent on external
Ubuntu VM and PostgreSQL connection details.
