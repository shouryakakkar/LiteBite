import Navigation from "@/components/Navigation";

import DietPlanDetail from "@/components/DietPlanDetail";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { Droplet, TrendingUp, Award, Calendar, Utensils, Leaf, Gift, Lightbulb, BookOpen, Home, Building, ShieldCheck, User } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { 
  createOilEntry, 
  getOilEntries, 
  getHealthInsights,
  getUserRewards,
  getRecipes,
  getUserDietPlans,
  getEducationModules,
  getSmartSwapSuggestions,
  logMeal,
  getMealLogs,
  updateDietPlanProgress
} from "@/services/api";

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [oilEntries, setOilEntries] = useState<any[]>([]);
  const [healthInsights, setHealthInsights] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [dietPlans, setDietPlans] = useState<any[]>([]);
  const [educationModules, setEducationModules] = useState<any[]>([]);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    oil_type: "",
    amount_ml: "",
    meal_type: "",
    notes: ""
  });
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [selectedDietPlan, setSelectedDietPlan] = useState<any>(null);
  const [smartSwapInput, setSmartSwapInput] = useState("");
  const [smartSwapResult, setSmartSwapResult] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [activeDietPlans, setActiveDietPlans] = useState<Set<string>>(new Set());
  const [dietPlanLogs, setDietPlanLogs] = useState<Record<string, any[]>>({});

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      // Fetch basic data
      const [dietPlansData] = await Promise.all([
        getUserDietPlans(user.id),
        fetchOilEntries(),
        getHealthInsights(user.id).then(setHealthInsights),
        getUserRewards(user.id).then(setRewards),
        getRecipes().then(setRecipes),
        getEducationModules().then(setEducationModules)
      ]);
      
      // Set diet plans
      setDietPlans(dietPlansData);
      
      // Fetch meal logs for each diet plan and initialize active diet plans
      const mealLogsData: Record<string, any[]> = {};
      const activePlans = new Set<string>();
      
      for (const plan of dietPlansData) {
        try {
          const logs = await getMealLogs(user.id, plan.id);
          
          // Store actual logs data
          mealLogsData[plan.id] = logs;
          
          // If there are logs for this plan, mark it as active
          if (logs.length > 0) {
            activePlans.add(plan.id);
          }
        } catch (error) {
          console.error(`Failed to fetch meal logs for plan ${plan.id}:`, error);
        }
      }
      
      // Update state
      setDietPlanLogs(mealLogsData);
      setActiveDietPlans(activePlans);
      
    } catch (error) {
      console.error(`Failed to fetch user dashboard data:`, error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOilEntries = async () => {
    if (!user) return;
    try {
      const entries = await getOilEntries(user.id);
      setOilEntries(entries);
    } catch (error) {
      console.error("Failed to fetch oil entries:", error);
    }
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await createOilEntry({
        user_id: user.id,
        date: newEntry.date,
        oil_type: newEntry.oil_type,
        amount_ml: parseFloat(newEntry.amount_ml),
        meal_type: newEntry.meal_type,
        notes: newEntry.notes
      });
      
      // Reset form and refresh entries
      setNewEntry({
        date: new Date().toISOString().split('T')[0],
        oil_type: "",
        amount_ml: "",
        meal_type: "",
        notes: ""
      });
      
      fetchOilEntries();
    } catch (error) {
      console.error("Failed to add oil entry:", error);
    }
  };

  // Smart Swap feature using Gemini API
  const handleSmartSwap = async () => {
    if (!smartSwapInput.trim()) return;
    
    setIsSwapping(true);
    setSmartSwapResult("");
    
    try {
      const suggestions = await getSmartSwapSuggestions(smartSwapInput);
      setSmartSwapResult(suggestions);
      setIsSwapping(false);
    } catch (error: any) {
      console.error("Failed to get smart swap suggestions:", error);
      setSmartSwapResult(`Sorry, we couldn't generate suggestions at this time. ${error.message || 'Please try again later.'}`);
      setIsSwapping(false);
    }
  };

  // Calculate diet plan progress based on logged meals
  const calculateDietPlanProgress = (planId: string) => {
    const logs = dietPlanLogs[planId] || [];
    // Assuming 3 meals per day for 7 days = 21 total meals
    const totalMeals = 21;
    const completedMeals = logs.length;
    return Math.min(100, Math.round((completedMeals / totalMeals) * 100));
  };

  // Prepare data for charts
  const chartData = oilEntries.map(entry => ({
    date: entry.date,
    amount: entry.amount_ml
  }));

  const oilTypeData = oilEntries.reduce((acc: any, entry) => {
    acc[entry.oil_type] = (acc[entry.oil_type] || 0) + entry.amount_ml;
    return acc;
  }, {});

  const pieData = Object.entries(oilTypeData).map(([name, value]) => ({
    name,
    value
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (selectedRecipe) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 pt-16 pb-12">
          <div className="container mx-auto px-4 py-8">
            <Button 
              variant="outline" 
              className="mb-6" 
              onClick={() => setSelectedRecipe(null)}
            >
              ← Back to Recipes
            </Button>
            
            <Card>
              {selectedRecipe.image_url && (
                <div className="relative h-64 overflow-hidden rounded-t-lg">
                  <img 
                    src={selectedRecipe.image_url} 
                    alt={selectedRecipe.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-3xl">{selectedRecipe.name}</CardTitle>
                <CardDescription className="flex flex-wrap gap-2">
                  <span>Difficulty: {selectedRecipe.difficulty}</span>
                  <span>•</span>
                  <span>Oil Content: {selectedRecipe.oil_content}ml</span>
                  <span>•</span>
                  <span>Cuisine: {selectedRecipe.cuisine_type}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold mb-4">Description</h3>
                    <p className="text-muted-foreground mb-6">{selectedRecipe.description}</p>
                    
                    <h3 className="text-xl font-semibold mb-4">Ingredients</h3>
                    <ul className="list-disc pl-5 space-y-2 mb-6">
                      {selectedRecipe.ingredients.map((ingredient: string, index: number) => (
                        <li key={index}>{ingredient}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold mb-4">Instructions</h3>
                    <div className="whitespace-pre-line text-muted-foreground">
                      {selectedRecipe.instructions}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Add this section for diet plan detail view
  if (selectedDietPlan) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 pt-16 pb-12">
          <DietPlanDetail 
            dietPlan={selectedDietPlan} 
            onBack={() => setSelectedDietPlan(null)} 
          />
        </main>
      </div>
    );
  }

  const handleStartDietPlan = async (planId: string) => {
    if (!user) return;
    
    setActiveDietPlans(prev => new Set(prev).add(planId));
    
    // Initialize diet plan logs for this plan if not already present
    setDietPlanLogs(prev => ({
      ...prev,
      [planId]: prev[planId] || []
    }));
    
    // Show a toast notification
    toast({
      title: "Diet Plan Started",
      description: "You've successfully started this diet plan. Track your meals to update your progress!",
    });
  };

  const handleLogDietMeal = async (planId: string, date: string, meal: string, dayOfWeek: number) => {
    if (!user) return;
    
    try {
      // Log the meal to the database
      const mealLog = await logMeal({
        user_id: user.id,
        diet_plan_id: planId,
        date: date,
        meal_type: meal,
        day_of_week: dayOfWeek
      });
      
      // Update local state by fetching fresh logs
      try {
        const logs = await getMealLogs(user.id, planId);
        setDietPlanLogs(prev => ({
          ...prev,
          [planId]: logs
        }));
        
        // Update the diet plan progress
        updateDietPlanProgressLocally(planId, logs);
      } catch (error) {
        console.error("Failed to refresh meal logs:", error);
      }
      
      // Show toast notification
      toast({
        title: "Meal Logged",
        description: `You've logged ${meal} for day ${dayOfWeek}.`
      });
    } catch (error) {
      console.error("Failed to log meal:", error);
      toast({
        title: "Error",
        description: "Failed to log meal. Please try again.",
        variant: "destructive"
      });
    }
  };

  const updateDietPlanProgressLocally = (planId: string, logs: any[]) => {
    // Calculate new progress based on logs
    // Assuming 3 meals per day for 7 days = 21 total meals
    const totalMeals = 21;
    const completedMeals = logs.length;
    const newProgress = Math.min(100, Math.round((completedMeals / totalMeals) * 100));
    
    // Update the diet plans state
    setDietPlans(prev => prev.map(plan => {
      if (plan.id === planId) {
        // Update the database with the new progress
        updateDietPlanProgress(planId, newProgress).catch(console.error);
        
        return {
          ...plan,
          progress: newProgress
        };
      }
      return plan;
    }));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-16 pb-12">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">User Dashboard</h1>
            {user && <p className="text-muted-foreground">Track your oil consumption and health progress, {user.full_name}</p>}
          </div>

          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-8 border-b">
            <button
              className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
                activeTab === "overview"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </button>
            <button
              className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
                activeTab === "oil-logs"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("oil-logs")}
            >
              Oil Logs
            </button>
            <button
              className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
                activeTab === "recipes"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("recipes")}
            >
              Recipes
            </button>
            <button
              className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
                activeTab === "diet-plans"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("diet-plans")}
            >
              Diet Plans
            </button>
            <button
              className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
                activeTab === "education"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("education")}
            >
              Education
            </button>
            <button
              className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
                activeTab === "rewards"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("rewards")}
            >
              Rewards
            </button>
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Consumption</CardTitle>
                    <Droplet className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {oilEntries
                        .filter(entry => entry.date === new Date().toISOString().split('T')[0])
                        .reduce((sum, entry) => sum + entry.amount_ml, 0)
                      } ml
                    </div>
                    <p className="text-xs text-muted-foreground">+12% from yesterday</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Weekly Average</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {oilEntries.length > 0 
                        ? (oilEntries.reduce((sum, entry) => sum + entry.amount_ml, 0) / 7).toFixed(1)
                        : 0
                      } ml
                    </div>
                    <p className="text-xs text-muted-foreground">-5% from last week</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Achievements</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {rewards.filter(r => r.earned).length}
                    </div>
                    <p className="text-xs text-muted-foreground">Badges earned</p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Consumption Trend</CardTitle>
                    <CardDescription>Daily oil consumption over time</CardDescription>
                  </CardHeader>
                  <CardContent className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="amount" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Oil Types</CardTitle>
                    <CardDescription>Distribution of oil types used</CardDescription>
                  </CardHeader>
                  <CardContent className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Health Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {healthInsights.map((insight) => (
                  <Card key={insight.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{insight.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{insight.content}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {/* Oil Logs Tab */}
          {activeTab === "oil-logs" && (
            <>
              {/* Add Entry Form */}
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Log Oil Consumption</CardTitle>
                  <CardDescription>Record your daily oil usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddEntry} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="date"
                          type="date"
                          value={newEntry.date}
                          onChange={(e) => setNewEntry({...newEntry, date: e.target.value})}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="oil-type">Oil Type</Label>
                      <Select value={newEntry.oil_type} onValueChange={(value) => setNewEntry({...newEntry, oil_type: value})}>
                        <SelectTrigger id="oil-type">
                          <SelectValue placeholder="Select oil" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Olive Oil">Olive Oil</SelectItem>
                          <SelectItem value="Coconut Oil">Coconut Oil</SelectItem>
                          <SelectItem value="Sunflower Oil">Sunflower Oil</SelectItem>
                          <SelectItem value="Canola Oil">Canola Oil</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount (ml)</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="e.g. 15"
                        value={newEntry.amount_ml}
                        onChange={(e) => setNewEntry({...newEntry, amount_ml: e.target.value})}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="meal-type">Meal</Label>
                      <Select value={newEntry.meal_type} onValueChange={(value) => setNewEntry({...newEntry, meal_type: value})}>
                        <SelectTrigger id="meal-type">
                          <SelectValue placeholder="Select meal" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="breakfast">Breakfast</SelectItem>
                          <SelectItem value="lunch">Lunch</SelectItem>
                          <SelectItem value="dinner">Dinner</SelectItem>
                          <SelectItem value="snack">Snack</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex items-end">
                      <Button type="submit" className="w-full">Add Entry</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Recent Entries */}
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>Recent Entries</CardTitle>
                  <CardDescription>Your latest oil consumption records</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Oil Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Meal</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {oilEntries.slice(0, 5).map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>{entry.date}</TableCell>
                          <TableCell>{entry.oil_type}</TableCell>
                          <TableCell>{entry.amount_ml} ml</TableCell>
                          <TableCell className="capitalize">{entry.meal_type}</TableCell>
                          <TableCell>{entry.notes || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}

          {/* Recipes Tab */}
          {activeTab === "recipes" && (
            <>
              {/* Smart Swap Feature */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                    Smart Swap
                  </CardTitle>
                  <CardDescription>Get AI-powered suggestions to make your dishes healthier with less oil</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <Label htmlFor="dish-name">Enter a dish name</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          id="dish-name"
                          placeholder="e.g., Fried Chicken"
                          value={smartSwapInput}
                          onChange={(e) => setSmartSwapInput(e.target.value)}
                        />
                        <Button onClick={handleSmartSwap} disabled={isSwapping}>
                          {isSwapping ? "Generating..." : "Get Suggestions"}
                        </Button>
                      </div>
                    </div>
                  </div>
                  {smartSwapResult && (
                    <div className="mt-4 p-4 bg-primary/10 rounded-lg whitespace-pre-line">
                      <h3 className="font-medium mb-2">Low-Oil Alternatives:</h3>
                      <p>{smartSwapResult}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipes.map((recipe) => (
                  <Card key={recipe.id} className="flex flex-col">
                    {recipe.image_url && (
                      <div className="relative h-48 overflow-hidden rounded-t-lg">
                        <img 
                          src={recipe.image_url} 
                          alt={recipe.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle>{recipe.name}</CardTitle>
                      <CardDescription className="flex justify-between">
                        <span>Difficulty: {recipe.difficulty}</span>
                        <span>Oil: {recipe.oil_content}ml</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{recipe.description}</p>
                      <div className="flex gap-2 mb-4">
                        <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                          {recipe.cuisine_type}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                          Low Oil
                        </span>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button className="w-full" onClick={() => setSelectedRecipe(recipe)}>View Recipe</Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </>
          )}

          {/* Diet Plans Tab */}
          {activeTab === "diet-plans" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dietPlans.map((plan) => (
                <Card key={plan.id} className="flex flex-col glass-golden hover-lift hover-glow-golden">
                  {plan.image_url && (
                    <div className="relative h-48 overflow-hidden rounded-t-lg">
                      <img 
                        src={plan.image_url} 
                        alt={plan.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <span>{plan.name}</span>
                      <span className="text-sm font-normal">{calculateDietPlanProgress(plan.id)}%</span>
                    </CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <div className="w-full bg-golden/20 rounded-full h-2.5 mb-4">
                      <div 
                        className="bg-golden h-2.5 rounded-full" 
                        style={{ width: `${calculateDietPlanProgress(plan.id)}%` }}
                      ></div>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {plan.goals.slice(0, 2).map((goal, index) => (
                        <span 
                          key={index} 
                          className="inline-flex items-center rounded-full bg-golden/10 px-2.5 py-0.5 text-xs font-medium text-golden"
                        >
                          {goal}
                        </span>
                      ))}
                      {plan.goals.length > 2 && (
                        <span className="inline-flex items-center rounded-full bg-golden/10 px-2.5 py-0.5 text-xs font-medium text-golden">
                          +{plan.goals.length - 2} more
                        </span>
                      )}
                    </div>
                    {activeDietPlans.has(plan.id) && (
                      <div className="mb-4 p-2 bg-golden/10 rounded-md">
                        <p className="text-xs text-golden font-medium">✓ Diet Plan Active</p>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button className="w-full" onClick={() => setSelectedDietPlan(plan)}>View Plan</Button>
                    {!activeDietPlans.has(plan.id) ? (
                      <Button variant="golden" onClick={() => handleStartDietPlan(plan.id)}>Start</Button>
                    ) : (
                      <Button variant="outline" className="border-golden text-golden hover:bg-golden/10" disabled>
                        Started
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}

          {/* Education Tab */}
          {activeTab === "education" && (
            <div className="space-y-8">
              {/* Schools Section */}
              <div>
                <h2 className="text-2xl font-bold mb-6 gradient-text-golden">For Schools</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-golden" />
                        Healthy Cooking Curriculum
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Integrate oil consumption awareness into school curriculum with age-appropriate lessons and activities.
                      </p>
                      <Button variant="golden" className="w-full">Learn More</Button>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Utensils className="h-5 w-5 text-golden" />
                        Cafeteria Guidelines
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Implement healthy oil usage standards in school cafeterias and Mid-Day Meal programs.
                      </p>
                      <Button variant="golden" className="w-full">View Guidelines</Button>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Gift className="h-5 w-5 text-golden" />
                        Student Engagement Program
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Fun activities and challenges to teach students about healthy oil consumption habits.
                      </p>
                      <Button variant="golden" className="w-full">Start Program</Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
              
              {/* Households Section */}
              <div>
                <h2 className="text-2xl font-bold mb-6 gradient-text-golden">For Households</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Home className="h-5 w-5 text-golden" />
                        Family Meal Planning
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Create healthy, low-oil meal plans that the whole family will enjoy.
                      </p>
                      <Button variant="golden" className="w-full">Get Plan</Button>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Droplet className="h-5 w-5 text-golden" />
                        Oil Usage Tracker
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Simple tools to help families monitor and reduce their daily oil consumption.
                      </p>
                      <Button variant="golden" className="w-full">Start Tracking</Button>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-5 w-5 text-golden" />
                        Smart Substitutions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Discover healthy alternatives to oil in everyday cooking without compromising taste.
                      </p>
                      <Button variant="golden" className="w-full">Explore Ideas</Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
              
              {/* Institutional Kitchens Section */}
              <div>
                <h2 className="text-2xl font-bold mb-6 gradient-text-golden">For Institutional Kitchens</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building className="h-5 w-5 text-golden" />
                        MDM Scheme Optimization
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Guidelines for reducing oil in Mid-Day Meal schemes while maintaining nutritional value.
                      </p>
                      <Button variant="golden" className="w-full">View Guidelines</Button>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-golden" />
                        Hospital Food Standards
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Implement heart-healthy cooking practices in hospital food services.
                      </p>
                      <Button variant="golden" className="w-full">Learn Standards</Button>
                    </CardContent>
                  </Card>
                  
                  <Card className="glass-golden hover-lift hover-glow-golden">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5 text-golden" />
                        Canteen Best Practices
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">
                        Transform workplace canteens with healthier oil usage and menu options.
                      </p>
                      <Button variant="golden" className="w-full">Get Best Practices</Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
              
              {/* Additional educational content */}
              <Card className="glass-golden">
                <CardHeader>
                  <CardTitle>Learn & Grow</CardTitle>
                  <CardDescription>Bite-sized tips for a healthier lifestyle.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Leaf className="h-5 w-5 text-green-500" />
                        Choosing Healthier Oils
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Learn about the smoke points and nutritional benefits of domestic oils like mustard, sesame, and groundnut oil versus imported oils.
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Utensils className="h-5 w-5 text-blue-500" />
                        Smart Cooking Methods
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Discover how methods like steaming, grilling, baking, and air-frying can drastically reduce the amount of oil in your favorite dishes.
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Droplet className="h-5 w-5 text-yellow-500" />
                        Mastering Portion Control
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        A visual guide to understanding what one tablespoon of oil looks like and how to measure your daily intake accurately.
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="font-semibold flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-purple-500" />
                        Frequently Asked Questions
                      </h3>
                      <div className="space-y-2">
                        <div>
                          <h4 className="font-medium text-sm">Why should I track oil consumption?</h4>
                          <p className="text-xs text-muted-foreground">
                            Tracking helps you become more aware of your intake, which is often higher than recommended. Reducing oil can lower risks of heart disease, obesity, and other health issues.
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">What is a healthy amount of oil per day?</h4>
                          <p className="text-xs text-muted-foreground">
                            Most health organizations recommend around 2-3 tablespoons (30-45ml) of added fats and oils per day for an average adult, depending on activity level and overall diet.
                          </p>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">Are all oils the same?</h4>
                          <p className="text-xs text-muted-foreground">
                            No. Oils high in monounsaturated and polyunsaturated fats (like olive, groundnut, and sesame oil) are healthier than those high in saturated or trans fats. This app helps you choose smarter, not just less.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Rewards Tab */}
          {activeTab === "rewards" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rewards.map((reward) => (
                <Card key={reward.id} className={reward.earned ? "border-primary" : ""}>
                  <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                      <span>{reward.name}</span>
                      {reward.earned && (
                        <Award className="h-5 w-5 text-primary" />
                      )}
                    </CardTitle>
                    <CardDescription>{reward.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">{reward.points} points</span>
                      {reward.earned_at && (
                        <span className="text-xs text-muted-foreground">
                          Earned: {new Date(reward.earned_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    {reward.earned ? (
                      <Button className="w-full" disabled>
                        Earned
                      </Button>
                    ) : (
                      <Button className="w-full" variant="outline">
                        In Progress
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;