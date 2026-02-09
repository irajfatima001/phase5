#!/bin/bash

# Script to clean up the Todo application deployment from Minikube

set -e  # Exit immediately if a command exits with a non-zero status

echo "Starting cleanup of Todo application from Minikube..."

# Uninstall the Helm release
echo "Uninstalling Helm release..."
helm uninstall todo-app --namespace todo-app || echo "Helm release may not exist, continuing..."

# Delete the namespace
echo "Deleting namespace..."
kubectl delete namespace todo-app --ignore-not-found=true

# Delete the secrets if they still exist
echo "Cleaning up secrets..."
kubectl delete secret better-auth-secret --namespace todo-app --ignore-not-found=true
kubectl delete secret cohere-api-key --namespace todo-app --ignore-not-found=true
kubectl delete secret neon-db-url --namespace todo-app --ignore-not-found=true

# Optionally stop Minikube
read -p "Do you want to stop Minikube? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Stopping Minikube..."
    minikube stop
fi

echo "Cleanup completed!"