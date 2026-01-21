// Simple test to verify frontend-backend connection
import { createUser } from "@/services/api";

export const testConnection = async () => {
  try {
    console.log("Testing frontend-backend connection...");
    
    // Test user creation
    const userData = {
      email: "frontendtest@example.com",
      full_name: "Frontend Test User",
      password: "testpassword123"
    };
    
    console.log("Creating user...");
    const user = await createUser(userData);
    console.log("✅ User created successfully:", user);
    
    return true;
  } catch (error) {
    console.error("❌ Connection test failed:", error);
    return false;
  }
};

// Run the test
testConnection().then(success => {
  if (success) {
    console.log("🎉 All tests passed! Frontend-backend connection is working.");
  } else {
    console.log("💥 Tests failed. Check the errors above.");
  }
});