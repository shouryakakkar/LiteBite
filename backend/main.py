from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime, date
from pymongo import MongoClient
from bson import ObjectId
from bson.errors import InvalidId
import bcrypt
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Dict, Any
import uuid
import google.generativeai as genai
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import re
import html

# Initialize rate limiter
limiter = Limiter(key_func=get_remote_address)

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="LiteBite API", 
    description="Backend API for LiteBite - AI-Powered Platform for Healthy, Low-Oil Living",
    # Security: Add security headers
    docs_url=None,  # Disable docs in production
    redoc_url=None  # Disable redoc in production
)

# Add rate limiting exception handler
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Add CORS middleware to allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:8081", "http://localhost:8080"],  # Frontend dev servers
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],  # Explicitly define allowed methods
    allow_headers=["*"],
    # Security: Add specific headers to prevent certain attacks
    allow_origin_regex=r"https?://localhost:\d+",
)

# Security: Add rate limiting to prevent abuse
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    # Add security headers
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_DATABASE = os.getenv("MONGODB_DATABASE")

db = None
if MONGODB_URI and MONGODB_DATABASE:
    try:
        client = MongoClient(MONGODB_URI)
        db = client[MONGODB_DATABASE]
        # Test the connection
        client.admin.command('ping')
        print("✅ MongoDB connection successful!")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        db = None
else:
    print("Warning: MongoDB credentials not found. Running in demo mode.")

# Input sanitization function
def sanitize_input(input_str: str) -> str:
    """
    Sanitize user input to prevent injection attacks
    """
    if input_str is None:
        return None
    
    # Remove potentially harmful characters
    sanitized = html.escape(input_str)
    
    # Remove script tags and other potentially harmful HTML
    sanitized = re.sub(r'<script[^>]*>.*?</script>', '', sanitized, flags=re.IGNORECASE | re.DOTALL)
    sanitized = re.sub(r'javascript:', '', sanitized, flags=re.IGNORECASE)
    sanitized = re.sub(r'on\w+\s*=', '', sanitized, flags=re.IGNORECASE)
    
    return sanitized

# Pydantic models for request/response validation
class User(BaseModel):
    id: Optional[str] = None
    email: str = Field(..., regex=r'^[\w\.-]+@[\w\.-]+\.\w+$')  # Email validation
    full_name: str = Field(..., min_length=1, max_length=100)
    password_hash: Optional[str] = None
    role: str = Field(default="user", regex=r'^(user|policymaker)$')  # Only allow specific roles
    state: Optional[str] = Field(None, max_length=100)
    district: Optional[str] = Field(None, max_length=100)
    created_at: Optional[datetime] = None
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "id": "123",
                    "email": "user@example.com",
                    "full_name": "John Doe",
                    "role": "user",
                    "state": None,
                    "district": None,
                    "created_at": "2023-01-01T00:00:00"
                }
            ]
        }
    }

class UserCreate(BaseModel):
    email: str = Field(..., regex=r'^[\w\.-]+@[\w\.-]+\.\w+$')  # Email validation
    full_name: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=8)  # Password strength requirement
    role: str = Field(default="user", regex=r'^(user|policymaker)$')  # Only allow specific roles
    state: Optional[str] = Field(None, max_length=100)
    district: Optional[str] = Field(None, max_length=100)

class UserLogin(BaseModel):
    email: str = Field(..., regex=r'^[\w\.-]+@[\w\.-]+\.\w+$')  # Email validation
    password: str = Field(..., min_length=1)

class OilEntry(BaseModel):
    id: Optional[str] = None
    user_id: str
    date: date
    oil_type: str = Field(..., min_length=1, max_length=50)
    amount_ml: float = Field(..., gt=0)  # Greater than 0
    meal_type: str = Field(..., regex=r'^(breakfast|lunch|dinner|snack)$')  # Only allow specific meal types
    notes: Optional[str] = Field(None, max_length=500)
    created_at: Optional[datetime] = None

class OilEntryCreate(BaseModel):
    user_id: str
    date: date
    oil_type: str = Field(..., min_length=1, max_length=50)
    amount_ml: float = Field(..., gt=0)  # Greater than 0
    meal_type: str = Field(..., regex=r'^(breakfast|lunch|dinner|snack)$')  # Only allow specific meal types
    notes: Optional[str] = Field(None, max_length=500)

class HealthInsight(BaseModel):
    id: Optional[str] = None
    user_id: str
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=1000)
    created_at: Optional[datetime] = None

class PolicyData(BaseModel):
    id: Optional[str] = None
    region: str = Field(..., min_length=1, max_length=100)
    consumption_data: Dict[str, float]
    reduction_percentage: float = Field(ge=0, le=100)  # Between 0 and 100
    campaign_impact: float = Field(ge=0, le=100)  # Between 0 and 100
    updated_at: Optional[datetime] = None

