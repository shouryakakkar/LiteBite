import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { logMeal, getMealLogs } from "@/services/api";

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

interface DietPlanDetailProps {
  dietPlan: DietPlan;
  onBack: () => void;
}

const DietPlanDetail = ({ dietPlan, onBack }: DietPlanDetailProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [loggedMeals, setLoggedMeals] = useState<Record<string, boolean>>({});

  // Sample weekly meal plan data
  const weeklyPlan = [
    {
      day: "Monday",
      meals: {
        breakfast: "Oatmeal with berries and nuts",
        lunch: "Grilled chicken salad with olive oil dressing",
        dinner: "Baked fish with steamed vegetables",
        snacks: "Fresh fruit and unsalted nuts"
      }
    },
    {
      day: "Tuesday",
      meals: {
        breakfast: "Greek yogurt with honey and granola",
        lunch: "Quinoa bowl with roasted vegetables",
        dinner: "Lean turkey with brown rice and broccoli",
        snacks: "Vegetable sticks with hummus"
      }
    },
    {
      day: "Wednesday",
      meals: {
        breakfast: "Scrambled eggs with spinach and whole grain toast",
        lunch: "Lentil soup with mixed greens",
        dinner: "Grilled salmon with sweet potato",
        snacks: "Apple slices with almond butter"
      }
    },
    {
      day: "Thursday",
      meals: {
        breakfast: "Smoothie with banana, berries, and protein powder",
        lunch: "Chickpea salad with cucumber and tomatoes",
        dinner: "Baked chicken breast with quinoa and asparagus",
        snacks: "Air-popped popcorn"
      }
    },
    {
      day: "Friday",
      meals: {
        breakfast: "Whole grain cereal with low-fat milk",
        lunch: "Vegetable stir-fry with tofu",
        dinner: "Lean beef with roasted vegetables",
        snacks: "Trail mix (unsalted)"
      }
    },
    {
      day: "Saturday",
      meals: {
        breakfast: "Avocado toast on whole grain bread",
        lunch: "Mediterranean salad with olives and feta",
        dinner: "Baked cod with wild rice and green beans",
        snacks: "Fresh berries"
      }
    },
    {
      day: "Sunday",
      meals: {
        breakfast: "Whole grain pancakes with fresh fruit",
        lunch: "Vegetable soup with whole grain roll",
        dinner: "Grilled shrimp with pasta and marinara sauce",
        snacks: "Cottage cheese with pineapple"
      }
    }
  ];

  // Load existing meal logs when component mounts
  useEffect(() => {
    if (user && dietPlan.id) {
      loadMealLogs();
    }
  }, [user, dietPlan.id]);

  const loadMealLogs = async () => {
    if (!user) return;
    
    try {
      const logs = await getMealLogs(user.id, dietPlan.id);
      
      // Convert logs to local state format - key format: dayOfWeek-mealType
      const logState: Record<string, boolean> = {};
      logs.forEach(log => {
        const logKey = `${log.day_of_week}-${log.meal_type}`;
        logState[logKey] = true;
      });
      
      setLoggedMeals(logState);
    } catch (error) {
      console.error("Failed to load meal logs:", error);
      toast({
        title: "Error",
        description: "Failed to load meal logs. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleLogMeal = async (mealType: string) => {
    if (!user) return;
    
    try {
      const today = new Date().toISOString().split('T')[0];
      const logKey = `${selectedDay}-${mealType}`;
      
      // Check current state before updating
      const wasLogged = !!loggedMeals[logKey];
      
      // Log the meal to the database
      const mealLog = await logMeal({
        user_id: user.id,
        diet_plan_id: dietPlan.id,
        date: today,
        meal_type: mealType,
        day_of_week: selectedDay
      });
      
      // Update local state
      setLoggedMeals(prev => ({
        ...prev,
        [logKey]: !prev[logKey]
      }));
      
      // Show toast notification
      toast({
        title: wasLogged ? "Meal Unmarked" : "Meal Logged",
        description: `You've ${wasLogged ? 'unmarked' : 'logged'} ${mealType} for ${weeklyPlan[selectedDay].day}.`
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

  const isMealLogged = (mealType: string) => {
    const logKey = `${selectedDay}-${mealType}`;
    return !!loggedMeals[logKey];
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="container mx-auto px-4 py-8">
        <Button 
          variant="outline" 
          className="mb-6 border-golden text-golden hover:bg-golden/10" 
          onClick={onBack}
        >
          ← Back to Diet Plans
        </Button>
        
        <Card className="mb-8 glass-golden">
          {dietPlan.image_url && (
            <div className="relative h-64 overflow-hidden rounded-t-lg">
              <img 
                src={dietPlan.image_url} 
                alt={dietPlan.name} 
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <CardHeader>
            <CardTitle className="text-3xl gradient-text-golden">{dietPlan.name}</CardTitle>
            <CardDescription>{dietPlan.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-6">
              <h3 className="text-lg font-semibold">Goals:</h3>
              {dietPlan.goals.map((goal, index) => (
                <span 
                  key={index} 
                  className="inline-flex items-center rounded-full bg-golden/10 px-3 py-1 text-sm font-medium text-golden"
                >
                  {goal}
                </span>
              ))}
            </div>
            
            <div className="w-full bg-golden/20 rounded-full h-4 mb-2">
              <div 
                className="bg-golden h-4 rounded-full" 
                style={{ width: `${dietPlan.progress}%` }}
              ></div>
            </div>
            <p className="text-sm text-muted-foreground">{Math.round(dietPlan.progress)}% completed</p>
          </CardContent>
        </Card>

        <Card className="glass-golden">
          <CardHeader>
            <CardTitle>Weekly Meal Plan</CardTitle>
            <CardDescription>Low-oil meal suggestions for each day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-6">
              {weeklyPlan.map((plan, index) => (
                <Button
                  key={index}
                  variant={selectedDay === index ? "golden" : "outline"}
                  onClick={() => setSelectedDay(index)}
                  className="px-4 py-2"
                >
                  {plan.day}
                </Button>
              ))}
            </div>

            <div className="border border-golden/20 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4 gradient-text-golden">{weeklyPlan[selectedDay].day}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">Breakfast</h4>
                    <Button 
                      size="sm" 
                      variant={isMealLogged("breakfast") ? "golden" : "outline"}
                      onClick={() => handleLogMeal("breakfast")}
                    >
                      {isMealLogged("breakfast") ? "Logged" : "Log Meal"}
                    </Button>
                  </div>
                  <p className="text-muted-foreground">{weeklyPlan[selectedDay].meals.breakfast}</p>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">Lunch</h4>
                    <Button 
                      size="sm" 
                      variant={isMealLogged("lunch") ? "golden" : "outline"}
                      onClick={() => handleLogMeal("lunch")}
                    >
                      {isMealLogged("lunch") ? "Logged" : "Log Meal"}
                    </Button>
                  </div>
                  <p className="text-muted-foreground">{weeklyPlan[selectedDay].meals.lunch}</p>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">Dinner</h4>
                    <Button 
                      size="sm" 
                      variant={isMealLogged("dinner") ? "golden" : "outline"}
                      onClick={() => handleLogMeal("dinner")}
                    >
                      {isMealLogged("dinner") ? "Logged" : "Log Meal"}
                    </Button>
                  </div>
                  <p className="text-muted-foreground">{weeklyPlan[selectedDay].meals.dinner}</p>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">Snacks</h4>
                    <Button 
                      size="sm" 
                      variant={isMealLogged("snacks") ? "golden" : "outline"}
                      onClick={() => handleLogMeal("snacks")}
                    >
                      {isMealLogged("snacks") ? "Logged" : "Log Meal"}
                    </Button>
                  </div>
                  <p className="text-muted-foreground">{weeklyPlan[selectedDay].meals.snacks}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DietPlanDetail;