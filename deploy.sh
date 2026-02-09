#!/bin/bash

# Script to deploy the Todo application to Minikube using Helm

set -e  # Exit immediately if a command exits with a non-zero status

echo "Starting deployment of Todo application to Minikube..."

# Check if Minikube is running
if ! minikube status &> /dev/null; then
    echo "Starting Minikube..."
    minikube start --cpus=4 --memory=8192 --disk-size=20g
fi

# Enable required Minikube addons
minikube addons enable ingress
minikube addons enable metrics-server

# Build Docker images for all components
echo "Building Docker images..."

eval $(minikube docker-env)

# Build frontend image
echo "Building frontend image..."
docker build -f k8s/docker/frontend.Dockerfile . -t todo-frontend:latest

# Build backend image
echo "Building backend image..."
docker build -f k8s/docker/backend.Dockerfile . -t todo-backend:latest

# Build MCP server image
echo "Building MCP server image..."
docker build -f k8s/docker/mcp-server.Dockerfile . -t mcp-server:latest

# Build chatbot image
echo "Building chatbot image..."
docker build -f k8s/docker/chatbot.Dockerfile . -t todo-chatbot:latest

# Create Kubernetes secrets (these need to be created with actual values)
echo "Creating Kubernetes secrets..."
kubectl apply -f k8s/manifests/namespace.yaml

# Note: In a real deployment, you would need to provide actual secret values
# For demo purposes, we're applying the templates but they need real values
kubectl create secret generic better-auth-secret \
    --from-literal=BETTER_AUTH_SECRET=$(openssl rand -base64 32) \
    --namespace=todo-app \
    --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret generic cohere-api-key \
    --from-literal=COHERE_API_KEY="YOUR_COHERE_API_KEY_HERE" \
    --namespace=todo-app \
    --dry-run=client -o yaml | kubectl apply -f -

kubectl create secret generic neon-db-url \
    --from-literal=DATABASE_URL="YOUR_DATABASE_URL_HERE" \
    --namespace=todo-app \
    --dry-run=client -o yaml | kubectl apply -f -

# Install the Helm chart
echo "Installing Helm chart..."
helm upgrade --install todo-app k8s/helm/todo-app-chart \
    --namespace todo-app \
    --create-namespace \
    --timeout=10m

# Wait for all deployments to be ready
echo "Waiting for deployments to be ready..."
kubectl wait --for=condition=ready pod -l app=frontend -n todo-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=backend -n todo-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=mcp-server -n todo-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=chatbot -n todo-app --timeout=300s

echo "Deployment completed successfully!"

# Show the services
echo "Services:"
kubectl get svc -n todo-app

# Show the frontend URL
FRONTEND_URL=$(minikube service frontend-service -n todo-app --url)
echo "Frontend is accessible at: $FRONTEND_URL"

echo "To access the application, visit: $FRONTEND_URL"