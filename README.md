# Expense Tracker Webapp

A modern, full-stack expense tracking application built with React frontend and Node.js backend, featuring secure authentication, real-time data management, and responsive design.

## 🚀 Features

- **User Authentication**: Secure JWT-based login and registration
- **Expense Management**: Full CRUD operations for expense entries
- **Categorization**: Organize expenses with custom categories and tags
- **Data Visualization**: Interactive charts and reports for spending insights
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Real-time Updates**: Live data synchronization across the application
- **Secure API**: Protected endpoints with proper validation and error handling

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Chart.js** - Data visualization library
- **React Router** - Client-side routing
- **React Query** - Server state management

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Prisma** - Modern database ORM
- **PostgreSQL** - Relational database
- **JWT** - JSON Web Token authentication
- **bcryptjs** - Password hashing

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- npm 8.0.0 or higher
- PostgreSQL 12.0 or higher
- Docker (optional, for database)

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd expense-tracker-webapp
```

### 2. Install dependencies
```bash
npm run install:all
```

### 3. Set up environment variables
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your configuration
DATABASE_URL="postgresql://username:password@localhost:5432/expense_tracker"
JWT_SECRET="your-super-secret-jwt-key"
NODE_ENV="development"
PORT=5000
CORS_ORIGIN="http://localhost:3000"
```

### 4. Set up the database
```bash
# Start PostgreSQL (if using Docker)
docker-compose up -d

# Generate Prisma client and run migrations
cd server
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 5. Start development servers
```bash
# Start both frontend and backend
npm run dev

# Or start them separately
npm run dev:server  # Backend on port 5000
npm run dev:client  # Frontend on port 3000
```

## 📁 Project Structure

```
expense-tracker-webapp/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context providers
│   │   ├── hooks/         # Custom React hooks
│   │   ├── services/      # API service functions
│   │   └── utils/         # Utility functions
│   ├── public/            # Static assets
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/        # API route definitions
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Express middleware
│   │   ├── config/        # Configuration files
│   │   └── utils/         # Utility functions
│   ├── prisma/            # Database schema and migrations
│   └── package.json
├── package.json            # Root package.json (workspace)
├── docker-compose.yml      # Database setup
└── README.md
```

## 🔧 Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both frontend and backend for production
- `npm run install:all` - Install dependencies for all packages
- `npm run test` - Run tests for both frontend and backend
- `npm run lint` - Run linting for both frontend and backend

### Server
- `npm run dev` - Start server with nodemon
- `npm run start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with sample data

### Client
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🗄️ Database Schema

The application uses the following main entities:

- **Users**: User accounts with authentication
- **Expenses**: Individual expense records
- **Categories**: Expense categorization
- **Tags**: Flexible expense tagging system

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication:

1. User registers/logs in
2. Server validates credentials and returns JWT
3. Client stores JWT in secure storage
4. JWT is included in subsequent API requests
5. Server validates JWT for protected routes

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run server tests only
npm run test:server

# Run client tests only
npm run test:client
```

## 📦 Deployment

### Backend Deployment
1. Set production environment variables
2. Run `npm run build`
3. Deploy to your preferred hosting service (Heroku, AWS, etc.)

### Frontend Deployment
1. Run `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables for production API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-username/expense-tracker-webapp/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🔄 Changelog

### Version 1.0.0
- Initial release with core expense tracking functionality
- User authentication system
- Basic expense CRUD operations
- Category management
- Responsive design implementation

