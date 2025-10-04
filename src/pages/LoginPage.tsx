import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner@2.0.3';
import { Mail, Phone, Package } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { sendOTP, login, loginWithPhone } = useAuth();

  const [emailTab, setEmailTab] = useState({
    email: '',
    otp: '',
    otpSent: false,
  });

  const [phoneTab, setPhoneTab] = useState({
    phone: '',
    otp: '',
    otpSent: false,
  });

  const handleSendEmailOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTab.email) {
      toast.error('Please enter your email');
      return;
    }

    const success = await sendOTP(emailTab.email);
    if (success) {
      setEmailTab({ ...emailTab, otpSent: true });
      toast.success('OTP sent to your email!');
    }
  };

  const handleSendPhoneOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneTab.phone) {
      toast.error('Please enter your phone number');
      return;
    }

    const success = await sendOTP(phoneTab.phone);
    if (success) {
      setPhoneTab({ ...phoneTab, otpSent: true });
      toast.success('OTP sent to your phone!');
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTab.otp) {
      toast.error('Please enter the OTP');
      return;
    }

    const success = await login(emailTab.email, emailTab.otp);
    if (success) {
      toast.success('Login successful!');
      navigate('/');
    } else {
      toast.error('Invalid OTP. Please try again.');
    }
  };

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneTab.otp) {
      toast.error('Please enter the OTP');
      return;
    }

    const success = await loginWithPhone(phoneTab.phone, phoneTab.otp);
    if (success) {
      toast.success('Login successful!');
      navigate('/');
    } else {
      toast.error('Invalid OTP. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-lg inline-block mb-4">
            <Package className="h-8 w-8" />
          </div>
          <h1 className="text-2xl mb-2">Welcome to ShopEase</h1>
          <p className="text-gray-600">Login to continue shopping</p>
        </div>

        <Tabs defaultValue="email">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="email">
              <Mail className="h-4 w-4 mr-2" />
              Email
            </TabsTrigger>
            <TabsTrigger value="phone">
              <Phone className="h-4 w-4 mr-2" />
              Phone
            </TabsTrigger>
          </TabsList>

          {/* Email Login */}
          <TabsContent value="email">
            {!emailTab.otpSent ? (
              <form onSubmit={handleSendEmailOTP}>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={emailTab.email}
                      onChange={(e) => setEmailTab({ ...emailTab, email: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Send OTP
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleEmailLogin}>
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                    OTP sent to {emailTab.email}
                  </div>
                  <div>
                    <Label htmlFor="email-otp">Enter OTP</Label>
                    <Input
                      id="email-otp"
                      type="text"
                      placeholder="123456"
                      maxLength={6}
                      value={emailTab.otp}
                      onChange={(e) => setEmailTab({ ...emailTab, otp: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Verify & Login
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => setEmailTab({ email: '', otp: '', otpSent: false })}
                  >
                    Change Email
                  </Button>
                </div>
              </form>
            )}
          </TabsContent>

          {/* Phone Login */}
          <TabsContent value="phone">
            {!phoneTab.otpSent ? (
              <form onSubmit={handleSendPhoneOTP}>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1234567890"
                      value={phoneTab.phone}
                      onChange={(e) => setPhoneTab({ ...phoneTab, phone: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Send OTP
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handlePhoneLogin}>
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                    OTP sent to {phoneTab.phone}
                  </div>
                  <div>
                    <Label htmlFor="phone-otp">Enter OTP</Label>
                    <Input
                      id="phone-otp"
                      type="text"
                      placeholder="123456"
                      maxLength={6}
                      value={phoneTab.otp}
                      onChange={(e) => setPhoneTab({ ...phoneTab, otp: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Verify & Login
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => setPhoneTab({ phone: '', otp: '', otpSent: false })}
                  >
                    Change Phone
                  </Button>
                </div>
              </form>
            )}
          </TabsContent>
        </Tabs>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 mb-2">Demo Credentials:</p>
          <p className="text-xs text-gray-600">Email: admin@shopease.com (for admin access)</p>
          <p className="text-xs text-gray-600">Phone: +1234567890 (for admin access)</p>
          <p className="text-xs text-gray-600 mt-2">Note: The OTP will be displayed in an alert (simulated)</p>
        </div>

        <div className="mt-6 text-center">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
          >
            Continue as Guest
          </Button>
        </div>
      </Card>
    </div>
  );
}
