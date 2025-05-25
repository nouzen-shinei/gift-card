import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Shield, Sparkles, Share2, Calendar, Mail } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-primary-50">
      {/* Hero Section */}
      <div className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="animate-bounce-slow mb-8 inline-block">
          <Gift className="h-16 w-16 text-primary-600 mx-auto" />
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
          <span className="block">Give Your Unused Gift Cards</span>
          <span className="block text-primary-600">A Second Life</span>
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-gray-500 mb-10">
          Transform forgotten gift cards into memorable digital gifts with personalized unwrapping experiences
        </p>
        <div>
          <button 
            onClick={() => navigate('/create')}
            className="px-8 py-4 bg-primary-600 text-white rounded-lg shadow-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors text-lg font-medium"
          >
            Create Your Gift
          </button>
        </div>
      </div>
      
      {/* Features Section */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-4">How ReGift Works</h2>
          <p className="max-w-2xl mx-auto text-xl text-gray-500">
            Turn unused gift cards into thoughtful presents in three simple steps
          </p>
        </div>
        
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            {
              icon: <Gift className="h-8 w-8 text-primary-600" />,
              title: "Enter Gift Card Details",
              description: "Input your unused gift card information securely, whether it's a physical card or digital code."
            },
            {
              icon: <Sparkles className="h-8 w-8 text-primary-600" />,
              title: "Personalize Your Gift",
              description: "Add a custom message, choose a theme, and select animations to create a special moment."
            },
            {
              icon: <Share2 className="h-8 w-8 text-primary-600" />,
              title: "Share With Anyone",
              description: "Generate a unique link to share with your recipient through email, text, or social media."
            }
          ].map((feature, index) => (
            <div key={index} className="bg-white rounded-xl shadow-md p-6 transition-transform hover:scale-105">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-primary-100 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-500">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
      
      {/* Benefits Section */}
      <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-primary-50 rounded-3xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Premium Features</h2>
          <p className="max-w-2xl mx-auto text-xl text-gray-500">
            Everything you need for a secure and delightful gifting experience
          </p>
        </div>
        
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: <Shield className="h-6 w-6 text-primary-600" />,
              title: "Bank-Level Security",
              description: "One-time viewing, optional password protection, and automatic expiration for unused links."
            },
            {
              icon: <Sparkles className="h-6 w-6 text-primary-600" />,
              title: "Delightful Animations",
              description: "Choose from various unwrapping animations to create a memorable moment."
            },
            {
              icon: <Calendar className="h-6 w-6 text-primary-600" />,
              title: "Scheduled Delivery",
              description: "Schedule your gift to be delivered at the perfect moment, like birthdays or holidays."
            },
            {
              icon: <Mail className="h-6 w-6 text-primary-600" />,
              title: "Email Notifications",
              description: "Get notified when your recipient opens their gift."
            },
            {
              icon: <Gift className="h-6 w-6 text-primary-600" />,
              title: "Multiple Themes",
              description: "Customize your gift's appearance with various themes for any occasion."
            },
            {
              icon: <Share2 className="h-6 w-6 text-primary-600" />,
              title: "Easy Sharing",
              description: "Share your gift via email, social media, or messaging apps with a single click."
            }
          ].map((feature, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 flex">
              <div className="flex-shrink-0 mr-4">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-100">
                  {feature.icon}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <button 
            onClick={() => navigate('/create')}
            className="px-8 py-3 bg-primary-600 text-white rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors text-lg font-medium"
          >
            Create Your First Gift
          </button>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="mt-24 bg-white py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center mb-8">
            <Gift className="h-8 w-8 text-primary-600" />
          </div>
          <p className="text-gray-500 mb-6">
            ReGift - Give your unused gift cards a second life
          </p>
          <div className="text-sm text-gray-400">
            © 2025 ReGift. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;