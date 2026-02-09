#!/bin/bash
# Startup script for the AI Todo Chatbot Backend

# Exit on any error
set -e

echo "Starting AI Todo Chatbot Backend..."

# Install dependencies
pip install -r requirements.txt

# Run database migrations (if any)
# python -m alembic upgrade head

# Check if we're in development or production
if [ "$ENVIRONMENT" = "development" ]; then
    echo "Running in development mode with reload enabled"
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
else
    echo "Running in production mode"
    uvicorn main:app --host 0.0.0.0 --port 8000
fi