#!/bin/bash

# Phase IV: Minikube Deployment Script for Todo Application
# This script assumes Docker is running and accessible

set -e  # Exit on any error

echo "Starting Phase IV: Minikube Deployment"

# Step 1: Start Minikube with Docker driver
echo "Step 1: Starting Minikube..."
if ! command -v minikube &> /dev/null; then
    echo "Installing Minikube..."
    curl -Lo minikube https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
    chmod +x minikube
    sudo mv minikube /usr/local/bin/
fi

minikube start --driver=docker

# Step 2: Load Docker images into Minikube
echo "Step 2: Loading Docker images into Minikube..."
minikube image load todo-frontend:latest
minikube image load todo-backend:latest

# Step 3: Create Kubernetes Secrets
echo "Step 3: Creating Kubernetes Secrets..."
kubectl create secret generic todo-app-secrets \
  --from-literal=BETTER_AUTH_SECRET=$(echo $BETTER_AUTH_SECRET) \
  --from-literal=COHERE_API_KEY=$(echo $COHERE_API_KEY) \
  --from-literal=DATABASE_URL=$(echo $DATABASE_URL) \
  --dry-run=client -o yaml | kubectl apply -f -

# Step 4: Generate Helm Charts
echo "Step 4: Generating Helm Charts..."

# Create directory structure
mkdir -p todo-helm/{backend,frontend}/{templates,charts}
touch todo-helm/Chart.yaml todo-helm/values.yaml

# Create main Chart.yaml
cat << 'EOF' > todo-helm/Chart.yaml
apiVersion: v2
name: todo-app
description: A Helm chart for the Todo application
type: application
version: 0.1.0
appVersion: "1.0.0"
maintainers:
  - name: Hackathon Team
EOF

# Create main values.yaml
cat << 'EOF' > todo-helm/values.yaml
# Global configurations
global:
  imagePullPolicy: IfNotPresent

# Frontend configurations
frontend:
  replicaCount: 1
  image:
    repository: todo-frontend
    tag: latest
  service:
    type: NodePort
    port: 3000
  resources:
    limits:
      cpu: 500m
      memory: 512Mi
    requests:
      cpu: 100m
      memory: 128Mi

# Backend configurations
backend:
  replicaCount: 1
  image:
    repository: todo-backend
    tag: latest
  service:
    type: NodePort
    port: 8000
  resources:
    limits:
      cpu: 500m
      memory: 512Mi
    requests:
      cpu: 100m
      memory: 128Mi
EOF

# Create frontend templates
mkdir -p todo-helm/frontend/templates

cat << 'EOF' > todo-helm/frontend/templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "frontend.fullname" . }}
  labels:
    {{- include "frontend.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.frontend.replicaCount }}
  selector:
    matchLabels:
      {{- include "frontend.selectorLabels" . | nindent 6 }}
  template:
    metadata:
      labels:
        {{- include "frontend.selectorLabels" . | nindent 8 }}
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.frontend.image.repository }}:{{ .Values.frontend.image.tag }}"
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: 3000
          env:
            - name: NEXT_PUBLIC_API_BASE_URL
              value: "http://{{ include "backend.fullname" . }}-service:{{ .Values.backend.service.port }}"
          resources:
            {{- toYaml .Values.frontend.resources | nindent 12 }}
---
apiVersion: v1
kind: Service
metadata:
  name: {{ include "frontend.fullname" . }}-service
  labels:
    {{- include "frontend.labels" . | nindent 4 }}
spec:
  type: {{ .Values.frontend.service.type }}
  ports:
    - port: {{ .Values.frontend.service.port }}
      targetPort: 3000
      protocol: TCP
      name: http
  selector:
    {{- include "frontend.selectorLabels" . | nindent 4 }}
EOF

