import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  MessageCircle, 
  User,
  Package,
  Users,
  Building2,
  ArrowRight
} from 'lucide-react';

// Header Component (matching dashboard design)
function Header() {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      {/* Left side - Company branding */}
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <h1 className="text-xl font-semibold text-gray-900">Astute</h1>
      </div>

      {/* Right side - User actions */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
        </Button>
        <Button variant="ghost" size="sm">
          <MessageCircle className="h-5 w-5" />
        </Button>
        <div className="flex items-center space-x-2 pl-4 border-l border-gray-200">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <User className="h-4 w-4 text-gray-600" />
          </div>
          <span className="text-sm font-medium text-gray-700">John Doe</span>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="mx-auto max-w-7xl px-6 py-12">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to Astute Parts Management
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Your comprehensive solution for managing CTL parts, assemblies, and bill of materials. 
            Built with modern technology for efficient inventory management.
          </p>
        </div>

        {/* Quick Access Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-l-blue-500">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Package className="h-8 w-8 text-blue-600" />
                <div>
                  <CardTitle className="text-xl">Parts Master</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Search, filter, and explore CTL & Assembly parts
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                Access the complete parts database with advanced search capabilities, 
                expandable assembly BOMs, and real-time inventory tracking.
              </p>
              <Button 
                onClick={() => navigate('/dashboard?section=parts')} 
                className="w-full"
              >
                Open Parts Master
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-l-green-500">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Users className="h-8 w-8 text-green-600" />
                <div>
                  <CardTitle className="text-xl">User Management</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Manage users, roles, and permissions
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                Configure user access, manage roles and permissions, and monitor 
                user activity across the platform.
              </p>
              <Button 
                onClick={() => navigate('/dashboard?section=users')} 
                variant="outline"
                className="w-full"
              >
                Open User Management
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Feature Highlights */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Features</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="tech">Technology</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="space-y-4">
                <h3 className="text-lg font-medium">System Overview</h3>
                <p className="text-gray-700">
                  This platform provides comprehensive parts management capabilities with 
                  real-time search, advanced filtering, and expandable bill of materials (BOM) views. 
                  Built for efficiency and scalability.
                </p>
                <div className="grid md:grid-cols-2 gap-4 mt-6">
                  <div className="flex gap-2">
                    <Button onClick={() => navigate('/dashboard')} className="flex-1">
                      Go to Dashboard
                    </Button>
                    <Button onClick={() => navigate('/health')} variant="outline">
                      Health Check
                    </Button>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="features" className="space-y-4">
                <h3 className="text-lg font-medium">Key Features</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• Real-time parts search and filtering</li>
                  <li>• Expandable assembly bill of materials (BOM)</li>
                  <li>• Advanced pagination and sorting</li>
                  <li>• URL-based state management for shareable links</li>
                  <li>• Debounced search for optimal performance</li>
                  <li>• Comprehensive error handling with toast notifications</li>
                  <li>• Responsive design for all screen sizes</li>
                  <li>• Mock data toggle for development</li>
                </ul>
              </TabsContent>
              <TabsContent value="tech" className="space-y-4">
                <h3 className="text-lg font-medium">Technology Stack</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Frontend</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• React 19 with TypeScript</li>
                      <li>• Vite for build tooling</li>
                      <li>• Tailwind CSS for styling</li>
                      <li>• shadcn/ui component library</li>
                      <li>• React Query for data management</li>
                      <li>• React Router for navigation</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Backend Integration</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• RESTful API with JSON responses</li>
                      <li>• Comprehensive error handling</li>
                      <li>• CORS-enabled for cross-origin requests</li>
                      <li>• Authentication ready (Bearer tokens)</li>
                      <li>• Retry logic with exponential backoff</li>
                      <li>• Health monitoring endpoints</li>
                    </ul>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
