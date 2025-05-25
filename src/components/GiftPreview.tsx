import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import { useGiftCard } from '../context/GiftCardContext';
import { Gift, Copy, Lock, Check, Eye, Calendar } from 'lucide-react';

const GiftPreview: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { state, markAsViewed } = useGiftCard();
  const giftCard = state.currentGiftCard;
  
  const [unwrapped, setUnwrapped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });
  
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  useEffect(() => {
    if (!giftCard && id) {
      // If refreshing the page, try to load from localStorage
      const savedGiftCards = localStorage.getItem('giftCards');
      if (savedGiftCards) {
        const parsedGiftCards = JSON.parse(savedGiftCards);
        const card = parsedGiftCards.find((card: any) => card.id === id);
        if (!card) {
          navigate('/not-found');
        }
      } else {
        navigate('/not-found');
      }
    }
  }, [giftCard, id, navigate]);
  
  if (!giftCard) {
    return <div className="p-8 text-center">Loading gift...</div>;
  }
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleUnwrap = () => {
    if (giftCard.password && !unwrapped) {
      if (password !== giftCard.password) {
        setPasswordError('Incorrect password. Please try again.');
        return;
      }
    }
    
    setUnwrapped(true);
    if (giftCard.mediaOptions.animation === 'confetti') {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
    
    // Mark as viewed only after unwrapping
    if (!giftCard.viewed) {
      markAsViewed(giftCard.id);
    }
  };
  
  const getThemeStyles = () => {
    switch(giftCard.mediaOptions.theme) {
      case 'birthday':
        return {
          bgColor: 'bg-gradient-to-r from-accent-100 to-accent-200',
          textColor: 'text-accent-800',
          wrapperClass: 'border-accent-300'
        };
      case 'holiday':
        return {
          bgColor: 'bg-gradient-to-r from-success-100 to-success-200',
          textColor: 'text-success-800',
          wrapperClass: 'border-success-300'
        };
      case 'congratulations':
        return {
          bgColor: 'bg-gradient-to-r from-secondary-100 to-secondary-200',
          textColor: 'text-secondary-800',
          wrapperClass: 'border-secondary-300'
        };
      default:
        return {
          bgColor: 'bg-gradient-to-r from-primary-100 to-primary-200',
          textColor: 'text-primary-800',
          wrapperClass: 'border-primary-300'
        };
    }
  };
  
  const themeStyles = getThemeStyles();

  return (
    <div className={`min-h-screen ${themeStyles.bgColor} flex items-center justify-center p-4`}>
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={500}
        />
      )}
      
      <div className={`max-w-2xl w-full bg-white rounded-xl shadow-xl overflow-hidden border-4 ${themeStyles.wrapperClass}`}>
        {unwrapped ? (
          <div className="p-8">
            <div className="text-center mb-8">
              <h1 className={`text-3xl font-bold ${themeStyles.textColor}`}>
                You've received a gift from {giftCard.sender.name}!
              </h1>
              <p className="mt-2 text-gray-600">{giftCard.message}</p>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                  <Gift className="mr-2 h-5 w-5 text-primary-500" />
                  {giftCard.store} Gift Card
                </h2>
                {giftCard.balance && (
                  <span className="text-lg font-bold text-success-600">{giftCard.balance}</span>
                )}
              </div>
              
              <div className="space-y-4">
                {giftCard.type === 'physical' ? (
                  <>
                    {giftCard.cardNumber && (
                      <div>
                        <div className="flex justify-between items-center">
                          <label className="block text-sm font-medium text-gray-700">Card Number</label>
                          <button 
                            onClick={() => copyToClipboard(giftCard.cardNumber || '')}
                            className="text-primary-600 hover:text-primary-800 text-sm flex items-center"
                          >
                            {copied ? (
                              <><Check className="h-4 w-4 mr-1" /> Copied</>
                            ) : (
                              <><Copy className="h-4 w-4 mr-1" /> Copy</>
                            )}
                          </button>
                        </div>
                        <div className="mt-1 p-3 bg-gray-100 rounded font-mono text-lg tracking-wide">
                          {giftCard.cardNumber}
                        </div>
                      </div>
                    )}
                    
                    {giftCard.pin && (
                      <div>
                        <div className="flex justify-between items-center">
                          <label className="block text-sm font-medium text-gray-700">PIN</label>
                          <button 
                            onClick={() => copyToClipboard(giftCard.pin || '')}
                            className="text-primary-600 hover:text-primary-800 text-sm flex items-center"
                          >
                            {copied ? (
                              <><Check className="h-4 w-4 mr-1" /> Copied</>
                            ) : (
                              <><Copy className="h-4 w-4 mr-1" /> Copy</>
                            )}
                          </button>
                        </div>
                        <div className="mt-1 p-3 bg-gray-100 rounded font-mono text-lg tracking-wide">
                          {giftCard.pin}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div>
                    <div className="flex justify-between items-center">
                      <label className="block text-sm font-medium text-gray-700">Gift Card Code</label>
                      <button 
                        onClick={() => copyToClipboard(giftCard.code || '')}
                        className="text-primary-600 hover:text-primary-800 text-sm flex items-center"
                      >
                        {copied ? (
                          <><Check className="h-4 w-4 mr-1" /> Copied</>
                        ) : (
                          <><Copy className="h-4 w-4 mr-1" /> Copy</>
                        )}
                      </button>
                    </div>
                    <div className="mt-1 p-3 bg-gray-100 rounded font-mono text-lg tracking-wide break-all">
                      {giftCard.code}
                    </div>
                  </div>
                )}
                
                {giftCard.redeemLink && (
                  <div className="mt-4">
                    <a 
                      href={giftCard.redeemLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 transition-colors"
                    >
                      Redeem Gift Card
                    </a>
                  </div>
                )}
              </div>
              
              <div className="mt-6 text-sm text-gray-500 flex items-center">
                <Eye className="h-4 w-4 mr-1 text-gray-400" />
                This gift card information can only be viewed once.
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-gray-600 mb-4">
                Want to regift a card of your own? Create one now!
              </p>
              <button
                onClick={() => navigate('/')}
                className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              >
                Create Your Own
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="mb-8">
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${themeStyles.bgColor}`}>
                <Gift className="h-10 w-10 text-primary-600" />
              </div>
              <h1 className="text-3xl font-bold mt-4 text-gray-800">
                You've received a gift from {giftCard.sender.name}!
              </h1>
              <p className="mt-2 text-gray-600">Click to unwrap your gift card</p>
            </div>
            
            {giftCard.password ? (
              <div className="max-w-md mx-auto mb-6">
                <div className="flex items-center mb-3">
                  <Lock className="h-5 w-5 text-gray-500 mr-2" />
                  <span className="text-gray-700">This gift is password protected</span>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 p-2 border mb-2"
                  placeholder="Enter password"
                />
                {passwordError && <p className="text-error-600 text-sm mt-1">{passwordError}</p>}
              </div>
            ) : null}
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative mx-auto"
            >
              <button
                onClick={handleUnwrap}
                className="relative px-8 py-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors shadow-lg font-medium text-lg"
              >
                Unwrap Your Gift
              </button>
            </motion.div>
            
            {giftCard.scheduledFor && (
              <div className="mt-6 text-sm text-gray-600 flex items-center justify-center">
                <Calendar className="h-4 w-4 mr-1" />
                This gift was scheduled for {new Date(giftCard.scheduledFor).toLocaleDateString()} at {new Date(giftCard.scheduledFor).toLocaleTimeString()}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GiftPreview;