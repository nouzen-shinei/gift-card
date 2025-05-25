import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';

const NotFound: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-error-100 mb-6">
          <AlertCircle className="h-8 w-8 text-error-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Gift Not Found</h1>
        <p className="text-gray-600 mb-6">
          Sorry, the gift you're looking for doesn't exist or may have already been claimed.
          Gift cards can only be viewed once for security.
        </p>
        
        <button
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors flex items-center justify-center mx-auto"
        >
          <Home className="mr-2 h-5 w-5" />
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default NotFound;