cat << 'EOF' > todo-helm/frontend/templates/_helpers.tpl
{{/*
Expand the name of the chart.
*/}}
{{- define "frontend.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Create a default fully qualified app name.
*/}}
{{- define "frontend.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Common labels
*/}}
{{- define "frontend.labels" -}}
helm.sh/chart: {{ include "frontend.chart" . }}
{{ include "frontend.selectorLabels" . }}
{{- if .Chart.AppVersion }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/*
Selector labels
*/}}
{{- define "frontend.selectorLabels" -}}
app.kubernetes.io/name: {{ include "frontend.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
Chart label
*/}}
{{- define "frontend.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}
EOF

# Create backend templates
mkdir -p todo-helm/backend/templates

cat << 'EOF' > todo-helm/backend/templates/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "backend.fullname" . }}
  labels:
    {{- include "backend.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.backend.replicaCount }}
  selector:
    matchLabels:
      {{- include "backend.selectorLabels" . | nindent 6 }}
  template:
    metadata:
      labels:
        {{- include "backend.selectorLabels" . | nindent 8 }}
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.backend.image.repository }}:{{ .Values.backend.image.tag }}"
          imagePullPolicy: {{ .Values.global.imagePullPolicy }}
          ports:
            - containerPort: 8000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: todo-app-secrets
                  key: DATABASE_URL
            - name: BETTER_AUTH_SECRET
              valueFrom:
                secretKeyRef:
                  name: todo-app-secrets
                  key: BETTER_AUTH_SECRET
            - name: COHERE_API_KEY
              valueFrom:
                secretKeyRef:
                  name: todo-app-secrets
                  key: COHERE_API_KEY
            - name: BACKEND_URL
              value: "http://{{ include "backend.fullname" . }}-service:{{ .Values.backend.service.port }}"
          resources:
            {{- toYaml .Values.backend.resources | nindent 12 }}
---
apiVersion: v1
kind: Service
metadata:
  name: {{ include "backend.fullname" . }}-service
  labels:
    {{- include "backend.labels" . | nindent 4 }}
spec:
  type: {{ .Values.backend.service.type }}
  ports:
    - port: {{ .Values.backend.service.port }}
      targetPort: 8000
      protocol: TCP
      name: http
  selector:
    {{- include "backend.selectorLabels" . | nindent 4 }}
EOF

cat << 'EOF' > todo-helm/backend/templates/_helpers.tpl
{{/*
Expand the name of the chart.
*/}}
{{- define "backend.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Create a default fully qualified app name.
*/}}
{{- define "backend.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Common labels
*/}}
{{- define "backend.labels" -}}
helm.sh/chart: {{ include "backend.chart" . }}
{{ include "backend.selectorLabels" . }}
{{- if .Chart.AppVersion }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/*
Selector labels
*/}}
{{- define "backend.selectorLabels" -}}
app.kubernetes.io/name: {{ include "backend.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
Chart label
*/}}
{{- define "backend.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}
EOF

# Create main templates
cat << 'EOF' > todo-helm/templates/NOTES.txt
Todo Application deployed successfully!

Frontend is available at: http://{{ .Release.Name }}-frontend-service:{{ .Values.frontend.service.port }}
Backend is available at: http://{{ .Release.Name }}-backend-service:{{ .Values.backend.service.port }}

To access the services externally, use:
minikube service {{ .Release.Name }}-frontend-service --url
minikube service {{ .Release.Name }}-backend-service --url
EOF

# Step 5: Install Helm Charts
echo "Step 5: Installing Helm Charts..."
helm install todo-app todo-helm/

# Step 6: Set up networking and expose services
echo "Step 6: Setting up networking..."
kubectl patch svc todo-app-frontend-service -p '{"spec":{"type":"NodePort"}}'
kubectl patch svc todo-app-backend-service -p '{"spec":{"type":"NodePort"}}'

# Show service URLs
echo "Step 7: Accessing the application..."
echo "Frontend URL:"
minikube service todo-app-frontend-service --url
echo "Backend URL:"
minikube service todo-app-backend-service --url

echo "Deployment completed successfully!"
echo "Access the Todo application through the frontend URL above."