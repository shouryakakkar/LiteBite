# LiteBite - AI-Powered Platform for Healthy, Low-Oil Living

LiteBite is an innovative platform designed to promote healthy, low-oil living through AI-powered insights, personalized diet plans, and community engagement. The platform helps users track their oil consumption, provides healthy recipe alternatives, and offers educational resources for making informed dietary choices.

## Tech Stack

### Frontend
- **React** - JavaScript library for building user interfaces
- **TypeScript** - Typed superset of JavaScript for enhanced development experience
- **Vite** - Fast build tool and development server
- **ShadCN UI** - Reusable component library built with Radix UI and Tailwind CSS
- **Tailwind CSS** - Utility-first CSS framework for styling
- **Recharts** - Declarative charting library built on D3.js
- **Lucide React** - Beautiful & consistent icon toolkit

### Backend
- **FastAPI** - Modern, fast (high-performance) web framework for building APIs with Python
- **Python** - High-level programming language
- **MongoDB** - NoSQL database for flexible data storage
- **PyMongo** - Python driver for MongoDB
- **JWT** - JSON Web Tokens for authentication
- **BCrypt** - Password hashing library
- **Google Generative AI (Gemini)** - AI model for smart recipe suggestions

### Database
- **MongoDB Atlas** - Cloud-hosted MongoDB service

### Authentication
- **JWT (JSON Web Tokens)** - Secure token-based authentication
- **BCrypt** - Password hashing for secure storage

### Deployment
- **Uvicorn** - ASGI server implementation for Python
- **Render** (planned) - Cloud platform for deployment

## Project Structure

```
LiteBite/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service functions
│   │   ├── contexts/        # React contexts
│   │   └── App.tsx          # Main application component
│   ├── public/              # Static assets
│   ├── index.html           # HTML entry point
│   └── vite.config.ts       # Vite configuration
└── README.md                # This file
```

## Features

### User Dashboard
- Oil consumption tracking
- Personalized diet plans
- Healthy recipe suggestions
- Progress visualization with charts
- Smart swap suggestions using AI
- Rewards and achievements system

### Policymaker Dashboard
- Regional consumption data visualization
- Policy impact analysis
- Campaign effectiveness tracking

### Educational Resources
- School curriculum integration
- Household meal planning guides
- Institutional kitchen best practices
- Interactive learning modules

### Business Partner Portal
- Partnership management
- Product certification tracking
- Sustainability ratings

## Flow Chart

```mermaid
graph TD
    A[User Registration/Login] --> B{Authentication}
    B -->|Valid| C[Dashboard]
    B -->|Invalid| D[Login Page]
    
    C --> E[Oil Consumption Tracking]
    C --> F[Diet Plans]
    C --> G[Recipes]
    C --> H[Education Modules]
    C --> I[Rewards]
    
    E --> J[Add Oil Entry]
    E --> K[View Consumption Charts]
    
    F --> L[View Diet Plans]
    F --> M[Start Diet Plan]
    F --> N[Log Meals]
    
    G --> O[Browse Recipes]
    G --> P[Smart Swap Suggestions]
    
    H --> Q[School Programs]
    H --> R[Household Guides]
    H --> S[Institutional Kitchens]
    
    I --> T[View Achievements]
    I --> U[Earn Rewards]
    
    V[Policymaker Login] --> W{Authentication}
    W -->|Valid| X[Policymaker Dashboard]
    W -->|Invalid| D
    
    X --> Y[Regional Data]
    X --> Z[Policy Impact Analysis]
    
    AA[Business Partner Login] --> AB{Authentication}
    AB -->|Valid| AC[Partner Portal]
    AB -->|Invalid| D
    
    AC --> AD[Manage Partnerships]
    AC --> AE[View Certifications]
```

## API Endpoints

### User Management
- `POST /users/` - Create a new user
- `POST /login/` - Authenticate user

### Oil Consumption Tracking
- `POST /oil-entries/` - Create a new oil entry
- `GET /oil-entries/{user_id}` - Get all oil entries for a user

### Diet Plans
- `GET /diet-plans/{user_id}` - Get all diet plans for a user
- `POST /diet-plans/` - Create a new diet plan
- `PUT /diet-plans/{diet_plan_id}` - Update a diet plan

### Meal Logging
- `POST /meal-logs/` - Log a meal
- `GET /meal-logs/{user_id}/{diet_plan_id}` - Get all meal logs for a user's diet plan

### Health Insights
- `GET /health-insights/{user_id}` - Get health insights for a user

### Recipes
- `GET /recipes/` - Get all recipes (mock data)

### Smart Swap
- `POST /smart-swap/` - Get AI-powered low-oil alternatives

### Policy Data
- `GET /policy-data/` - Get all policy data
- `POST /policy-data/` - Create new policy data

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB Atlas account
- Google Generative AI API key (for smart swap feature)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file with the following variables:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   MONGODB_DATABASE=your_database_name
   GEMINI_API_KEY=your_google_gemini_api_key
   ```

5. Run the backend server:
   ```bash
   python main.py
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with the API base URL:
   ```env
   VITE_API_BASE_URL=http://localhost:8001
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

## References

1. **FastAPI Documentation** - https://fastapi.tiangolo.com/
2. **React Documentation** - https://react.dev/
3. **MongoDB Documentation** - https://www.mongodb.com/docs/
4. **Tailwind CSS Documentation** - https://tailwindcss.com/
5. **ShadCN UI** - https://ui.shadcn.com/
6. **Google Generative AI** - https://ai.google.dev/
7. **Recharts** - https://recharts.org/
8. **PyMongo** - https://pymongo.readthedocs.io/
9. **JWT.io** - https://jwt.io/
10. **BCrypt** - https://github.com/pyca/bcrypt/

## Contributing

1. Fork the repository
2. Create a new branch for your feature
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For any questions or feedback, please reach out to the development team.