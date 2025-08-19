const { PrismaClient } = require('@prisma/client');

// Create a single Prisma instance for the entire application
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
  errorFormat: 'pretty',
});

// Handle connection events (beforeExit hook removed for Prisma 5.0.0+)

prisma.$on('query', (e) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`🔍 Query: ${e.query}`);
    console.log(`⏱️  Duration: ${e.duration}ms`);
  }
});

// Test database connection
async function testConnection() {
  try {
    await prisma.$connect();
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

// Graceful shutdown
async function disconnect() {
  try {
    await prisma.$disconnect();
    console.log('✅ Database connection closed');
  } catch (error) {
    console.error('❌ Error closing database connection:', error);
  }
}

module.exports = {
  prisma,
  testConnection,
  disconnect
};

