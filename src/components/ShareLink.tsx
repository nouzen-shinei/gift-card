import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGiftCard } from '../context/GiftCardContext';
import { 
  Share2, Copy, Check, Send, Mail, Calendar, 
  ArrowRight, AlertCircle
} from 'lucide-react';

const ShareLink: React.FC = () => {
  const navigate = useNavigate();
  const { state, resetCurrentGiftCard } = useGiftCard();
  const { currentGiftCard } = state;
  
  const [copied, setCopied] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState('');
  
  useEffect(() => {
    if (!currentGiftCard) {
      navigate('/');
    }
  }, [currentGiftCard, navigate]);
  
  if (!currentGiftCard) {
    return null;
  }
  
  const giftLink = `${window.location.origin}/gift/${currentGiftCard.id}`;
  
  const copyToClipboard = () => {
    navigator.clipboard.writeText(giftLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const sendEmail = () => {
    if (!currentGiftCard.recipient.email) {
      setEmailError('No recipient email provided. Please share the link manually.');
      return;
    }
    
    // In a real application, this would make an API call to send the email
    // For this demonstration, we'll simulate email sending with a timeout
    setTimeout(() => {
      setEmailSent(true);
      setTimeout(() => setEmailSent(false), 3000);
    }, 1000);
    
    setEmailError('');
  };
  
  const createNewGiftCard = () => {
    resetCurrentGiftCard();
    navigate('/');
  };
  
  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-lg">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success-100 mb-4">
          <Check className="h-8 w-8 text-success-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800">Your gift is ready to share!</h1>
        <p className="text-gray-600 mt-2">
          Send this secure link to {currentGiftCard.recipient.name}
        </p>
      </div>
      
      <div className="space-y-6">
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <div className="flex justify-between items-center">
            <div className="font-medium text-gray-700 truncate flex-1 mr-2">
              {giftLink}
            </div>
            <button
              onClick={copyToClipboard}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors flex items-center text-sm"
            >
              {copied ? (
                <><Check className="h-4 w-4 mr-2" /> Copied</>
              ) : (
                <><Copy className="h-4 w-4 mr-2" /> Copy Link</>
              )}
            </button>
          </div>
        </div>
        
        <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
          <button
            onClick={sendEmail}
            disabled={!currentGiftCard.recipient.email || emailSent}
            className={`flex-1 px-4 py-3 rounded-md flex items-center justify-center text-sm font-medium transition-colors ${
              !currentGiftCard.recipient.email
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : emailSent
                ? 'bg-success-500 text-white'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            {emailSent ? (
              <><Check className="h-4 w-4 mr-2" /> Email Sent</>
            ) : (
              <><Mail className="h-4 w-4 mr-2" /> Send via Email</>
            )}
          </button>
          
          <button
            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`I sent you a gift card! Open it here: ${giftLink}`)}`)}
            className="flex-1 px-4 py-3 bg-success-600 text-white rounded-md hover:bg-success-700 focus:outline-none focus:ring-2 focus:ring-success-500 focus:ring-offset-2 transition-colors flex items-center justify-center text-sm font-medium"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share via WhatsApp
          </button>
        </div>
        
        {emailError && (
          <div className="text-error-600 text-sm flex items-center">
            <AlertCircle className="h-4 w-4 mr-1" />
            {emailError}
          </div>
        )}
        
        {currentGiftCard.scheduledFor && (
          <div className="bg-primary-50 p-4 rounded-lg border border-primary-200 mt-4">
            <div className="flex items-center text-primary-800">
              <Calendar className="h-5 w-5 mr-2 text-primary-600" />
              <div>
                <span className="font-medium">Scheduled Delivery</span>
                <p className="text-sm text-primary-700">
                  This gift will be delivered on {new Date(currentGiftCard.scheduledFor).toLocaleDateString()} at {new Date(currentGiftCard.scheduledFor).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="border-t border-gray-200 pt-6 mt-6">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate(`/gift/${currentGiftCard.id}`)}
              className="text-primary-600 hover:text-primary-800 flex items-center text-sm font-medium"
            >
              Preview Gift
            </button>
            
            <button
              onClick={createNewGiftCard}
              className="px-4 py-2 text-primary-600 hover:text-primary-800 flex items-center text-sm font-medium"
            >
              Create Another Gift
              <ArrowRight className="ml-1 h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareLink;