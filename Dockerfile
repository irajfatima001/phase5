# Use Python 3.12 slim as the base image for smaller size
FROM python:3.12-slim

# Set the working directory inside the container
WORKDIR /app

# Copy requirements.txt first to leverage Docker layer caching
COPY requirements.txt .

# Install dependencies in a single RUN command to minimize layers
# Also clean up cache to reduce image size
RUN pip install --no-cache-dir -r requirements.txt && \
    rm -rf /root/.cache

# Copy only the necessary source code
COPY main.py .

# Expose the port that the application runs on
EXPOSE 8000

# Run the application using uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]