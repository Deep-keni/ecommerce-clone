import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useShopping } from '../contexts/ShoppingContext';
import Header from '../components/Header';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner@2.0.3';
import { Lock, Package, TrendingUp, Users, DollarSign, ShoppingBag } from 'lucide-react';

const ADMIN_PASSWORD = 'admin123'; // In production, this would be securely hashed and stored

export default function AdminPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, products } = useShopping();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [filteredOrders, setFilteredOrders] = useState(orders);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!user || !user.isAdmin) {
      toast.error('Access denied');
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter((o) => o.status === statusFilter));
    }
  }, [orders, statusFilter]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      toast.success('Access granted');
    } else {
      toast.error('Incorrect password');
    }
  };

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    // In production, this would update the order in the database
    toast.success(`Order ${orderId} status updated to ${newStatus}`);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-lg inline-block mb-4">
              <Lock className="h-8 w-8" />
            </div>
            <h1 className="text-2xl mb-2">Admin Access</h1>
            <p className="text-gray-600">Enter password to continue</p>
          </div>

          <form onSubmit={handlePasswordSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Access Admin Panel
              </Button>
            </div>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600">Demo password: admin123</p>
          </div>

          <div className="mt-4 text-center">
            <Button variant="ghost" onClick={() => navigate('/')}>
              Back to Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Calculate statistics
  const totalRevenue = orders.reduce((sum, order) => sum + order.total + order.deliveryFee, 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const totalOrders = orders.length;
  const totalProducts = products.length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl">Admin Dashboard</h1>
          <Badge className="bg-gradient-to-r from-blue-600 to-purple-600">
            Admin Panel
          </Badge>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Total Revenue</span>
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-3xl">${totalRevenue.toFixed(2)}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Total Orders</span>
              <ShoppingBag className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-3xl">{totalOrders}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Pending Orders</span>
              <TrendingUp className="h-5 w-5 text-orange-600" />
            </div>
            <p className="text-3xl">{pendingOrders}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Total Products</span>
              <Package className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-3xl">{totalProducts}</p>
          </Card>
        </div>

        {/* Orders Management */}
        <Card className="p-6">
          <Tabs defaultValue="orders">
            <TabsList>
              <TabsTrigger value="orders">Orders Management</TabsTrigger>
              <TabsTrigger value="products">Products Overview</TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="mt-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl">All Orders ({filteredOrders.length})</h2>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Orders</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p>No orders found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="mb-1">Order #{order.id}</h3>
                          <p className="text-sm text-gray-600">
                            Customer: {order.userName} ({order.userEmail})
                          </p>
                          <p className="text-sm text-gray-600">
                            Date: {new Date(order.orderDate).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge
                          className={
                            order.status === 'pending'
                              ? 'bg-yellow-500'
                              : order.status === 'processing'
                              ? 'bg-blue-500'
                              : order.status === 'shipped'
                              ? 'bg-purple-500'
                              : 'bg-green-500'
                          }
                        >
                          {order.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Shipping Address:</p>
                          <p className="text-sm">
                            {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                            {order.shippingAddress.state} {order.shippingAddress.zipCode}
                          </p>
                          <p className="text-sm">Phone: {order.shippingAddress.phone}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Order Details:</p>
                          <p className="text-sm">Items: {order.items.length}</p>
                          <p className="text-sm">
                            Total: ${(order.total + order.deliveryFee).toFixed(2)}
                          </p>
                          <p className="text-sm">
                            Estimated Delivery:{' '}
                            {new Date(order.estimatedDelivery).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <p className="text-sm mb-2">Update Status:</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateOrderStatus(order.id, 'processing')}
                          >
                            Processing
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateOrderStatus(order.id, 'shipped')}
                          >
                            Shipped
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateOrderStatus(order.id, 'delivered')}
                          >
                            Delivered
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="products" className="mt-6">
              <h2 className="text-xl mb-4">Products Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(
                  products.reduce((acc, product) => {
                    acc[product.category] = (acc[product.category] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                ).map(([category, count]) => (
                  <Card key={category} className="p-4">
                    <h3 className="mb-2">{category}</h3>
                    <p className="text-2xl">{count} products</p>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}
