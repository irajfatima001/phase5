#!/bin/bash

# Script to build and run the Python backend Docker container
# This script will build the Docker image and run a container from it

set -e  # Exit immediately if a command exits with a non-zero status

echo "Starting Docker build and run process..."

# Build the Docker image
echo "Building Docker image 'backend-image:latest'..."
docker build -t backend-image:latest .

echo "Docker image built successfully!"

# Run the container
echo "Running container from image 'backend-image:latest'..."
echo "Mapping port 8000 from container to port 8000 on host..."
docker run -d --name backend-container -p 8000:8000 backend-image:latest

echo "Container is running in detached mode."
echo "Access your application at http://localhost:8000"

# Show running containers
echo "Current running containers:"
docker ps

echo "Build and run process completed successfully!"
echo ""
echo "To view container logs: docker logs backend-container"
echo "To stop the container: docker stop backend-container"
echo "To remove the container: docker rm backend-container"