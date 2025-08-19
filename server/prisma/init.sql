-- Initialize the expense_tracker database
-- This file is automatically executed when the PostgreSQL container starts

-- Create the database if it doesn't exist
-- Note: The database is already created by the POSTGRES_DB environment variable
-- This file is mainly for any additional initialization logic

-- Set timezone
SET timezone = 'UTC';

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE expense_tracker TO expense_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO expense_user;

-- Set search path
SET search_path TO public;

-- Log successful initialization
DO $$
BEGIN
    RAISE NOTICE 'Database initialization completed successfully';
    RAISE NOTICE 'Database: expense_tracker';
    RAISE NOTICE 'User: expense_user';
    RAISE NOTICE 'Timezone: UTC';
END $$;

