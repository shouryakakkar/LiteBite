# LiteBite Backend API

This is the backend API for LiteBite - an AI-powered platform for healthy, low-oil living.

## Tech Stack

- **FastAPI**: Modern, fast (high-performance) web framework for building APIs with Python 3.7+ based on standard Python type hints.
- **MongoDB Atlas**: Cloud database service for storing user data, oil entries, and health insights.
- **Python**: Programming language

## Project Structure

```
backend/
├── main.py              # Main application file
├── requirements.txt      # Python dependencies
├── .env                 # Environment variables
├── test_api.py          # API testing script
├── setup_mongodb.py     # MongoDB setup script
└── README.md            # This file
```

## Setup Instructions

1. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Environment Configuration**:
   - Copy `.env.example` to `.env` (if it exists)
   - Update the MongoDB Atlas credentials in `.env`

3. **Set up MongoDB collections**:
   ```bash
   python setup_mongodb.py
   ```

4. **Run the application**:
   ```bash
   python main.py
   ```

   The API will be available at `http://localhost:8000`

## API Endpoints

- `GET /` - Health check endpoint
- `POST /users/` - Create a new user
- `POST /login/` - User authentication
- `POST /oil-entries/` - Create oil consumption entry
- `GET /oil-entries/{user_id}` - Get oil entries for a user
- `GET /health-insights/{user_id}` - Get health insights for a user

## Development

### MongoDB Atlas Setup

1. Create a MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Create a database user with read/write permissions
4. Whitelist your IP address (or 0.0.0.0/0 for development)
5. Get your connection string from the "Connect" button
6. Update the `.env` file with your connection string

### Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
MONGODB_URI=your_mongodb_atlas_connection_string_here
MONGODB_DATABASE=LiteBite
```

### Collections

The following collections will be automatically created:

1. **users**
   - _id (ObjectId)
   - email (string, unique)
   - full_name (string)
   - password_hash (string)
   - created_at (date)

2. **oil_entries**
   - _id (ObjectId)
   - user_id (string)
   - date (string)
   - oil_type (string)
   - amount_ml (number)
   - meal_type (string)
   - notes (string, optional)
   - created_at (date)

3. **health_insights**
   - _id (ObjectId)
   - user_id (string)
   - title (string)
   - content (string)
   - created_at (date)

## Testing

A test script is provided to verify the API functionality:

```bash
python test_api.py
```

## Deployment

To deploy the backend, you can use platforms like:
- Vercel (with Serverless Functions)
- Render
- Heroku
- Any cloud provider that supports Python applications
- MongoDB Atlas (for database)