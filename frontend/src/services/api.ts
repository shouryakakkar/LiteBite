// API service for LiteBite backend
const API_BASE_URL = 'http://localhost:8001';

interface User {
  id: string;
  email: string;
  full_name: string;
  role?: string;
  state?: string;
  district?: string;
  created_at?: string;
}

interface UserCreate {
  email: string;
  full_name: string;
  password: string;
  role?: string;
  state?: string;
  district?: string;
}

interface UserLogin {
  email: string;
  password: string;
}

interface OilEntry {
  id?: string;
  user_id: string;
  date: string;
  oil_type: string;
  amount_ml: number;
  meal_type: string;
  notes?: string;
  created_at?: string;
}

interface OilEntryCreate {
  user_id: string;
  date: string;
  oil_type: string;
  amount_ml: number;
  meal_type: string;
  notes?: string;
}

interface HealthInsight {
  id?: string;
  user_id: string;
  title: string;
  content: string;
  created_at?: string;
}

interface Reward {
  id?: string;
  user_id: string;
  name: string;
  description: string;
  earned: boolean;
  earned_at?: string;
  points: number;
}

interface BusinessPartner {
  id?: string;
  name: string;
  description: string;
  status: string;
  products: string[];
  contact_email: string;
  created_at?: string;
}

interface EducationModule {
  id?: string;
  title: string;
  description: string;
  duration: string;
  target_audience: string;
  content: string;
  image_url?: string; // Add image URL support
  created_at?: string;
}

interface PolicyData {
  id?: string;
  region: string;
  consumption_data: Record<string, number>;
  reduction_percentage: number;
  campaign_impact: number;
  updated_at?: string;
}

interface Recipe {
  id?: string;
  name: string;
  description: string;
  oil_content: number;
  difficulty: string;
  ingredients: string[];
  instructions: string;
  cuisine_type: string;
  image_url?: string; // Add image URL support
  created_at?: string;
}

interface DietPlan {
  id: string;
  user_id: string;
  name: string;
  description: string;
  progress: number;
  goals: string[];
  image_url?: string;
  created_at?: string;
}

interface DietPlanCreate {
  user_id: string;
  name: string;
  description: string;
  goals: string[];
  image_url?: string;
}

interface MealLog {
  id: string;
  user_id: string;
  diet_plan_id: string;
  date: string;
  meal_type: string;
  day_of_week: number;
  logged_at?: string;
}

interface MealLogCreate {
  user_id: string;
  diet_plan_id: string;
  date: string;
  meal_type: string;
  day_of_week: number;
}

interface BlockchainCertification {
  id?: string;
  product_name: string;
  manufacturer: string;
  certification_status: string;
  verification_date?: string;
  origin: string;
  processing_method: string;
  sustainability_rating: number;
  blockchain_hash: string;
}

interface SmartSwapRequest {
  dish_name: string;
}

