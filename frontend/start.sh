#!/bin/bash
# Startup script for the AI Todo Chatbot Frontend

# Exit on any error
set -e

echo "Starting AI Todo Chatbot Frontend..."

# Install dependencies
npm install

# Check if we're in development or production
if [ "$ENVIRONMENT" = "development" ]; then
    echo "Running in development mode"
    npm run dev
else
    echo "Running in production mode"
    npm run build
    npm start
fi