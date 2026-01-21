import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { Download, Filter, Trophy, TrendingUp, MapPin, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAllPolicyData } from "@/services/api";

// Indian states and districts data
const indianStatesAndDistricts = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool"],
  "Arunachal Pradesh": ["Itanagar", "Tawang", "West Kameng", "East Kameng", "Papum Pare"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Raigarh"],
  "Goa": ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar"],
  "Haryana": ["Faridabad", "Gurgaon", "Hisar", "Ambala", "Rohtak"],
  "Himachal Pradesh": ["Shimla", "Mandi", "Solan", "Kullu", "Kangra"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh"],
  "Karnataka": ["Bangalore", "Mysore", "Hubli", "Mangalore", "Belgaum"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Malappuram"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad"],
  "Manipur": ["Imphal", "Bishnupur", "Chandel", "Churachandpur", "Imphal East"],
  "Meghalaya": ["Shillong", "Tura", "Jowai", "Nongstoin", "Baghmara"],
  "Mizoram": ["Aizawl", "Lunglei", "Saiha", "Champhai", "Kolasib"],
  "Nagaland": ["Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer"],
  "Sikkim": ["Gangtok", "Namchi", "Mangan", "Gyalshing", "Soreng"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"],
  "Tripura": ["Agartala", "Udaipur", "Dharmanagar", "Pratapgarh", "Kailashahar"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Varanasi"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Nainital", "Almora", "Pithoragarh"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri"],
  "Delhi": ["Central Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur"],
  "Ladakh": ["Leh", "Kargil"]
};

const PolicymakerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [policyData, setPolicyData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [districts, setDistricts] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState("monthly");

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    // Check if user has policymaker role
    if (user.role !== "policymaker") {
      navigate('/user/dashboard');
      return;
    }
    
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      // Fetch actual policy data from the backend
      const data = await getAllPolicyData();
      setPolicyData(data);
      setFilteredData(data);
    } catch (error) {
      console.error("Failed to fetch policy data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStateChange = (value: string) => {
    setState(value);
    setDistrict(""); // Reset district when state changes
    setDistricts(indianStatesAndDistricts[value as keyof typeof indianStatesAndDistricts] || []);
  };

  const handleFilter = () => {
    // Filter the data based on state/district
    let filtered = [...policyData];
    
    if (state) {
      // In a real implementation, we would filter by actual state
      // For now, we'll just show a message
      console.log(`Filtering by state: ${state}`);
    }
    
    if (district) {
      // In a real implementation, we would filter by actual district
      // For now, we'll just show a message
      console.log(`Filtering by district: ${district}`);
    }
    
    setFilteredData(filtered);
    
    // Show a message to the user
    alert(`Filtered data by State: ${state || 'All'}, District: ${district || 'All'}, Time Range: ${timeRange}`);
  };

  const handleExport = (format: string) => {
    // In a real implementation, this would export the data in the specified format
    // For now, we'll just show an alert
    alert(`Exporting ${filteredData.length} records as ${format}. In a real implementation, this would download a file.`);
  };

  // Prepare data for charts
  const consumptionData = policyData.map(item => ({
    region: item.region,
    "Olive Oil": item.consumption_data["olive oil"] || 0,
    "Coconut Oil": item.consumption_data["coconut oil"] || 0,
    "Sunflower Oil": item.consumption_data["sunflower oil"] || 0
  }));

  const reductionData = policyData.map(item => ({
    region: item.region,
    reduction: item.reduction_percentage
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-golden"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-16 pb-12">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Policymaker Dashboard</h1>
            <p className="text-muted-foreground">Analyze oil consumption trends and policy impact</p>
          </div>

          {/* Filters */}
          <Card className="mb-8 glass-golden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-golden" />
                Data Filters
              </CardTitle>
              <CardDescription>Filter policy data by location and time period</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Select value={state} onValueChange={handleStateChange}>
                    <SelectTrigger id="state" className="glass-golden">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(indianStatesAndDistricts).map((state) => (
                        <SelectItem key={state} value={state}>{state}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <Select value={district} onValueChange={setDistrict} disabled={!state}>
                    <SelectTrigger id="district" className="glass-golden">
                      <SelectValue placeholder="Select district" />
                    </SelectTrigger>
                    <SelectContent>
                      {districts.map((district) => (
                        <SelectItem key={district} value={district}>{district}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="time-range">Time Range</Label>
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger id="time-range" className="glass-golden">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="yearly">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-end">
                  <Button className="w-full" onClick={handleFilter}>
                    Apply Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { title: "Total Regions", value: policyData.length, icon: MapPin, change: "+12%", description: "from last month" },
              { title: "Avg. Reduction", value: "24%", icon: TrendingUp, change: "+5%", description: "from last quarter" },
              { title: "Top Performer", value: "Kerala", icon: Trophy, change: "85% reduction", description: "highest in state" },
              { title: "Data Coverage", value: "98%", icon: Eye, change: "+2%", description: "of districts covered" }
            ].map((metric, index) => {
              const Icon = metric.icon;
              return (
                <Card key={index} className="glass-golden hover-lift hover-glow-golden">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                    <Icon className="h-4 w-4 text-golden" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metric.value}</div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="text-golden">{metric.change}</span>
                      {metric.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Consumption Chart */}
            <Card className="glass-golden">
              <CardHeader>
                <CardTitle>Oil Consumption by Region</CardTitle>
                <CardDescription>Comparing different oil types across regions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={consumptionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="region" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))", 
                          borderColor: "hsl(var(--border))",
                          borderRadius: "var(--radius)",
                          color: "hsl(var(--foreground))"
                        }} 
                      />
                      <Legend />
                      <Bar dataKey="Olive Oil" fill="hsl(var(--primary))" />
                      <Bar dataKey="Coconut Oil" fill="hsl(var(--secondary))" />
                      <Bar dataKey="Sunflower Oil" fill="hsl(var(--accent))" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Reduction Chart */}
            <Card className="glass-golden">
              <CardHeader>
                <CardTitle>Oil Reduction Percentage</CardTitle>
                <CardDescription>Reduction achieved across different regions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={reductionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="region" stroke="hsl(var(--muted-foreground))" />
                      <YAxis stroke="hsl(var(--muted-foreground))" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))", 
                          borderColor: "hsl(var(--border))",
                          borderRadius: "var(--radius)",
                          color: "hsl(var(--foreground))"
                        }} 
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="reduction" 
                        stroke="hsl(var(--golden))" 
                        strokeWidth={2}
                        dot={{ r: 4, fill: "hsl(var(--golden))" }}
                        activeDot={{ r: 6, fill: "hsl(var(--golden))" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Data Table */}
          <Card className="mb-8 glass-golden">
            <CardHeader>
              <CardTitle>Regional Data</CardTitle>
              <CardDescription>Detailed oil consumption and reduction data by region</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Region</TableHead>
                    <TableHead>Consumption (ml)</TableHead>
                    <TableHead>Reduction %</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {policyData
                    .sort((a, b) => b.reduction_percentage - a.reduction_percentage)
                    .map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.region}</TableCell>
                        <TableCell>{item.consumption_data ? Object.values<number>(item.consumption_data).reduce((sum: number, value) => sum + Number(value || 0), 0).toLocaleString() : '0'}</TableCell>
                        <TableCell className="text-golden">{item.reduction_percentage}%</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.reduction_percentage > 15 
                              ? "bg-green-100 text-green-800" 
                              : item.reduction_percentage > 10 
                                ? "bg-yellow-100 text-yellow-800" 
                                : "bg-red-100 text-red-800"
                          }`}>
                            {item.reduction_percentage > 15 
                              ? "Excellent" 
                              : item.reduction_percentage > 10 
                                ? "Good" 
                                : "Needs Attention"}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Export Options */}
          <Card className="glass-golden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5 text-golden" />
                Export Data
              </CardTitle>
              <CardDescription>Download policy data for further analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button onClick={() => handleExport("CSV")} className="bg-golden hover:bg-golden/90">
                  Export as CSV
                </Button>
                <Button variant="outline" onClick={() => handleExport("PDF")} className="border-golden text-golden hover:bg-golden/10">
                  Export as PDF
                </Button>
                <Button variant="outline" onClick={() => handleExport("Excel")} className="border-golden text-golden hover:bg-golden/10">
                  Export as Excel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default PolicymakerDashboard;