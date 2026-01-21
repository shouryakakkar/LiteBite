import Navigation from "@/components/Navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { Droplet, TrendingUp, Award, Calendar, Utensils, Leaf, Gift } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { 
  createOilEntry, 
  getOilEntries, 
  getHealthInsights,
  getUserRewards,
  getRecipes,
  getUserDietPlans
} from "@/services/api";

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [oilEntries, setOilEntries] = useState<any[]>([]);
  const [healthInsights, setHealthInsights] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [dietPlans, setDietPlans] = useState<any[]>([]);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    oil_type: "",
    amount_ml: "",
    meal_type: "",
    notes: ""
  });
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    // Load saved state/district from localStorage if available
    const savedState = localStorage.getItem(`userState_${user.id}`);
    const savedDistrict = localStorage.getItem(`userDistrict_${user.id}`);
    
    if (savedState) setState(savedState);
    if (savedDistrict) setDistrict(savedDistrict);
    
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      await Promise.all([
        fetchOilEntries(),
        getHealthInsights(user.id).then(setHealthInsights),
        getUserRewards(user.id).then(setRewards),
        getRecipes().then(setRecipes),
        getUserDietPlans(user.id).then(setDietPlans)
      ]);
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

  const handleSaveLocation = () => {
    if (!user) return;
    
    // Save state/district to localStorage
    if (state) localStorage.setItem(`userState_${user.id}`, state);
    if (district) localStorage.setItem(`userDistrict_${user.id}`, district);
    
    console.log("Saved location:", { state, district });
    alert("Location saved successfully!");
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

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-16 pb-12">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">User Dashboard</h1>
            {user && <p className="text-muted-foreground">Track your oil consumption and health progress, {user.full_name}</p>}
          </div>

          {/* State/District Selection */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Location Information</CardTitle>
              <CardDescription>Set your state and district for personalized insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Select value={state} onValueChange={setState}>
                    <SelectTrigger id="state">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maharashtra">Maharashtra</SelectItem>
                      <SelectItem value="karnataka">Karnataka</SelectItem>
                      <SelectItem value="tamilnadu">Tamil Nadu</SelectItem>
                      <SelectItem value="kerala">Kerala</SelectItem>
                      <SelectItem value="delhi">Delhi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <Select value={district} onValueChange={setDistrict}>
                    <SelectTrigger id="district">
                      <SelectValue placeholder="Select district" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mumbai">Mumbai</SelectItem>
                      <SelectItem value="pune">Pune</SelectItem>
                      <SelectItem value="bangalore">Bangalore</SelectItem>
                      <SelectItem value="chennai">Chennai</SelectItem>
                      <SelectItem value="kochi">Kochi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button className="mt-4" onClick={handleSaveLocation}>
                Save Location
              </Button>
            </CardContent>
          </Card>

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

          {/* Personalized Low-Oil Diet Plans */}
          <div className="mb-8">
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
                      <span className="text-sm font-normal">{Math.round(plan.progress)}%</span>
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
          </div>

          {/* Healthy Recipe Suggestions */}
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2">Healthy Recipe Suggestions</h2>
              <p className="text-muted-foreground">Delicious low-oil recipes tailored to your preferences</p>
            </div>
            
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
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{recipe.description}</p>
                    <div className="flex gap-2 mb-4">
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        {recipe.cuisine_type}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        Low Oil
                      </span>
                    </div>
                    <Button className="w-full">View Recipe</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Rewards for Healthy Habits */}
          <div className="mt-8">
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
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;