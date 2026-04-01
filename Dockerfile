# Use Node.js 18 Lightweight Alpine image
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install dependencies (only for production)
COPY package*.json ./
RUN npm install --omit=dev

# Copy app source
COPY . .

# Set Environment Variables
ENV NODE_ENV=production
ENV PORT=8000

# Expose the application port
EXPOSE 8000

# Start the application
CMD [ "npm", "start" ]
