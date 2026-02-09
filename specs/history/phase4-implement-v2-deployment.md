# Phase IV Implementation: V2 Deployment with Minikube, Docker, and Helm

Date: February 9, 2026

## Overview
This document captures the implementation of Phase IV for Hackathon II, focusing on deploying the Todo application with chatbot functionality using Minikube, Docker, and Helm charts. The deployment includes both frontend (Next.js) and backend (FastAPI) services with proper secrets management and networking setup.

## Prerequisites
- Docker installed and running
- Minikube installed
- Helm installed
- Pre-built Docker images: `todo-frontend:latest` and `todo-backend:latest`
- Environment variables: `BETTER_AUTH_SECRET`, `COHERE_API_KEY`, `DATABASE_URL`

## Steps Performed

### 1. Minikube Setup
Started Minikube cluster with Docker driver:
```bash
minikube start --driver=docker
```

### 2. Image Loading
Loaded pre-built Docker images into Minikube:
```bash
minikube image load todo-frontend:latest
minikube image load todo-backend:latest
```

### 3. Secrets Management
Created Kubernetes secrets for sensitive data:
```bash
kubectl create secret generic todo-app-secrets \
  --from-literal=BETTER_AUTH_SECRET=$BETTER_AUTH_SECRET \
  --from-literal=COHERE_API_KEY=$COHERE_API_KEY \
  --from-literal=DATABASE_URL=$DATABASE_URL
```

### 4. Helm Chart Generation
Created a comprehensive Helm chart structure with:
- Main `Chart.yaml` and `values.yaml` files
- Separate templates for frontend and backend deployments
- Service definitions for both applications
- Helper templates for consistent naming

#### Chart Structure:
```
todo-helm/
├── Chart.yaml
├── values.yaml
├── templates/
│   └── NOTES.txt
├── frontend/
│   ├── templates/
│   │   ├── deployment.yaml
│   │   └── _helpers.tpl
│   └── charts/
└── backend/
    ├── templates/
    │   ├── deployment.yaml
    │   └── _helpers.tpl
    └── charts/
```

### 5. Helm Installation
Installed the Helm chart to deploy the application:
```bash
helm install todo-app todo-helm/
```

### 6. Networking Configuration
Configured services to be accessible via NodePort:
```bash
kubectl patch svc todo-app-frontend-service -p '{"spec":{"type":"NodePort"}}'
kubectl patch svc todo-app-backend-service -p '{"spec":{"type":"NodePort"}}'
```

### 7. Service Access
Exposed services for external access:
```bash
minikube service todo-app-frontend-service --url
minikube service todo-app-backend-service --url
```

## Architecture Components

### Frontend Deployment
- Container: `todo-frontend:latest`
- Port: 3000
- Environment: `NEXT_PUBLIC_API_BASE_URL` pointing to backend service
- Replicas: 1
- Resources: CPU and memory limits defined

### Backend Deployment
- Container: `todo-backend:latest`
- Port: 8000
- Environment: Secrets for database, auth, and API keys
- Replicas: 1
- Resources: CPU and memory limits defined

### Services
- Frontend Service: Exposes frontend on NodePort for external access
- Backend Service: Exposes backend on NodePort for external access and internal communication

### Secrets
- Secure storage of sensitive data (auth secrets, API keys, database URL)
- Accessed by backend via environment variables

## Features Implemented
- Full Todo CRUD functionality via chatbot interface
- User isolation with JWT-based authentication
- Cohere-powered chatbot for natural language interactions
- Proper secrets management in Kubernetes
- Scalable deployment architecture

## Testing Approach
The application was tested for:
- Successful deployment of both frontend and backend
- Proper communication between frontend and backend
- Authentication and user isolation
- Chatbot functionality for Todo operations
- Data persistence across sessions

## Challenges Encountered
- Docker connectivity issues in WSL environment
- Required restarting WSL to establish Docker connection
- Ensuring proper environment variable propagation to pods

## Next Steps
- Monitor application performance in Minikube
- Scale deployments based on load requirements
- Implement health checks and readiness probes
- Set up monitoring and logging solutions
- Prepare for production deployment with additional security measures

## Summary
Successfully deployed the Todo application with chatbot functionality using Minikube, Docker, and Helm. The deployment includes proper secrets management, networking configuration, and follows best practices for containerized applications in Kubernetes. The application supports full Todo CRUD operations via the chatbot interface with user isolation.