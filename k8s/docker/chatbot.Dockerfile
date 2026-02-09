# Use the official Python runtime as a parent image
FROM python:3.11-slim

# Set the working directory inside the container
WORKDIR /app

# Copy the requirements file into the container
COPY backend/chatbot_requirements.txt .

# Install any dependencies listed in requirements.txt
RUN pip install --no-cache-dir -r chatbot_requirements.txt

# Copy the chatbot application code into the container
COPY backend/chatbot/ .

# Make port 8002 available to the world outside this container
EXPOSE 8002

# Run the chatbot when the container launches
CMD ["uvicorn", "chatbot_main:app", "--host", "0.0.0.0", "--port", "8002"]