interface SmartSwapResponse {
  suggestions: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// User API functions
export const createUser = async (userData: UserCreate): Promise<User> => {
  const response = await fetch(`${API_BASE_URL}/users/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create user');
  }
  
  return response.json();
};

export const loginUser = async (credentials: UserLogin): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Invalid credentials');
  }
  
  return response.json();
};

// Oil Entry API functions
export const createOilEntry = async (entryData: OilEntryCreate): Promise<OilEntry> => {
  const response = await fetch(`${API_BASE_URL}/oil-entries/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(entryData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create oil entry');
  }
  
  return response.json();
};

export const getOilEntries = async (userId: string): Promise<OilEntry[]> => {
  const response = await fetch(`${API_BASE_URL}/oil-entries/${userId}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch oil entries');
  }
  
  return response.json();
};

// Health Insights API functions
export const getHealthInsights = async (userId: string): Promise<HealthInsight[]> => {
  const response = await fetch(`${API_BASE_URL}/health-insights/${userId}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch health insights');
  }
  
  return response.json();
};

// Rewards API functions
export const getUserRewards = async (userId: string): Promise<Reward[]> => {
  // Mock implementation since backend endpoint doesn't exist yet
  return [
    { id: "1", user_id: userId, name: "7-Day Streak", description: "Logged oil consumption for 7 days", earned: true, points: 50 },
    { id: "2", user_id: userId, name: "Healthy Choice", description: "Used less than 20ml oil for 3 days", earned: true, points: 30 },
    { id: "3", user_id: userId, name: "Eco Warrior", description: "Chose sustainable oil options 5 times", earned: false, points: 100 }
  ];
};

// Business Partners API functions
export const getBusinessPartners = async (): Promise<BusinessPartner[]> => {
  // Mock implementation since backend endpoint doesn't exist yet
  return [
    { id: "1", name: "Green Grocers", description: "Organic food retailer", status: "certified", products: ["Organic Olive Oil", "Cold-Pressed Coconut Oil"], contact_email: "info@greengrocers.com" },
    { id: "2", name: "Healthy Eats Restaurant", description: "Low-oil restaurant chain", status: "pending", products: ["Low-Oil Menu"], contact_email: "contact@healthyeats.com" }
  ];
};

// Education Modules API functions
export const getEducationModules = async (): Promise<EducationModule[]> => {
  // Mock implementation since backend endpoint doesn't exist yet
  return [
    {
      id: "1",
      title: "Understanding Oil Types",
      description: "Learn about different types of cooking oils and their health impacts",
      duration: "15 min",
      target_audience: "Schools",
      content: "Detailed content about oil types...",
      image_url: "/images/oil-types.jpg"
    },
    {
      id: "2",
      title: "Healthy Cooking Methods",
      description: "Discover cooking techniques that require less oil",
      duration: "20 min",
      target_audience: "Communities",
      content: "Detailed content about cooking methods...",
      image_url: "/images/cooking-methods.jpg"
    },
    {
      id: "3",
      title: "Portion Control Guide",
      description: "Learn how to measure and control your oil consumption",
      duration: "10 min",
      target_audience: "Everyone",
      content: "Detailed content about portion control...",
      image_url: "/images/portion-control.jpg"
    },
    {
      id: "4",
      title: "Nutritional Benefits",
      description: "Understand the health benefits of reducing oil consumption",
      duration: "12 min",
      target_audience: "Health-conscious individuals",
      content: "Detailed content about nutritional benefits...",
      image_url: "/images/nutritional-benefits.jpg"
    }
  ];
};

// Policy Data API functions
export const getAllPolicyData = async (): Promise<PolicyData[]> => {
  const response = await fetch(`${API_BASE_URL}/policy-data/`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch policy data');
  }
  
  return response.json();
};

// Recipes API functions
export const getRecipes = async (): Promise<Recipe[]> => {
  // Mock implementation since backend endpoint doesn't exist yet
  return [
    { 
      id: "1", 
      name: "Grilled Lemon Herb Chicken", 
      description: "Delicious low-oil grilled chicken with herbs", 
      oil_content: 5.0, 
      difficulty: "Easy", 
      ingredients: ["Chicken breast", "Lemon", "Herbs", "Spices"], 
      instructions: "1. Marinate chicken with lemon juice and herbs for 30 minutes. 2. Grill chicken for 6-8 minutes on each side until cooked through. 3. Serve hot with your favorite vegetables.", 
      cuisine_type: "Mediterranean",
      image_url: "/images/grilled-chicken.jpg"
    },
    { 
      id: "2", 
      name: "Quinoa & Vegetable Stir Fry", 
      description: "Healthy stir fry with minimal oil", 
      oil_content: 10.0, 
      difficulty: "Medium", 
      ingredients: ["Quinoa", "Mixed vegetables", "Soy sauce", "Ginger"], 
      instructions: "1. Cook quinoa according to package instructions. 2. Heat a small amount of oil in a wok. 3. Stir fry vegetables with ginger and soy sauce. 4. Mix with cooked quinoa and serve.", 
      cuisine_type: "Asian",
      image_url: "/images/quinoa-stir-fry.jpg"
    },
    { 
      id: "3", 
      name: "Baked Salmon with Herbs", 
      description: "Nutritious baked salmon with Mediterranean herbs", 
      oil_content: 8.0, 
      difficulty: "Easy", 
      ingredients: ["Salmon fillet", "Olive oil", "Lemon", "Rosemary", "Thyme"], 
      instructions: "1. Preheat oven to 200°C. 2. Place salmon on baking sheet. 3. Drizzle with minimal olive oil and season with herbs. 4. Bake for 12-15 minutes until flaky.", 
      cuisine_type: "Mediterranean",
      image_url: "/images/baked-salmon.jpg"
    },
    { 
      id: "4", 
      name: "Vegetable Soup", 
      description: "Hearty vegetable soup with no added oil", 
      oil_content: 0.0, 
      difficulty: "Easy", 
      ingredients: ["Mixed vegetables", "Vegetable broth", "Onion", "Garlic", "Herbs"], 
      instructions: "1. Sauté vegetables in a small amount of broth instead of oil. 2. Add vegetable broth and simmer for 20 minutes. 3. Season with herbs and serve hot.", 
      cuisine_type: "General",
      image_url: "/images/vegetable-soup.jpg"
    },
    { 
      id: "5", 
      name: "Oatmeal with Fruits", 
      description: "Healthy breakfast option with no oil", 
      oil_content: 0.0, 
      difficulty: "Easy", 
      ingredients: ["Oats", "Milk", "Banana", "Berries", "Nuts"], 
      instructions: "1. Cook oats with milk or water. 2. Top with sliced fruits and nuts. 3. Serve warm for a healthy start to your day.", 
      cuisine_type: "General",
      image_url: "/images/oatmeal-fruits.jpg"
    }
  ];
};

// Diet Plans API functions
export const getUserDietPlans = async (userId: string): Promise<DietPlan[]> => {
  console.log(`Fetching diet plans for user ID: ${userId}`);
  const response = await fetch(`${API_BASE_URL}/diet-plans/${userId}`);
  
  console.log(`Response status: ${response.status}`);
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Failed to fetch diet plans: ${errorText}`);
    throw new Error(errorText || 'Failed to fetch diet plans');
  }
  
  const data = await response.json();
  console.log(`Received ${data.length} diet plans`);
  return data;
};

export const createDietPlan = async (dietPlanData: DietPlanCreate): Promise<DietPlan> => {
  const response = await fetch(`${API_BASE_URL}/diet-plans/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dietPlanData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create diet plan');
  }
  
  return response.json();
};

export const updateDietPlanProgress = async (dietPlanId: string, progress: number): Promise<DietPlan> => {
  const response = await fetch(`${API_BASE_URL}/diet-plans/${dietPlanId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ progress }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update diet plan progress');
  }
  
  return response.json();
};

// Meal Logs API functions
export const logMeal = async (mealLogData: MealLogCreate): Promise<MealLog> => {
  const response = await fetch(`${API_BASE_URL}/meal-logs/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(mealLogData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to log meal');
  }
  
  return response.json();
};

export const getMealLogs = async (userId: string, dietPlanId: string): Promise<MealLog[]> => {
  const response = await fetch(`${API_BASE_URL}/meal-logs/${userId}/${dietPlanId}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch meal logs');
  }
  
  return response.json();
};

// Blockchain Certification API functions
export const getBlockchainCertifications = async (): Promise<BlockchainCertification[]> => {
  // Mock implementation since backend endpoint doesn't exist yet
  return [
    { id: "1", product_name: "Organic Coconut Oil", manufacturer: "Organic Oils Co.", certification_status: "verified", origin: "Kerala, India", processing_method: "Cold-Pressed", sustainability_rating: 5, blockchain_hash: "abc123def456" },
    { id: "2", product_name: "Cold-Pressed Olive Oil", manufacturer: "Mediterranean Oils", certification_status: "pending", origin: "Tuscany, Italy", processing_method: "Cold-Pressed", sustainability_rating: 4, blockchain_hash: "xyz789uvw012" }
  ];
};

// Smart Swap API function
export const getSmartSwapSuggestions = async (dishName: string): Promise<string> => {
  const response = await fetch(`${API_BASE_URL}/smart-swap/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ dish_name: dishName }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to get smart swap suggestions');
  }
  
  const data: SmartSwapResponse = await response.json();
  return data.suggestions;
};