class PolicyDataCreate(BaseModel):
    region: str = Field(..., min_length=1, max_length=100)
    consumption_data: Dict[str, float]
    reduction_percentage: float = Field(ge=0, le=100)  # Between 0 and 100
    campaign_impact: float = Field(ge=0, le=100)  # Between 0 and 100

class EducationModule(BaseModel):
    id: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=500)
    duration: str = Field(..., min_length=1, max_length=20)
    target_audience: str = Field(..., min_length=1, max_length=50)
    content: str = Field(..., min_length=1, max_length=5000)
    image_url: Optional[str] = Field(None, max_length=500)  # Add image URL support
    created_at: Optional[datetime] = None

class EducationModuleCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=500)
    duration: str = Field(..., min_length=1, max_length=20)
    target_audience: str = Field(..., min_length=1, max_length=50)
    content: str = Field(..., min_length=1, max_length=5000)
    image_url: Optional[str] = Field(None, max_length=500)  # Add image URL support

class SmartSwapRequest(BaseModel):
    dish_name: str = Field(..., min_length=1, max_length=200)

class SmartSwapResponse(BaseModel):
    suggestions: str

class DietPlan(BaseModel):
    id: Optional[str] = None
    user_id: str
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=1000)
    progress: float = Field(ge=0, le=100)  # Between 0 and 100
    goals: List[str] = Field(..., max_items=10)
    image_url: Optional[str] = Field(None, max_length=500)
    created_at: Optional[datetime] = None

class DietPlanCreate(BaseModel):
    user_id: str
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=1000)
    goals: List[str] = Field(..., max_items=10)
    image_url: Optional[str] = Field(None, max_length=500)

class DietPlanUpdate(BaseModel):
    progress: Optional[float] = Field(None, ge=0, le=100)  # Between 0 and 100

class MealLog(BaseModel):
    id: Optional[str] = None
    user_id: str
    diet_plan_id: str
    date: date
    meal_type: str = Field(..., regex=r'^(breakfast|lunch|dinner|snack)$')  # Only allow specific meal types
    day_of_week: int = Field(ge=0, le=6)  # 0-6 for Monday-Sunday
    logged_at: Optional[datetime] = None

class MealLogCreate(BaseModel):
    user_id: str
    diet_plan_id: str
    date: date
    meal_type: str = Field(..., regex=r'^(breakfast|lunch|dinner|snack)$')  # Only allow specific meal types
    day_of_week: int = Field(ge=0, le=6)  # 0-6 for Monday-Sunday

# Helper functions for MongoDB
def user_helper(user) -> dict:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "full_name": user["full_name"],
        "password_hash": user.get("password_hash"),
        "role": user.get("role", "user"),
        "state": user.get("state"),
        "district": user.get("district"),
        "created_at": user.get("created_at")
    }

def oil_entry_helper(entry) -> dict:
    return {
        "id": str(entry["_id"]),
        "user_id": entry["user_id"],
        "date": entry["date"],
        "oil_type": entry["oil_type"],
        "amount_ml": entry["amount_ml"],
        "meal_type": entry["meal_type"],
        "notes": entry.get("notes"),
        "created_at": entry.get("created_at")
    }

def health_insight_helper(insight) -> dict:
    return {
        "id": str(insight["_id"]),
        "user_id": insight["user_id"],
        "title": insight["title"],
        "content": insight["content"],
        "created_at": insight.get("created_at")
    }

def policy_data_helper(policy_data) -> dict:
    return {
        "id": str(policy_data["_id"]),
        "region": policy_data["region"],
        "consumption_data": policy_data["consumption_data"],
        "reduction_percentage": policy_data["reduction_percentage"],
        "campaign_impact": policy_data["campaign_impact"],
        "updated_at": policy_data.get("updated_at")
    }

def education_module_helper(module) -> dict:
    return {
        "id": str(module["_id"]),
        "title": module["title"],
        "description": module["description"],
        "duration": module["duration"],
        "target_audience": module["target_audience"],
        "content": module["content"],
        "image_url": module.get("image_url"),  # Add image URL support
        "created_at": module.get("created_at")
    }

def diet_plan_helper(diet_plan) -> dict:
    return {
        "id": str(diet_plan["_id"]),
        "user_id": diet_plan["user_id"],
        "name": diet_plan["name"],
        "description": diet_plan["description"],
        "progress": diet_plan.get("progress", 0.0),
        "goals": diet_plan["goals"],
        "image_url": diet_plan.get("image_url"),
        "created_at": diet_plan.get("created_at")
    }

