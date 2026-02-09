# Phase IV: Local Kubernetes Deployment

This project deploys the complete Todo application (frontend, backend, MCP server, and AI chatbot) locally using Kubernetes (Minikube), Docker containers, and Helm Charts.

## Architecture

The deployment consists of:
- **Frontend**: Next.js application running in a pod, exposed via NodePort
- **Backend**: FastAPI application with Todo CRUD endpoints, running in a pod
- **MCP Server**: Handles MCP tool communications for the chatbot
- **Chatbot**: AI-powered component that processes natural language and manages todos
- **External Services**: Neon PostgreSQL DB and Cohere API (accessed via secrets)

## Prerequisites

Before deploying, ensure you have the following tools installed:
- [Minikube](https://minikube.sigs.k8s.io/docs/start/)
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [Helm](https://helm.sh/docs/intro/install/)

## Deployment

### 1. Prepare Your Environment

First, start Minikube:
```bash
minikube start --cpus=4 --memory=8192 --disk-size=20g
```

Enable required addons:
```bash
minikube addons enable ingress
minikube addons enable metrics-server
```

### 2. Set Up Docker Environment

Configure Docker to use Minikube's container registry:
```bash
eval $(minikube docker-env)
```

### 3. Prepare Secrets

Create Kubernetes secrets with your actual credentials:

```bash
# Create the namespace
kubectl create namespace todo-app

# Create secrets (replace values with your actual credentials)
kubectl create secret generic better-auth-secret \
    --from-literal=BETTER_AUTH_SECRET="your_better_auth_secret_here" \
    --namespace=todo-app

kubectl create secret generic cohere-api-key \
    --from-literal=COHERE_API_KEY="your_cohere_api_key_here" \
    --namespace=todo-app

kubectl create secret generic neon-db-url \
    --from-literal=DATABASE_URL="your_database_url_here" \
    --namespace=todo-app
```

### 4. Build Docker Images

Build the Docker images for all components:

```bash
# Build frontend image
docker build -f k8s/docker/frontend.Dockerfile . -t todo-frontend:latest

# Build backend image
docker build -f k8s/docker/backend.Dockerfile . -t todo-backend:latest

# Build MCP server image
docker build -f k8s/docker/mcp-server.Dockerfile . -t mcp-server:latest

# Build chatbot image
docker build -f k8s/docker/chatbot.Dockerfile . -t todo-chatbot:latest
```

### 5. Deploy Using Helm

Deploy the application using the Helm chart:

```bash
helm install todo-app k8s/helm/todo-app-chart \
    --namespace todo-app \
    --create-namespace
```

### 6. Access the Application

Once deployed, you can access the frontend via Minikube's IP:

```bash
minikube service frontend-service -n todo-app
```

Or get the URL directly:
```bash
minikube service frontend-service -n todo-app --url
```

## Using the Automated Scripts

Alternatively, you can use the provided scripts for easier deployment:

### Deploy
```bash
chmod +x deploy.sh
./deploy.sh
```

### Cleanup
```bash
chmod +x cleanup.sh
./cleanup.sh
```

## Configuration

The Helm chart can be customized using values in `k8s/helm/todo-app-chart/values.yaml`. You can override values during installation:

```bash
helm install todo-app k8s/helm/todo-app-chart \
    --namespace todo-app \
    --create-namespace \
    --set frontend.replicaCount=2 \
    --set backend.resources.requests.memory=512Mi
```

## Troubleshooting

### Check Pod Status
```bash
kubectl get pods -n todo-app
```

### View Logs
```bash
kubectl logs -l app=backend -n todo-app
kubectl logs -l app=frontend -n todo-app
kubectl logs -l app=chatbot -n todo-app
```

### Port Forward for Debugging
```bash
kubectl port-forward -n todo-app svc/backend-service 8000:8000
```

## Security

- All sensitive data (API keys, database URLs) are stored in Kubernetes Secrets
- No hardcoded credentials in configuration files or Docker images
- Communication between services happens internally within the cluster

## Scaling

The application supports horizontal pod autoscaling. You can configure it in the values.yaml file or enable it after deployment:

```bash
kubectl autoscale deployment backend-deployment --cpu-percent=50 --min=1 --max=10 -n todo-app
```

## Development

For development, you can use Minikube's image pulling strategy to automatically use the latest built images:

```bash
kubectl patch deployment backend-deployment -n todo-app -p '{"spec":{"template":{"spec":{"containers":[{"name":"backend","imagePullPolicy":"Always"}]}}}}'
```