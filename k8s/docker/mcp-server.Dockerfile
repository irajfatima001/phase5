# Use the official Python runtime as a parent image
FROM python:3.11-slim

# Set the working directory inside the container
WORKDIR /app

# Copy the requirements file into the container
COPY backend/mcp_server_requirements.txt .

# Install any dependencies listed in requirements.txt
RUN pip install --no-cache-dir -r mcp_server_requirements.txt

# Copy the MCP server application code into the container
COPY backend/mcp_server/ .

# Make port 8001 available to the world outside this container
EXPOSE 8001

# Run the MCP server when the container launches
CMD ["uvicorn", "mcp_main:app", "--host", "0.0.0.0", "--port", "8001"]