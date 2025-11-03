import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { Car, Users, Leaf } from "lucide-react";

export default function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  const [registerData, setRegisterData] = useState({
    email: "",
    password: "",
    name: "",
    college_id: "",
    gender: "Male",
    branch: "",
    year: "1st Year",
    phone: ""
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axiosInstance.post("/auth/login", loginData);
      toast.success("Login successful!");
      onLogin(response.data.user);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axiosInstance.post("/auth/register", registerData);
      toast.success("Registration successful!");
      onLogin(response.data);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Hero */}
        <div className="space-y-8 fade-in">
          <div className="space-y-4">
            <div className="inline-block">
              <div className="flex items-center space-x-3 bg-white/80 backdrop-blur-md px-6 py-3 rounded-full shadow-lg">
                <Car className="w-8 h-8 text-emerald-600" />
                <h1 className="text-3xl font-bold text-gray-800">CampusLift</h1>
              </div>
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-800 leading-tight">
              Smart Campus<br />Ride Sharing
            </h2>
            <p className="text-lg text-gray-600 max-w-md">
              Connect with verified college members, share rides, reduce costs, and make your daily commute sustainable.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 smooth-transition">
              <Users className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-800 mb-1">Verified Users</h3>
              <p className="text-sm text-gray-600">College email authentication</p>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 smooth-transition">
              <Car className="w-10 h-10 text-teal-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-800 mb-1">Smart Matching</h3>
              <p className="text-sm text-gray-600">Route & time based pooling</p>
            </div>
            <div className="glass-card rounded-2xl p-6 text-center hover:scale-105 smooth-transition">
              <Leaf className="w-10 h-10 text-cyan-600 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-800 mb-1">Eco Friendly</h3>
              <p className="text-sm text-gray-600">Track your carbon savings</p>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Forms */}
        <div className="glass-card rounded-3xl shadow-2xl slide-in-right">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login" data-testid="login-tab">Login</TabsTrigger>
              <TabsTrigger value="register" data-testid="register-tab">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Card className="border-0 shadow-none">
                <CardHeader>
                  <CardTitle>Welcome Back</CardTitle>
                  <CardDescription>Login with your college email</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <Input
                        id="login-email"
                        data-testid="login-email-input"
                        type="email"
                        placeholder="student@college.edu"
                        value={loginData.email}
                        onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <Input
                        id="login-password"
                        data-testid="login-password-input"
                        type="password"
                        value={loginData.password}
                        onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                        required
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                      disabled={isLoading}
                      data-testid="login-submit-btn"
                    >
                      {isLoading ? "Logging in..." : "Login"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="register">
              <Card className="border-0 shadow-none">
                <CardHeader>
                  <CardTitle>Create Account</CardTitle>
                  <CardDescription>Register with your college email</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          data-testid="register-name-input"
                          value={registerData.name}
                          onChange={(e) => setRegisterData({...registerData, name: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="college_id">College ID</Label>
                        <Input
                          id="college_id"
                          data-testid="register-college-id-input"
                          value={registerData.college_id}
                          onChange={(e) => setRegisterData({...registerData, college_id: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">College Email</Label>
                      <Input
                        id="email"
                        data-testid="register-email-input"
                        type="email"
                        placeholder="student@college.edu"
                        value={registerData.email}
                        onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        data-testid="register-password-input"
                        type="password"
                        value={registerData.password}
                        onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="gender">Gender</Label>
                        <Select
                          value={registerData.gender}
                          onValueChange={(value) => setRegisterData({...registerData, gender: value})}
                        >
                          <SelectTrigger data-testid="register-gender-select">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="year">Year</Label>
                        <Select
                          value={registerData.year}
                          onValueChange={(value) => setRegisterData({...registerData, year: value})}
                        >
                          <SelectTrigger data-testid="register-year-select">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1st Year">1st Year</SelectItem>
                            <SelectItem value="2nd Year">2nd Year</SelectItem>
                            <SelectItem value="3rd Year">3rd Year</SelectItem>
                            <SelectItem value="4th Year">4th Year</SelectItem>
                            <SelectItem value="Faculty">Faculty</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="branch">Branch</Label>
                        <Input
                          id="branch"
                          data-testid="register-branch-input"
                          placeholder="CSE, ECE, etc."
                          value={registerData.branch}
                          onChange={(e) => setRegisterData({...registerData, branch: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          data-testid="register-phone-input"
                          type="tel"
                          value={registerData.phone}
                          onChange={(e) => setRegisterData({...registerData, phone: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                      disabled={isLoading}
                      data-testid="register-submit-btn"
                    >
                      {isLoading ? "Registering..." : "Register"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}