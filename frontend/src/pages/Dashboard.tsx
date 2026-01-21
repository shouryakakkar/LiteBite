import Navigation from "@/components/Navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { Droplet, TrendingUp, Award, Calendar, Utensils, Leaf, Gift, Store, School, Eye, Shield, Search, Lightbulb } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { 
  createOilEntry, 
  getOilEntries, 
  getHealthInsights,
  getUserRewards,
  getBusinessPartners,
  getEducationModules,
  getAllPolicyData,
  getRecipes,
  getUserDietPlans,
  getBlockchainCertifications
} from "@/services/api";

interface DashboardProps {
  activeTab?: string;
}

const Dashboard = ({ activeTab = "consumption" }: DashboardProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [oilEntries, setOilEntries] = useState<any[]>([]);
  const [healthInsights, setHealthInsights] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);
  const [businessPartners, setBusinessPartners] = useState<any[]>([]);
  const [educationModules, setEducationModules] = useState<any[]>([]);
  const [policyData, setPolicyData] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [dietPlans, setDietPlans] = useState<any[]>([]);
  const [blockchainCertifications, setBlockchainCertifications] = useState<any[]>([]);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    oil_type: "",
    amount_ml: "",
    meal_type: "",
    notes: ""
  });
  const [activeDashboardTab, setActiveDashboardTab] = useState(activeTab);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [smartSwapInput, setSmartSwapInput] = useState("");
  const [smartSwapResult, setSmartSwapResult] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    fetchData();
  }, [user, activeDashboardTab]);

  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      switch (activeDashboardTab) {
        case "consumption":
          await Promise.all([
            fetchOilEntries(),
            getHealthInsights(user.id).then(setHealthInsights)
          ]);
          break;
        case "rewards":
          await getUserRewards(user.id).then(setRewards);
          break;
        case "business":
          await getBusinessPartners().then(setBusinessPartners);
          break;
        case "education":
          await getEducationModules().then(setEducationModules);
          break;
        case "policymakers":
          await getAllPolicyData().then(setPolicyData);
          break;
        case "recipes":
          await getRecipes().then(setRecipes);
          break;
        case "diets":
          await getUserDietPlans(user.id).then(setDietPlans);
          break;
        case "blockchain":
          await getBlockchainCertifications().then(setBlockchainCertifications);
          break;
      }
    } catch (error) {
      console.error(`Failed to fetch ${activeDashboardTab} data:`, error);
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

  const fetchHealthInsights = async () => {
    if (!user) return;
    try {
      const insights = await getHealthInsights(user.id);
      setHealthInsights(insights);
    } catch (error) {
      console.error("Failed to fetch health insights:", error);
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
      // In a real implementation, this would call the Gemini API
      // For now, we'll simulate a response
      setTimeout(() => {
        const mockResponses = [
          `For ${smartSwapInput}, try these low-oil alternatives:
1. Use cooking spray instead of pouring oil
2. Try air-frying instead of deep-frying
3. Replace oil with vegetable broth for sautéing
4. Use non-stick pans to reduce oil needs`,
          `To make ${smartSwapInput} healthier:
1. Reduce oil by 50% and add herbs for flavor
2. Use Greek yogurt instead of oil in baking
3. Try oven-roasting with minimal oil
4. Steam or boil ingredients when possible`,
          `Low-oil version of ${smartSwapInput}:
1. Use 1 tsp oil instead of 1 tbsp
2. Add lemon juice or vinegar for taste
3. Incorporate water or broth in cooking
4. Finish with a light drizzle of high-quality oil`
        ];
        
        const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
        setSmartSwapResult(randomResponse);
        setIsSwapping(false);
      }, 1500);
    } catch (error) {
      console.error("Failed to get smart swap suggestions:", error);
      setSmartSwapResult("Sorry, we couldn't generate suggestions at this time. Please try again later.");
      setIsSwapping(false);
    }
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

  // Data is now stored in state variables and fetched from API

  if (selectedRecipe) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 pt-20 pb-12"> {/* Added pt-20 for consistent spacing */}
          <div className="container mx-auto px-4 py-8">
            <Button 
              variant="outline" 
              className="mb-6" 
              onClick={() => setSelectedRecipe(null)}
            >
              ← Back to Recipes
            </Button>
            
            <Card>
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

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-20 pb-12">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
            {user && <p className="text-muted-foreground">Track your oil consumption and health progress, {user.full_name}</p>}
          </div>

          <Tabs value={activeDashboardTab} onValueChange={setActiveDashboardTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-8 mb-8">
              <TabsTrigger value="consumption" className="flex items-center gap-2">
                <Droplet className="h-4 w-4" />
                <span className="hidden sm:inline">Consumption</span>
              </TabsTrigger>
              <TabsTrigger value="diets" className="flex items-center gap-2">
                <Utensils className="h-4 w-4" />
                <span className="hidden sm:inline">Diets</span>
              </TabsTrigger>
              <TabsTrigger value="recipes" className="flex items-center gap-2">
                <Leaf className="h-4 w-4" />
                <span className="hidden sm:inline">Recipes</span>
              </TabsTrigger>
              <TabsTrigger value="rewards" className="flex items-center gap-2">
                <Gift className="h-4 w-4" />
                <span className="hidden sm:inline">Rewards</span>
              </TabsTrigger>
              <TabsTrigger value="business" className="flex items-center gap-2">
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline">Business</span>
              </TabsTrigger>
              <TabsTrigger value="education" className="flex items-center gap-2">
                <School className="h-4 w-4" />
                <span className="hidden sm:inline">Education</span>
              </TabsTrigger>
              <TabsTrigger value="policymakers" className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Policy</span>
              </TabsTrigger>
              <TabsTrigger value="blockchain" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Blockchain</span>
              </TabsTrigger>
            </TabsList>

            {/* Consumption Tracking */}
            <TabsContent value="consumption">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Oil Consumption Tracking</h2>
                  <p className="text-muted-foreground">Monitor your daily oil usage and get insights on healthier alternatives</p>
                </div>
                
                {/* Add Entry Form */}
                <Card>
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

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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

                {/* Recent Entries */}
                <Card>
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

                {/* Health Insights */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
              </div>
            </TabsContent>

            {/* Personalized Low-Oil Diet Plans */}
            <TabsContent value="diets">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Personalized Low-Oil Diet Plans</h2>
                  <p className="text-muted-foreground">Customized nutrition plans based on your preferences and health goals</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dietPlans.map((plan) => (
                    <Card key={plan.id}>
                      <CardHeader>
                        <CardTitle className="flex justify-between items-center">
                          <span>{plan.name}</span>
                          <span className="text-sm font-normal">{plan.progress}%</span>
                        </CardTitle>
                        <CardDescription>{plan.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="w-full bg-secondary rounded-full h-2.5 mb-4">
                          <div 
                            className="bg-primary h-2.5 rounded-full" 
                            style={{ width: `${plan.progress}%` }}
                          ></div>
                        </div>
                        <Button className="w-full">View Plan</Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>AI Recommendations</CardTitle>
                    <CardDescription>Personalized suggestions based on your consumption patterns</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 bg-primary/10 rounded-lg">
                        <h3 className="font-medium">Reduce Coconut Oil</h3>
                        <p className="text-sm text-muted-foreground">Try switching to olive oil for better heart health</p>
                      </div>
                      <div className="p-4 bg-primary/10 rounded-lg">
                        <h3 className="font-medium">Increase Omega-3 Sources</h3>
                        <p className="text-sm text-muted-foreground">Add flaxseeds and walnuts to your diet</p>
                      </div>
                      <div className="p-4 bg-primary/10 rounded-lg">
                        <h3 className="font-medium">Try Air Frying</h3>
                        <p className="text-sm text-muted-foreground">Reduce oil usage by 80% with air frying techniques</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Healthy Recipe Suggestions */}
            <TabsContent value="recipes">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Healthy Recipe Suggestions</h2>
                  <p className="text-muted-foreground">Delicious low-oil recipes tailored to your preferences</p>
                </div>
                
                {/* Smart Swap Feature */}
                <Card>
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
                    <Card key={recipe.id}>
                      <CardHeader>
                        <CardTitle>{recipe.name}</CardTitle>
                        <CardDescription className="flex justify-between">
                          <span>Difficulty: {recipe.difficulty}</span>
                          <span>Oil: {recipe.oil_content}ml</span>
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{recipe.description}</p>
                        <div className="flex gap-2 mb-4">
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            {recipe.cuisine_type}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            Low Oil
                          </span>
                        </div>
                        <Button className="w-full" onClick={() => setSelectedRecipe(recipe)}>View Recipe</Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Recipe of the Week</CardTitle>
                    <CardDescription>Featured healthy recipe with minimal oil usage</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="md:w-1/3">
                        <div className="bg-muted aspect-square rounded-lg flex items-center justify-center">
                          <Utensils className="h-12 w-12 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="md:w-2/3">
                        <h3 className="text-xl font-bold mb-2">Mediterranean Herb-Crusted Salmon</h3>
                        <p className="text-muted-foreground mb-4">
                          This delicious salmon recipe uses only 5ml of olive oil and is packed with Mediterranean flavors. 
                          Perfect for a healthy dinner that's both satisfying and nutritious.
                        </p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            15 min prep
                          </span>
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            20 min cook
                          </span>
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            4 servings
                          </span>
                        </div>
                        <Button>Get Recipe</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Rewards for Healthy Habits */}
            <TabsContent value="rewards">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Rewards for Healthy Habits</h2>
                  <p className="text-muted-foreground">Earn badges and points for maintaining your healthy oil consumption goals</p>
                </div>
                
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
                
                <Card>
                  <CardHeader>
                    <CardTitle>Points Summary</CardTitle>
                    <CardDescription>Your progress toward the next reward</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-lg font-bold">450 points</span>
                      <span className="text-muted-foreground">Next reward: 500 points</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-4">
                      <div 
                        className="bg-primary h-4 rounded-full" 
                        style={{ width: "90%" }}
                      ></div>
                    </div>
                    <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                      <span>0</span>
                      <span>500</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Collaboration with Food Businesses */}
            <TabsContent value="business">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Food Business Collaboration</h2>
                  <p className="text-muted-foreground">Partnered businesses offering LiteBite-certified low-oil options</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {businessPartners.map((business) => (
                    <Card key={business.id}>
                      <CardHeader>
                        <CardTitle className="flex justify-between items-center">
                          <span>{business.name}</span>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            business.status === "Certified" 
                              ? "bg-green-100 text-green-800" 
                              : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {business.status}
                          </span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground mb-4">
                          {business.products} LiteBite-certified products available
                        </p>
                        <Button className="w-full">View Products</Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Become a Partner</CardTitle>
                    <CardDescription>Join our network of health-conscious food businesses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="business-name">Business Name</Label>
                          <Input id="business-name" placeholder="Your business name" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-email">Contact Email</Label>
                          <Input id="contact-email" type="email" placeholder="contact@example.com" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="business-type">Business Type</Label>
                        <Select>
                          <SelectTrigger id="business-type">
                            <SelectValue placeholder="Select business type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="restaurant">Restaurant</SelectItem>
                            <SelectItem value="retail">Retail Store</SelectItem>
                            <SelectItem value="manufacturer">Food Manufacturer</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button className="w-full">Submit Application</Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Education on Balanced Diets */}
            <TabsContent value="education">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Education on Balanced Diets</h2>
                  <p className="text-muted-foreground">Educational resources for schools and communities</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {educationModules.map((module) => (
                    <Card key={module.id}>
                      <CardHeader>
                        <CardTitle>{module.title}</CardTitle>
                        <CardDescription>{module.target_audience}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground mb-4">{module.description}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">{module.duration}</span>
                          <Button>Access Module</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Request Educational Resources</CardTitle>
                    <CardDescription>Get educational materials for your institution</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="institution-name">Institution Name</Label>
                          <Input id="institution-name" placeholder="School/College/Community Center" />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="contact-person">Contact Person</Label>
                          <Input id="contact-person" placeholder="Full Name" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="institution-type">Institution Type</Label>
                        <Select>
                          <SelectTrigger id="institution-type">
                            <SelectValue placeholder="Select institution type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="school">School</SelectItem>
                            <SelectItem value="college">College/University</SelectItem>
                            <SelectItem value="community">Community Center</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button className="w-full">Submit Request</Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Policy Data for Policymakers */}
            <TabsContent value="policymakers">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Policy Data Insights</h2>
                  <p className="text-muted-foreground">Consumption patterns and campaign impact data for policymakers</p>
                </div>
                
                {user?.role === "policymaker" ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Total Consumption</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">12.4L</div>
                          <p className="text-sm text-muted-foreground">per capita annually</p>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Reduction Rate</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold text-green-500">18.2%</div>
                          <p className="text-sm text-muted-foreground">compared to last year</p>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Campaign Impact</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-3xl font-bold">7.8%</div>
                          <p className="text-sm text-muted-foreground">increase in awareness</p>
                        </CardContent>
                      </Card>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <Card>
                        <CardHeader>
                          <CardTitle>Consumption by Region</CardTitle>
                        </CardHeader>
                        <CardContent className="h-80">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={policyData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="region" />
                              <YAxis />
                              <Tooltip />
                              <Bar dataKey="reduction_percentage" fill="#8884d8" />
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle>Campaign Effectiveness</CardTitle>
                        </CardHeader>
                        <CardContent className="h-80">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={policyData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="region" />
                              <YAxis />
                              <Tooltip />
                              <Line 
                                type="monotone" 
                                dataKey="campaign_impact" 
                                stroke="#82ca9d" 
                                activeDot={{ r: 8 }} 
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </div>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle>Regional Data</CardTitle>
                        <CardDescription>Detailed consumption data by state and district</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Region</TableHead>
                              <TableHead>Consumption (L/capita)</TableHead>
                              <TableHead>Reduction (%)</TableHead>
                              <TableHead>Campaign Impact (%)</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {policyData.map((data) => (
                              <TableRow key={data.id}>
                                <TableCell className="font-medium">{data.region}</TableCell>
                                <TableCell>
                                  {(() => {
                                    let sum = 0;
                                    Object.values(data.consumption_data).forEach((value: number) => {
                                      sum += value;
                                    });
                                    return sum.toFixed(1);
                                  })()}
                                </TableCell>
                                <TableCell className="text-green-500">{data.reduction_percentage}%</TableCell>
                                <TableCell>{data.campaign_impact}%</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>Access Restricted</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">
                        Policy data is only accessible to authorized policymakers. 
                        If you believe you should have access, please contact your administrator.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Blockchain Certification Tracking */}
            <TabsContent value="blockchain">
              <div className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">Blockchain Certification Tracking</h2>
                  <p className="text-muted-foreground">Verify the authenticity and sustainability of cooking oils</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {blockchainCertifications.map((cert) => (
                    <Card key={cert.id}>
                      <CardHeader>
                        <CardTitle className="flex justify-between items-start">
                          <span>{cert.product_name}</span>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            cert.certification_status === "verified" 
                              ? "bg-green-100 text-green-800" 
                              : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {cert.certification_status}
                          </span>
                        </CardTitle>
                        <CardDescription>{cert.manufacturer}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Origin:</span>
                            <span>{cert.origin}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Processing:</span>
                            <span>{cert.processing_method}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Sustainability:</span>
                            <span>{"★".repeat(cert.sustainability_rating)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Blockchain Hash:</span>
                            <span className="text-xs font-mono">{cert.blockchain_hash.substring(0, 10)}...</span>
                          </div>
                        </div>
                        <Button className="w-full mt-4">Verify on Blockchain</Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Verify Product Authenticity</CardTitle>
                    <CardDescription>Check the blockchain certification of any product</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="flex-1">
                        <Label htmlFor="product-hash">Product Blockchain Hash</Label>
                        <div className="flex gap-2 mt-2">
                          <Input
                            id="product-hash"
                            placeholder="Enter blockchain hash"
                          />
                          <Button>
                            <Search className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;