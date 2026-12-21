# Stage 3 & Stage 4: Kubernetes (Minikube) & Hybrid Architecture

This folder contains the Kubernetes manifests used to deploy the Course Notice Board on **Minikube** (Stage 3) and connect it to the PostgreSQL database running on the Ubuntu VM at `192.168.180.129:5432` (Stage 4 Hybrid).

## Manifests
- `configmap.yaml`: Non-secret environment variables (`PORT`, `DB_ENGINE`, `DB_HOST=192.168.180.129`, `DB_PORT=5432`, `DB_NAME`, `DB_USER`).
- `deployment.yaml`: Runs `noticeboard-app` (`retaj-course-notice-board:1.0`) with **2 replicas** and a `/ready` readiness probe.
- `service.yaml`: Exposes the deployment as a `NodePort` service (`3000:30200`).
- `secret.yaml` *(local only, excluded from Git)*: Stores `DB_PASSWORD`.

## How to Deploy
1. Start Minikube and build the image from the `docker/app` folder:
   ```powershell
   minikube start --driver=docker
   minikube image build -t retaj-course-notice-board:1.0 ./docker/app
