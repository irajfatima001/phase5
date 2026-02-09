# Phase IV Local Kubernetes Deployment - Tasks

## Feature Overview

Deploy the complete Phase II + Phase III Todo application locally using Kubernetes (Minikube), Docker containers, Helm Charts, with all components in pods, secrets management, networking, and local testing. The deployment includes Next.js frontend, FastAPI backend, MCP server, and AI chatbot with Cohere API integration.

## Dependencies

- User Story 2 (Secure Access) must be completed before User Story 3 (Full Functionality)
- User Story 4 (Component Communication) enables proper integration between components
- User Story 1 (Complete Application Deployment) is foundational and enables all other stories

## Parallel Execution Examples

- T002-T004 (Dockerfiles) can run in parallel
- T007-T009 (Secrets) can run in parallel
- US2 tasks can run in parallel with US4 tasks after foundational setup

## Implementation Strategy

Start with foundational setup (environment, Dockerfiles, secrets), then implement User Story 1 (core deployment), followed by User Story 2 (security), User Story 4 (communication), and finally User Story 3 (full functionality). This ensures each increment is independently testable and builds upon the previous work.

---

## Phase 1: Setup

- [ ] T001 Create k8s directory structure for manifests and Helm charts
- [ ] T002 Install and verify Minikube, kubectl, and Helm on local machine
- [ ] T003 Initialize Helm chart structure with required directories
- [ ] T004 Create initial values.yaml with placeholder configurations

## Phase 2: Foundational

- [ ] T005 [P] Create Dockerfile for Next.js frontend in k8s/docker/frontend.Dockerfile
- [ ] T006 [P] Create Dockerfile for FastAPI backend in k8s/docker/backend.Dockerfile
- [ ] T007 [P] Create Dockerfile for MCP server in k8s/docker/mcp-server.Dockerfile
- [ ] T008 [P] Create Dockerfile for AI chatbot in k8s/docker/chatbot.Dockerfile
- [ ] T009 [P] Create Kubernetes Secret manifest for BETTER_AUTH_SECRET in k8s/secrets/auth-secret.yaml
- [ ] T010 [P] Create Kubernetes Secret manifest for COHERE_API_KEY in k8s/secrets/cohere-secret.yaml
- [ ] T011 [P] Create Kubernetes Secret manifest for DATABASE_URL in k8s/secrets/db-secret.yaml
- [ ] T012 Create namespace manifest in k8s/manifests/namespace.yaml
- [ ] T013 Set up local Minikube cluster with sufficient resources

## Phase 3: [US1] Deploy Complete Application Locally

- [ ] T014 [US1] Create Deployment manifest for Next.js frontend in k8s/manifests/frontend-deployment.yaml
- [ ] T015 [US1] Create Deployment manifest for FastAPI backend in k8s/manifests/backend-deployment.yaml
- [ ] T016 [US1] Create Deployment manifest for MCP server in k8s/manifests/mcp-server-deployment.yaml
- [ ] T017 [US1] Create Deployment manifest for AI chatbot in k8s/manifests/chatbot-deployment.yaml
- [ ] T018 [US1] Create Service manifest for Next.js frontend in k8s/manifests/frontend-service.yaml
- [ ] T019 [US1] Create Service manifest for FastAPI backend in k8s/manifests/backend-service.yaml
- [ ] T020 [US1] Create Service manifest for MCP server in k8s/manifests/mcp-server-service.yaml
- [ ] T021 [US1] Create Service manifest for AI chatbot in k8s/manifests/chatbot-service.yaml
- [ ] T022 [US1] Configure environment variables in deployments to use Kubernetes secrets
- [ ] T023 [US1] Test basic deployment of all components to Minikube
- [ ] T024 [US1] Verify all pods are running and healthy in the cluster

**Goal**: All application components (frontend, backend, MCP server, chatbot) run as separate pods in Minikube

**Independent Test Criteria**: Deploy the application using Helm charts and verify all components start successfully as separate pods

## Phase 4: [US2] Secure Access to External Services

- [ ] T025 [US2] Configure backend to connect to external Neon DB using DATABASE_URL from secrets
- [ ] T026 [US2] Configure chatbot to access Cohere API using COHERE_API_KEY from secrets
- [ ] T027 [US2] Verify database connectivity from backend pod in k8s/tests/db-connectivity-test.yaml
- [ ] T028 [US2] Verify Cohere API access from chatbot pod in k8s/tests/cohere-api-test.yaml
- [ ] T029 [US2] Test that credentials are not exposed in pod logs or configurations
- [ ] T030 [US2] Validate that secrets are properly mounted as environment variables

**Goal**: Application securely connects to external services (Neon DB, Cohere API) using Kubernetes secrets

**Independent Test Criteria**: Verify that the application connects to external services using credentials stored in Kubernetes secrets

## Phase 5: [US4] Component Communication

- [ ] T031 [US4] Configure internal service communication using Kubernetes DNS names
- [ ] T032 [US4] Set backend API endpoint to use internal service name in frontend configuration
- [ ] T033 [US4] Configure chatbot to call backend via internal service in k8s/config/chatbot-configmap.yaml
- [ ] T034 [US4] Test API calls between frontend and backend services
- [ ] T035 [US4] Test MCP tool communication between chatbot and backend
- [ ] T036 [US4] Verify all inter-service communication works within the cluster

**Goal**: Frontend, backend, and chatbot components communicate properly within the Kubernetes cluster

**Independent Test Criteria**: Verify that API calls between components succeed within the cluster

## Phase 6: [US3] Full Application Functionality

- [ ] T037 [US3] Configure NodePort or Ingress to expose frontend via Minikube IP/port
- [ ] T038 [US3] Test frontend accessibility via Minikube IP/port
- [ ] T039 [US3] Verify JWT authentication works in containerized environment
- [ ] T040 [US3] Test Todo CRUD operations through UI in deployed environment
- [ ] T041 [US3] Test chatbot functionality for managing todos via Cohere API
- [ ] T042 [US3] Verify user isolation is maintained across all components
- [ ] T043 [US3] Test that users only see their own data due to JWT-based user isolation
- [ ] T044 [US3] Verify tasks created via chatbot appear in frontend UI
- [ ] T045 [US3] Validate conversation state preservation in Neon database

**Goal**: Full application functionality (Todo CRUD operations, chatbot interaction) works in Kubernetes deployment

**Independent Test Criteria**: Perform all core operations (creating, updating, deleting, listing tasks) through both the UI and chatbot interface

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T046 Add liveness and readiness probes to all deployments
- [ ] T047 Configure resource requests and limits for all pods
- [ ] T048 Create Helm templates for all Kubernetes manifests
- [ ] T049 Parameterize Helm chart values for different environments
- [ ] T050 Create deployment script for easy installation
- [ ] T051 Document the deployment process in README.md
- [ ] T052 Create cleanup script for removing the deployment
- [ ] T053 Perform end-to-end testing of complete application
- [ ] T054 Optimize Docker images for size and build time
- [ ] T055 Verify all success criteria from specification are met