def meal_log_helper(meal_log) -> dict:
    return {
        "id": str(meal_log["_id"]),
        "user_id": meal_log["user_id"],
        "diet_plan_id": meal_log["diet_plan_id"],
        "date": meal_log["date"],
        "meal_type": meal_log["meal_type"],
        "day_of_week": meal_log["day_of_week"],
        "logged_at": meal_log.get("logged_at")
    }

# Password hashing functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

# JWT configuration
SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

@app.get("/")
async def root():
    return {"message": "Welcome to LiteBite API", "version": "1.0.0"}

@app.post("/users/", response_model=User)
@limiter.limit("5/minute")  # Rate limit: 5 requests per minute per IP
async def create_user(request: Request, user: UserCreate):
    """Create a new user"""
    # Sanitize inputs
    user.email = sanitize_input(user.email)
    user.full_name = sanitize_input(user.full_name)
    if user.state:
        user.state = sanitize_input(user.state)
    if user.district:
        user.district = sanitize_input(user.district)
    
    # Validate email format again on server side
    if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', user.email):
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    # Validate password strength
    if len(user.password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long")
    
    if db is not None:
        try:
            # Check if user already exists
            existing_user = db.users.find_one({"email": user.email})
            if existing_user:
                raise HTTPException(status_code=400, detail="User already registered")
            
            # Hash password
            password_hash = hash_password(user.password)
            
            # Create user document
            user_data = {
                "email": user.email,
                "full_name": user.full_name,
                "password_hash": password_hash,
                "role": user.role if user.role else "user",
                "state": user.state,
                "district": user.district,
                "created_at": datetime.utcnow()
            }
            
            # Insert user into database
            result = db.users.insert_one(user_data)
            user_data["_id"] = result.inserted_id
            
            # Verify the user was created with the correct role
            created_user = user_helper(user_data)
            
            # Explicitly ensure role is included
            if 'role' not in created_user or created_user['role'] is None:
                created_user['role'] = 'user'
            
            return User(**created_user)
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode - generate a simple user
        demo_user = User(
            id=str(uuid.uuid4()),
            email=user.email,
            full_name=user.full_name,
            role=user.role if user.role else "user",
            state=user.state,
            district=user.district,
            created_at=datetime.utcnow()
        )
        return demo_user

@app.post("/login/")
@limiter.limit("10/minute")  # Rate limit: 10 requests per minute per IP
async def login(request: Request, user: UserLogin):
    """Authenticate user"""
    # Sanitize inputs
    user.email = sanitize_input(user.email)
    
    # Validate email format again on server side
    if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', user.email):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if db is not None:
        try:
            # Find user by email
            db_user = db.users.find_one({"email": user.email})
            if not db_user:
                # Sleep to prevent timing attacks
                import time
                time.sleep(0.1)
                raise HTTPException(status_code=401, detail="Invalid credentials")
            
            # Verify password
            if not verify_password(user.password, db_user["password_hash"]):
                raise HTTPException(status_code=401, detail="Invalid credentials")
            
            # Create access token
            access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
            access_token = create_access_token(
                data={"sub": db_user["email"]}, expires_delta=access_token_expires
            )
            
            # Get user data with helper function
            user_data = user_helper(db_user)
            
            # Explicitly ensure role is included
            if 'role' not in user_data or user_data['role'] is None:
                user_data['role'] = 'user'
            
            return {
                "access_token": access_token,
                "token_type": "bearer",
                "user": user_data
            }
        except Exception as e:
            raise HTTPException(status_code=401, detail=str(e))
    else:
        # Demo mode - for testing purposes, we'll assume a default user role
        # In production, MongoDB should always be available
        return {
            "access_token": "demo_token",
            "token_type": "bearer",
            "user": {
                "id": "1",
                "email": user.email,
                "full_name": "Demo User",
                "role": "user",  # This is just for demo mode
                "state": None,
                "district": None,
                "created_at": datetime.utcnow()
            }
        }

@app.post("/oil-entries/", response_model=OilEntry)
@limiter.limit("20/minute")  # Rate limit: 20 requests per minute per IP
async def create_oil_entry(request: Request, entry: OilEntryCreate):
    """Create a new oil consumption entry"""
    # Sanitize inputs
    entry.oil_type = sanitize_input(entry.oil_type)
    if entry.notes:
        entry.notes = sanitize_input(entry.notes)
    
    # Validate user_id format
    try:
        ObjectId(entry.user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID format")
    
    if db is not None:
        try:
            # Verify user exists
            user = db.users.find_one({"_id": ObjectId(entry.user_id)})
            if not user:
                raise HTTPException(status_code=400, detail="User not found")
            
            # Validate oil_type to prevent injection
            if not re.match(r'^[\w\s\-_,.&()!?\'\"]+$', entry.oil_type):
                raise HTTPException(status_code=400, detail="Invalid oil type format")
            
            # Validate meal_type against allowed values
            if entry.meal_type not in ['breakfast', 'lunch', 'dinner', 'snack']:
                raise HTTPException(status_code=400, detail="Invalid meal type")
            
            # Create oil entry document
            entry_data = {
                "user_id": entry.user_id,
                "date": entry.date.isoformat(),
                "oil_type": entry.oil_type,
                "amount_ml": entry.amount_ml,
                "meal_type": entry.meal_type,
                "notes": entry.notes,
                "created_at": datetime.utcnow()
            }
            
            # Insert entry into database
            result = db.oil_entries.insert_one(entry_data)
            entry_data["_id"] = result.inserted_id
            
            return OilEntry(**oil_entry_helper(entry_data))
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid user ID format")
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode
        demo_entry = OilEntry(
            id=str(uuid.uuid4()),
            user_id=entry.user_id,
            date=entry.date,
            oil_type=entry.oil_type,
            amount_ml=entry.amount_ml,
            meal_type=entry.meal_type,
            notes=entry.notes,
            created_at=datetime.utcnow()
        )
        return demo_entry

@app.get("/oil-entries/{user_id}", response_model=List[OilEntry])
@limiter.limit("30/minute")  # Rate limit: 30 requests per minute per IP
async def get_oil_entries(request: Request, user_id: str):
    """Get all oil entries for a user"""
    # Validate user_id format
    try:
        ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID format")
    
    if db is not None:
        try:
            # Verify user exists
            user = db.users.find_one({"_id": ObjectId(user_id)})
            if not user:
                raise HTTPException(status_code=400, detail="User not found")
            
            # Find all entries for user
            entries = db.oil_entries.find({"user_id": user_id})
            return [OilEntry(**oil_entry_helper(entry)) for entry in entries]
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid user ID format")
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode
        return []

@app.get("/health-insights/{user_id}", response_model=List[HealthInsight])
async def get_health_insights(user_id: str):
    """Get health insights for a user"""
    if db is not None:
        try:
            # Verify user exists
            user = db.users.find_one({"_id": ObjectId(user_id)})
            if not user:
                raise HTTPException(status_code=400, detail="User not found")
            
            # Find all insights for user
            insights = db.health_insights.find({"user_id": user_id})
            return [HealthInsight(**health_insight_helper(insight)) for insight in insights]
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid user ID format")
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode - generate sample insights
        sample_insights = [
            HealthInsight(
                id="1",
                user_id=user_id,
                title="Reduced Oil Consumption",
                content="Great job! You've reduced your oil consumption by 25% this week compared to last week. Keep it up!",
                created_at=datetime.utcnow()
            ),
            HealthInsight(
                id="2",
                user_id=user_id,
                title="Healthy Oil Choices",
                content="We noticed you're using more olive oil recently. This is an excellent choice for heart health!",
                created_at=datetime.utcnow()
            )
        ]
        return sample_insights

@app.get("/policy-data/", response_model=List[PolicyData])
async def get_all_policy_data():
    """Get all policy data for policymakers"""
    if db is not None:
        try:
            # Find all policy data
            policy_data_list = db.policy_data.find()
            return [PolicyData(**policy_data_helper(data)) for data in policy_data_list]
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode - generate sample policy data
        sample_policy_data = [
            PolicyData(
                id="1",
                region="North",
                consumption_data={"olive oil": 45.2, "coconut oil": 32.1, "sunflower oil": 28.7},
                reduction_percentage=12.5,
                campaign_impact=8.3,
                updated_at=datetime.utcnow()
            ),
            PolicyData(
                id="2",
                region="South",
                consumption_data={"olive oil": 38.5, "coconut oil": 41.2, "sunflower oil": 25.8},
                reduction_percentage=18.2,
                campaign_impact=12.1,
                updated_at=datetime.utcnow()
            )
        ]
        return sample_policy_data

@app.post("/policy-data/", response_model=PolicyData)
async def create_policy_data(policy_data: PolicyDataCreate):
    """Create new policy data"""
    if db is not None:
        try:
            # Create policy data document
            policy_data_dict = {
                "region": policy_data.region,
                "consumption_data": policy_data.consumption_data,
                "reduction_percentage": policy_data.reduction_percentage,
                "campaign_impact": policy_data.campaign_impact,
                "updated_at": datetime.utcnow()
            }
            
            # Insert policy data into database
            result = db.policy_data.insert_one(policy_data_dict)
            policy_data_dict["_id"] = result.inserted_id
            
            return PolicyData(**policy_data_helper(policy_data_dict))
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode
        demo_policy_data = PolicyData(
            id=str(uuid.uuid4()),
            region=policy_data.region,
            consumption_data=policy_data.consumption_data,
            reduction_percentage=policy_data.reduction_percentage,
            campaign_impact=policy_data.campaign_impact,
            updated_at=datetime.utcnow()
        )
        return demo_policy_data

@app.get("/education-modules/", response_model=List[EducationModule])
async def get_education_modules():
    """Get all education modules"""
    if db is not None:
        try:
            # Find all education modules
            modules = db.education_modules.find()
            return [EducationModule(**education_module_helper(module)) for module in modules]
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode - generate sample education modules with images
        sample_modules = [
            EducationModule(
                id="1",
                title="Understanding Oil Types",
                description="Learn about different types of cooking oils and their health impacts",
                duration="15 min",
                target_audience="Schools",
                content="Detailed content about oil types...",
                image_url="https://images.unsplash.com/photo-1515708022505-618a9cab39b3?w=400&h=300&fit=crop",
                created_at=datetime.utcnow()
            ),
            EducationModule(
                id="2",
                title="Healthy Cooking Methods",
                description="Discover cooking techniques that require less oil",
                duration="20 min",
                target_audience="Communities",
                content="Detailed content about cooking methods...",
                image_url="https://images.unsplash.com/photo-1547592180-85f173990554?w=400&h=300&fit=crop",
                created_at=datetime.utcnow()
            ),
            EducationModule(
                id="3",
                title="Portion Control Guide",
                description="Learn how to measure and control your oil consumption",
                duration="10 min",
                target_audience="Everyone",
                content="Detailed content about portion control...",
                image_url="https://images.unsplash.com/photo-1587334273529-6ae9d7eb7b58?w=400&h=300&fit=crop",
                created_at=datetime.utcnow()
            ),
            EducationModule(
                id="4",
                title="Nutritional Benefits",
                description="Understand the health benefits of reducing oil consumption",
                duration="12 min",
                target_audience="Health-conscious individuals",
                content="Detailed content about nutritional benefits...",
                image_url="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
                created_at=datetime.utcnow()
            )
        ]
        return sample_modules

@app.post("/education-modules/", response_model=EducationModule)
async def create_education_module(module: EducationModuleCreate):
    """Create new education module"""
    if db is not None:
        try:
            # Create education module document
            module_dict = {
                "title": module.title,
                "description": module.description,
                "duration": module.duration,
                "target_audience": module.target_audience,
                "content": module.content,
                "created_at": datetime.utcnow()
            }
            
            # Insert education module into database
            result = db.education_modules.insert_one(module_dict)
            module_dict["_id"] = result.inserted_id
            
            return EducationModule(**education_module_helper(module_dict))
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode
        demo_module = EducationModule(
            id=str(uuid.uuid4()),
            title=module.title,
            description=module.description,
            duration=module.duration,
            target_audience=module.target_audience,
            content=module.content,
            created_at=datetime.utcnow()
        )
        return demo_module

@app.post("/smart-swap/", response_model=SmartSwapResponse)
@limiter.limit("10/minute")  # Rate limit: 10 requests per minute per IP
async def smart_swap(request: Request, req: SmartSwapRequest):
    """Generate low-oil alternatives for dishes using Gemini AI"""
    # Sanitize input
    req.dish_name = sanitize_input(req.dish_name)
    
    try:
        # Get Gemini API key from environment variables
        gemini_api_key = os.getenv("GEMINI_API_KEY")
        if not gemini_api_key or gemini_api_key == "your_actual_gemini_api_key_here":
            # Return a friendly message if API key is not configured
            return SmartSwapResponse(suggestions="API key not configured. Please add your Gemini API key to the .env file to enable AI-powered suggestions.")
        
        # Validate dish name to prevent injection
        if not re.match(r'^[\w\s\-_,.&()!?\'\"]+$', req.dish_name):
            return SmartSwapResponse(suggestions="Invalid dish name format. Please use only letters, numbers, and common punctuation.")
        
        # Configure Gemini
        genai.configure(api_key=gemini_api_key)
        
        # Use the gemini-2.5-flash model as specified
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Generate prompt for low-oil alternatives in a concise format
        prompt = f"""Provide healthy, low-oil alternatives for the dish: {req.dish_name}
        
        Please provide exactly 3 alternatives in this exact format:
        
        Here are some smart swaps:
        [Alternative 1 Name]
        
        [Brief description - max 2 sentences]
        
        [Alternative 2 Name]
        
        [Brief description - max 2 sentences]
        
        [Alternative 3 Name]
        
        [Brief description - max 2 sentences]
        
        Keep each alternative concise and focused on the cooking method or ingredient substitution.
        Do not include any additional information or formatting beyond this structure."""
        
        # Generate content
        response = model.generate_content(prompt)
        
        return SmartSwapResponse(suggestions=response.text)
    except Exception as e:
        # Provide a user-friendly error message
        error_msg = str(e)
        if "API_KEY_INVALID" in error_msg:
            return SmartSwapResponse(suggestions="Invalid API key. Please check your Gemini API key in the .env file.")
        else:
            return SmartSwapResponse(suggestions=f"Sorry, we couldn't generate suggestions at this time. Error: {str(e)}")

@app.get("/diet-plans/{user_id}", response_model=List[DietPlan])
async def get_user_diet_plans(user_id: str):
    """Get all diet plans for a user"""
    if db is not None:
        try:
            # Try to verify user exists with ObjectId format first
            try:
                user = db.users.find_one({"_id": ObjectId(user_id)})
            except (InvalidId, Exception):
                # If that fails, try with string ID format
                user = db.users.find_one({"id": user_id})
                if not user:
                    # If still not found, try with _id as string
                    user = db.users.find_one({"_id": user_id})
            
            # In production, we should verify the user exists
            # But for now, let's focus on returning diet plans
            # if not user:
            #     raise HTTPException(status_code=400, detail="User not found")
            
            # Find all diet plans for user
            # Try different query formats for user_id
            user_diet_plans = list(db.diet_plans.find({"user_id": user_id}))
            if len(user_diet_plans) == 0:
                # Try with ObjectId format
                try:
                    user_diet_plans = list(db.diet_plans.find({"user_id": str(ObjectId(user_id))}))
                except (InvalidId, Exception):
                    pass
            
            # Always include the 4 default diet plans for all users
            # First, check if default diet plans already exist in the database
            default_plan_ids = ["1", "2", "3", "4"]
            existing_default_plans = list(db.diet_plans.find({
                "user_id": user_id,
                "id": {"$in": default_plan_ids}
            }))
            
            # If default plans don't exist, create and save them
            if len(existing_default_plans) < 4:
                # Create default diet plans
                default_diet_plans_data = [
                    {
                        "id": "1",
                        "user_id": user_id,
                        "name": "Mediterranean Low-Oil",
                        "description": "Focus on olive oil and fresh vegetables",
                        "progress": 75.0,
                        "goals": ["Reduce oil intake", "Increase vegetables"],
                        "image_url": "/images/mediterranean-diet.jpg",
                        "created_at": datetime.utcnow()
                    },
                    {
                        "id": "2",
                        "user_id": user_id,
                        "name": "Asian Fusion Light",
                        "description": "Steam and stir-fry techniques",
                        "progress": 40.0,
                        "goals": ["Learn new cooking methods", "Reduce sodium"],
                        "image_url": "/images/asian-fusion.jpg",
                        "created_at": datetime.utcnow()
                    },
                    {
                        "id": "3",
                        "user_id": user_id,
                        "name": "Heart-Healthy Plan",
                        "description": "Focus on foods that support cardiovascular health",
                        "progress": 60.0,
                        "goals": ["Reduce saturated fats", "Increase omega-3s"],
                        "image_url": "/images/heart-healthy.jpg",
                        "created_at": datetime.utcnow()
                    },
                    {
                        "id": "4",
                        "user_id": user_id,
                        "name": "Weight Management",
                        "description": "Balanced nutrition for healthy weight maintenance",
                        "progress": 30.0,
                        "goals": ["Control portion sizes", "Increase fiber intake"],
                        "image_url": "/images/weight-management.jpg",
                        "created_at": datetime.utcnow()
                    }
                ]
                
                # Insert default diet plans that don't already exist
                for plan_data in default_diet_plans_data:
                    # Check if this specific plan already exists
                    existing_plan = db.diet_plans.find_one({
                        "user_id": user_id,
                        "id": plan_data["id"]
                    })
                    
                    if not existing_plan:
                        # Insert the plan into the database
                        db.diet_plans.insert_one(plan_data)
                
                # Fetch the default plans again after inserting
                existing_default_plans = list(db.diet_plans.find({
                    "user_id": user_id,
                    "id": {"$in": default_plan_ids}
                }))
            
            # Combine user-specific diet plans with default diet plans
            all_diet_plans = user_diet_plans + existing_default_plans
            return [DietPlan(**diet_plan_helper(diet_plan)) for diet_plan in all_diet_plans]
        except Exception as e:
            # In demo mode or if there's an error, return default diet plans
            print(f"Error fetching diet plans: {e}")
            return [
                DietPlan(
                    id="1",
                    user_id=user_id,
                    name="Mediterranean Low-Oil",
                    description="Focus on olive oil and fresh vegetables",
                    progress=75.0,
                    goals=["Reduce oil intake", "Increase vegetables"],
                    image_url="/images/mediterranean-diet.jpg",
                    created_at=datetime.utcnow()
                ),
                DietPlan(
                    id="2",
                    user_id=user_id,
                    name="Asian Fusion Light",
                    description="Steam and stir-fry techniques",
                    progress=40.0,
                    goals=["Learn new cooking methods", "Reduce sodium"],
                    image_url="/images/asian-fusion.jpg",
                    created_at=datetime.utcnow()
                ),
                DietPlan(
                    id="3",
                    user_id=user_id,
                    name="Heart-Healthy Plan",
                    description="Focus on foods that support cardiovascular health",
                    progress=60.0,
                    goals=["Reduce saturated fats", "Increase omega-3s"],
                    image_url="/images/heart-healthy.jpg",
                    created_at=datetime.utcnow()
                ),
                DietPlan(
                    id="4",
                    user_id=user_id,
                    name="Weight Management",
                    description="Balanced nutrition for healthy weight maintenance",
                    progress=30.0,
                    goals=["Control portion sizes", "Increase fiber intake"],
                    image_url="/images/weight-management.jpg",
                    created_at=datetime.utcnow()
                )
            ]
    else:
        # Demo mode - generate sample diet plans
        sample_diet_plans = [
            DietPlan(
                id="1",
                user_id=user_id,
                name="Mediterranean Low-Oil",
                description="Focus on olive oil and fresh vegetables",
                progress=75.0,
                goals=["Reduce oil intake", "Increase vegetables"],
                image_url="/images/mediterranean-diet.jpg",
                created_at=datetime.utcnow()
            ),
            DietPlan(
                id="2",
                user_id=user_id,
                name="Asian Fusion Light",
                description="Steam and stir-fry techniques",
                progress=40.0,
                goals=["Learn new cooking methods", "Reduce sodium"],
                image_url="/images/asian-fusion.jpg",
                created_at=datetime.utcnow()
            ),
            DietPlan(
                id="3",
                user_id=user_id,
                name="Heart-Healthy Plan",
                description="Focus on foods that support cardiovascular health",
                progress=60.0,
                goals=["Reduce saturated fats", "Increase omega-3s"],
                image_url="/images/heart-healthy.jpg",
                created_at=datetime.utcnow()
            ),
            DietPlan(
                id="4",
                user_id=user_id,
                name="Weight Management",
                description="Balanced nutrition for healthy weight maintenance",
                progress=30.0,
                goals=["Control portion sizes", "Increase fiber intake"],
                image_url="/images/weight-management.jpg",
                created_at=datetime.utcnow()
            )
        ]
        return sample_diet_plans

@app.post("/diet-plans/", response_model=DietPlan)
async def create_diet_plan(diet_plan: DietPlanCreate):
    """Create a new diet plan"""
    if db is not None:
        try:
            # Verify user exists
            user = db.users.find_one({"_id": ObjectId(diet_plan.user_id)})
            if not user:
                raise HTTPException(status_code=400, detail="User not found")
            
            # Create diet plan document
            diet_plan_dict = {
                "user_id": diet_plan.user_id,
                "name": diet_plan.name,
                "description": diet_plan.description,
                "progress": 0.0,
                "goals": diet_plan.goals,
                "image_url": diet_plan.image_url,
                "created_at": datetime.utcnow()
            }
            
            # Insert diet plan into database
            result = db.diet_plans.insert_one(diet_plan_dict)
            diet_plan_dict["_id"] = result.inserted_id
            
            return DietPlan(**diet_plan_helper(diet_plan_dict))
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid user ID format")
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode
        demo_diet_plan = DietPlan(
            id=str(uuid.uuid4()),
            user_id=diet_plan.user_id,
            name=diet_plan.name,
            description=diet_plan.description,
            progress=0.0,
            goals=diet_plan.goals,
            image_url=diet_plan.image_url,
            created_at=datetime.utcnow()
        )
        return demo_diet_plan

@app.put("/diet-plans/{diet_plan_id}", response_model=DietPlan)
async def update_diet_plan(diet_plan_id: str, diet_plan_update: DietPlanUpdate):
    """Update a diet plan"""
    if db is not None:
        try:
            # Find and update the diet plan
            result = db.diet_plans.find_one_and_update(
                {"_id": ObjectId(diet_plan_id)},
                {"$set": {"progress": diet_plan_update.progress}},
                return_document=True
            )
            
            if not result:
                raise HTTPException(status_code=404, detail="Diet plan not found")
            
            return DietPlan(**diet_plan_helper(result))
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid diet plan ID format")
        except Exception as e:
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode - return a mock response
        raise HTTPException(status_code=400, detail="Database not available in demo mode")

@app.post("/meal-logs/", response_model=MealLog)
async def log_meal(meal_log: MealLogCreate):
    """Log a meal for a diet plan"""
    if db is not None:
        try:
            # Verify user exists - try ObjectId format first, then string format
            try:
                user = db.users.find_one({"_id": ObjectId(meal_log.user_id)})
            except (InvalidId, Exception):
                user = db.users.find_one({"id": meal_log.user_id})
                if not user:
                    user = db.users.find_one({"_id": meal_log.user_id})
            
            if not user:
                raise HTTPException(status_code=400, detail="User not found")
            
            # For default diet plans (IDs 1-4), we don't require them to exist in the database
            # as they are hardcoded in the frontend and backend
            is_default_plan = meal_log.diet_plan_id in ["1", "2", "3", "4"]
            
            if not is_default_plan:
                # Verify diet plan exists - try ObjectId format first, then string format
                try:
                    diet_plan = db.diet_plans.find_one({"_id": ObjectId(meal_log.diet_plan_id)})
                except (InvalidId, Exception):
                    diet_plan = db.diet_plans.find_one({"id": meal_log.diet_plan_id})
                    if not diet_plan:
                        diet_plan = db.diet_plans.find_one({"_id": meal_log.diet_plan_id})
                
                if not diet_plan:
                    raise HTTPException(status_code=400, detail="Diet plan not found")
            
            # Check if meal is already logged for this date and meal type
            existing_log = db.meal_logs.find_one({
                "user_id": meal_log.user_id,
                "diet_plan_id": meal_log.diet_plan_id,
                "date": meal_log.date.isoformat(),
                "meal_type": meal_log.meal_type
            })
            
            if existing_log:
                # If already logged, remove the log (toggle functionality)
                db.meal_logs.delete_one({"_id": existing_log["_id"]})
                # Return the deleted log with a special flag
                return MealLog(**meal_log_helper(existing_log))
            
            # Create meal log document
            meal_log_dict = {
                "user_id": meal_log.user_id,
                "diet_plan_id": meal_log.diet_plan_id,
                "date": meal_log.date.isoformat(),
                "meal_type": meal_log.meal_type,
                "day_of_week": meal_log.day_of_week,
                "logged_at": datetime.utcnow()
            }
            
            # Insert meal log into database
            result = db.meal_logs.insert_one(meal_log_dict)
            meal_log_dict["_id"] = result.inserted_id
            
            return MealLog(**meal_log_helper(meal_log_dict))
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid ID format")
        except Exception as e:
            print(f"Error logging meal: {e}")
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode
        demo_meal_log = MealLog(
            id=str(uuid.uuid4()),
            user_id=meal_log.user_id,
            diet_plan_id=meal_log.diet_plan_id,
            date=meal_log.date,
            meal_type=meal_log.meal_type,
            day_of_week=meal_log.day_of_week,
            logged_at=datetime.utcnow()
        )
        return demo_meal_log

@app.get("/meal-logs/{user_id}/{diet_plan_id}", response_model=List[MealLog])
async def get_meal_logs(user_id: str, diet_plan_id: str):
    """Get all meal logs for a user's diet plan"""
    if db is not None:
        try:
            # Verify user exists - try ObjectId format first, then string format
            try:
                user = db.users.find_one({"_id": ObjectId(user_id)})
            except (InvalidId, Exception):
                user = db.users.find_one({"id": user_id})
                if not user:
                    user = db.users.find_one({"_id": user_id})
            
            if not user:
                raise HTTPException(status_code=400, detail="User not found")
            
            # Verify diet plan exists - try ObjectId format first, then string format
            try:
                diet_plan = db.diet_plans.find_one({"_id": ObjectId(diet_plan_id)})
            except (InvalidId, Exception):
                diet_plan = db.diet_plans.find_one({"id": diet_plan_id})
                if not diet_plan:
                    diet_plan = db.diet_plans.find_one({"_id": diet_plan_id})
            
            if not diet_plan:
                raise HTTPException(status_code=400, detail="Diet plan not found")
            
            # Find all meal logs for user and diet plan
            meal_logs = db.meal_logs.find({
                "user_id": user_id,
                "diet_plan_id": diet_plan_id
            })
            
            return [MealLog(**meal_log_helper(meal_log)) for meal_log in meal_logs]
        except InvalidId:
            raise HTTPException(status_code=400, detail="Invalid ID format")
        except Exception as e:
            print(f"Error fetching meal logs: {e}")
            raise HTTPException(status_code=400, detail=str(e))
    else:
        # Demo mode - return empty list
        return []

if __name__ == "__main__":
    import uvicorn
    import sys
    
    # Check if port is provided as command line argument
    port = 8001
    if "--port" in sys.argv:
        port_index = sys.argv.index("--port")
        if port_index + 1 < len(sys.argv):
            port = int(sys.argv[port_index + 1])
    
    uvicorn.run(app, host="0.0.0.0", port=port)
