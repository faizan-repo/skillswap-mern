FROM node:20-alpine

WORKDIR /app

# Install production dependencies first to leverage Docker layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# Copy backend source code
COPY . .

EXPOSE 5000

CMD ["npm", "start"]
