# Secure Authentication Backend for MongoDB Atlas

This is a secure authentication backend built with Flask and MongoDB Atlas. It provides user registration, login, and profile management with JWT-based authentication.

## Features

- User registration with email verification
- Secure login with JWT tokens
- Password hashing with bcrypt
- Token-based authentication for protected routes
- MongoDB Atlas integration with connection validation
- Comprehensive error handling and logging
- CORS support for cross-origin requests
- Secure cookie management
- Database connectivity checks
- Account existence validation (can only sign in after signing up)
- Timezone-aware datetime handling
- Detailed error responses for better user experience

## Prerequisites

- Python 3.8 or higher
- MongoDB Atlas account
- pip (Python package manager)

## Installation

1. Clone the repository or navigate to the project directory:

```bash
cd flaskcode
```

2. Install the required packages:

```bash
pip install -r requirements.txt
```

3. Set up environment variables:

Create a `.env` file in the project root with the following variables:

```
# MongoDB Connection
MONGO_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=your-database-name

# Security
SECRET_KEY=your-super-secret-key-change-this-in-production
JWT_EXPIRATION_DELTA=86400

# Server
PORT=5001
DEBUG=False
```

Replace the placeholder values with your actual MongoDB Atlas connection string and other settings.

## Running the Application

Start the authentication server:

```bash
python auth_app.py
```

The server will start on port 5001 by default (or the port specified in your .env file).

## API Endpoints

### Authentication

#### Register a new user
```
POST /api/register
```

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john.doe@example.com",
  "password": "StrongP@ssw0rd"
}
```

#### Login
```
POST /api/login
```

**Request Body:**
```json
{
  "username": "johndoe",  // Can be username or email
  "password": "StrongP@ssw0rd"
}
```

#### Logout
```
POST /api/logout
```

#### Get User Profile
```
GET /api/user
```

**Headers:**
```
Authorization: Bearer your-jwt-token
```

### Test Endpoints

#### Public Test
```
GET /api/test
```

#### Protected Test
```
GET /api/protected
```

**Headers:**
```
Authorization: Bearer your-jwt-token
```

## Security Considerations

1. **Environment Variables**: Never commit your `.env` file to version control. Add it to your `.gitignore` file.

2. **Secret Key**: Use a strong, random secret key for JWT token generation.

3. **Password Storage**: Passwords are hashed using bcrypt before storage.

4. **HTTPS**: In production, always use HTTPS to protect data in transit.

5. **JWT Tokens**: Tokens are set with secure, httpOnly cookies to prevent XSS attacks.

6. **Input Validation**: All user inputs are validated before processing.

7. **Error Handling**: Detailed errors are logged but not exposed to users.

8. **Rate Limiting**: Consider adding rate limiting for production use.

## Integration with Frontend

See the `api_integration.md` file for detailed instructions on integrating this backend with your React Native frontend.

## Deployment

For production deployment:

1. Set `DEBUG=False` in your `.env` file
2. Use a production WSGI server like Gunicorn:

```bash
gunicorn -w 4 -b 0.0.0.0:5001 auth_app:app
```

3. Consider using a reverse proxy like Nginx for additional security

## Troubleshooting

### Common Issues

1. **Connection to MongoDB fails**: Verify your MongoDB Atlas connection string and network access settings.

2. **JWT token validation fails**: Check that your SECRET_KEY is consistent and not changing between restarts.

3. **CORS errors**: Ensure your frontend origin is properly configured in the CORS settings.

### Logs

Check the logs in the `logs` directory for detailed error information.

## License

This project is licensed under the MIT License - see the LICENSE file for details.
