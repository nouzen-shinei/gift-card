import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { GiftCard } from '../types';
import { useGiftCard } from '../context/GiftCardContext';
import { 
  Gift, Store, CreditCard, Key, Mail, MessageSquare, Calendar, 
  Shield, Image, ExternalLink, AlertCircle
} from 'lucide-react';

const GiftCardForm: React.FC = () => {
  const navigate = useNavigate();
  const { createGiftCard } = useGiftCard();
  
  const [formStep, setFormStep] = useState(1);
  const [formData, setFormData] = useState<Partial<GiftCard>>({
    type: 'physical',
    store: '',
    sender: {
      name: '',
      email: '',
    },
    recipient: {
      name: '',
      email: '',
    },
    message: '',
    mediaOptions: {
      theme: 'default',
      animation: 'confetti',
    },
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passwordProtect, setPasswordProtect] = useState(false);
  const [skipEmail, setSkipEmail] = useState(false);
  const [scheduleDelivery, setScheduleDelivery] = useState(false);
  
  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.store?.trim()) {
      newErrors.store = 'Store name is required';
    }
    
    if (formData.type === 'physical') {
      if (!formData.cardNumber?.trim()) {
        newErrors.cardNumber = 'Card number is required';
      }
    } else {
      if (!formData.code?.trim()) {
        newErrors.code = 'Gift card code is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.sender?.name?.trim()) {
      newErrors['sender.name'] = 'Your name is required';
    }
    if (!formData.sender?.email?.trim()) {
      newErrors['sender.email'] = 'Your email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.sender.email)) {
      newErrors['sender.email'] = 'Please enter a valid email address';
    }
    
    if (!formData.recipient?.name?.trim()) {
      newErrors['recipient.name'] = "Recipient's name is required";
    }
    if (!skipEmail && (!formData.recipient?.email?.trim() || !/\S+@\S+\.\S+/.test(formData.recipient.email))) {
      newErrors['recipient.email'] = 'Please enter a valid recipient email address';
    }
    
    if (!formData.message?.trim()) {
      newErrors.message = 'Please add a personal message';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const validateStep3 = () => {
    const newErrors: Record<string, string> = {};
    
    if (passwordProtect && !formData.password?.trim()) {
      newErrors.password = 'Password is required when password protection is enabled';
    }
    
    if (scheduleDelivery && !formData.scheduledFor) {
      newErrors.scheduledFor = 'Please select a delivery date and time';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof typeof prev] as object),
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error for the field being changed
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  
  const handleThemeChange = (theme: 'default' | 'birthday' | 'holiday' | 'congratulations') => {
    setFormData(prev => ({
      ...prev,
      mediaOptions: {
        ...prev.mediaOptions!,
        theme
      }
    }));
  };
  
  const handleAnimationChange = (animation: 'confetti' | 'fireworks' | 'none') => {
    setFormData(prev => ({
      ...prev,
      mediaOptions: {
        ...prev.mediaOptions!,
        animation
      }
    }));
  };
  
  const handleDateChange = (date: Date | null) => {
    if (date) {
      setFormData(prev => ({
        ...prev,
        scheduledFor: date
      }));
      if (errors.scheduledFor) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.scheduledFor;
          return newErrors;
        });
      }
    }
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep3()) {
      return;
    }
    
    // If skipping email collection, remove recipient email
    const finalData = skipEmail 
      ? { ...formData, recipient: { ...formData.recipient!, email: '' } }
      : formData;
      
    // Add expiration date (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    createGiftCard({
      ...finalData as Omit<GiftCard, 'id' | 'viewed' | 'createdAt'>,
      expiresAt
    });
    
    navigate('/preview');
  };
  
  const nextStep = () => {
    let isValid = false;
    
    switch (formStep) {
      case 1:
        isValid = validateStep1();
        break;
      case 2:
        isValid = validateStep2();
        break;
      default:
        isValid = false;
    }
    
    if (isValid) {
      setFormStep(prev => prev + 1);
      setErrors({});
    }
  };
  
  const prevStep = () => {
    setFormStep(prev => prev - 1);
    setErrors({});
  };
  
  const renderError = (fieldName: string) => {
    if (errors[fieldName]) {
      return (
        <div className="text-error-600 text-sm mt-1 flex items-center">
          <AlertCircle className="h-4 w-4 mr-1" />
          {errors[fieldName]}
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow-lg">
      <div className="mb-8">
        <div className="flex items-center justify-center">
          <div className="flex items-center w-full max-w-2xl">
            {[1, 2, 3].map((step) => (
              <React.Fragment key={step}>
                <div
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    step <= formStep
                      ? 'bg-primary-600 border-primary-600 text-white'
                      : 'bg-white border-gray-300 text-gray-500'
                  }`}
                >
                  {step}
                </div>
                {step < 3 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      step < formStep ? 'bg-primary-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="mt-4 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            {formStep === 1 && 'Gift Card Details'}
            {formStep === 2 && 'Recipient Information'}
            {formStep === 3 && 'Customize Experience'}
          </h2>
          <p className="text-gray-600 mt-2">
            {formStep === 1 && 'Enter the gift card information you want to regift'}
            {formStep === 2 && 'Who is receiving this gift?'}
            {formStep === 3 && 'Make it special with a personal touch'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {formStep === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Card Type</label>
              <div className="mt-1 grid grid-cols-2 gap-3">
                <div 
                  className={`border p-4 rounded-lg text-center cursor-pointer transition-colors ${
                    formData.type === 'physical' 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-300 hover:border-primary-300'
                  }`}
                  onClick={() => setFormData(prev => ({ ...prev, type: 'physical' }))}
                >
                  <CreditCard className="mx-auto h-8 w-8 text-primary-500" />
                  <div className="mt-2 font-medium">Physical Card</div>
                  <div className="text-xs text-gray-500">Card with number & PIN</div>
                </div>
                <div 
                  className={`border p-4 rounded-lg text-center cursor-pointer transition-colors ${
                    formData.type === 'digital' 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-300 hover:border-primary-300'
                  }`}
                  onClick={() => setFormData(prev => ({ ...prev, type: 'digital' }))}
                >
                  <Gift className="mx-auto h-8 w-8 text-primary-500" />
                  <div className="mt-2 font-medium">Digital Code</div>
                  <div className="text-xs text-gray-500">E-gift card with code only</div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label htmlFor="store" className="flex items-center text-sm font-medium text-gray-700">
                  <Store className="mr-2 h-4 w-4" />
                  Store/Brand
                </label>
                <input
                  type="text"
                  id="store"
                  name="store"
                  value={formData.store || ''}
                  onChange={handleChange}
                  className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                    errors.store ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                  }`}
                  placeholder="e.g., Amazon, Starbucks, Target"
                />
                {renderError('store')}
              </div>

              {formData.type === 'physical' ? (
                <>
                  <div>
                    <label htmlFor="cardNumber" className="flex items-center text-sm font-medium text-gray-700">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Card Number
                    </label>
                    <input
                      type="text"
                      id="cardNumber"
                      name="cardNumber"
                      value={formData.cardNumber || ''}
                      onChange={handleChange}
                      className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                        errors.cardNumber ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                      }`}
                      placeholder="Card number"
                    />
                    {renderError('cardNumber')}
                  </div>
                  <div>
                    <label htmlFor="pin" className="flex items-center text-sm font-medium text-gray-700">
                      <Key className="mr-2 h-4 w-4" />
                      PIN (if applicable)
                    </label>
                    <input
                      type="text"
                      id="pin"
                      name="pin"
                      value={formData.pin || ''}
                      onChange={handleChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 p-2 border"
                      placeholder="PIN"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label htmlFor="code" className="flex items-center text-sm font-medium text-gray-700">
                    <Key className="mr-2 h-4 w-4" />
                    Gift Card Code
                  </label>
                  <input
                    type="text"
                    id="code"
                    name="code"
                    value={formData.code || ''}
                    onChange={handleChange}
                    className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                      errors.code ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                    }`}
                    placeholder="Gift card code"
                  />
                  {renderError('code')}
                </div>
              )}
              
              <div>
                <label htmlFor="balance" className="flex items-center text-sm font-medium text-gray-700">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Balance (Optional)
                </label>
                <input
                  type="text"
                  id="balance"
                  name="balance"
                  value={formData.balance || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 p-2 border"
                  placeholder="e.g., $50.00"
                />
              </div>
              
              <div>
                <label htmlFor="redeemLink" className="flex items-center text-sm font-medium text-gray-700">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Redemption Link (Optional)
                </label>
                <input
                  type="url"
                  id="redeemLink"
                  name="redeemLink"
                  value={formData.redeemLink || ''}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 p-2 border"
                  placeholder="e.g., https://amazon.com/redeem"
                />
              </div>
            </div>
            
            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {formStep === 2 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">From You</h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="sender.name" className="flex items-center text-sm font-medium text-gray-700">
                      <Gift className="mr-2 h-4 w-4" />
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="sender.name"
                      name="sender.name"
                      value={formData.sender?.name || ''}
                      onChange={handleChange}
                      className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                        errors['sender.name'] ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                      }`}
                      placeholder="Your name"
                    />
                    {renderError('sender.name')}
                  </div>
                  <div>
                    <label htmlFor="sender.email" className="flex items-center text-sm font-medium text-gray-700">
                      <Mail className="mr-2 h-4 w-4" />
                      Your Email
                    </label>
                    <input
                      type="email"
                      id="sender.email"
                      name="sender.email"
                      value={formData.sender?.email || ''}
                      onChange={handleChange}
                      className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                        errors['sender.email'] ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                      }`}
                      placeholder="your.email@example.com"
                    />
                    {renderError('sender.email')}
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">To Recipient</h3>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="recipient.name" className="flex items-center text-sm font-medium text-gray-700">
                      <Gift className="mr-2 h-4 w-4" />
                      Recipient's Name
                    </label>
                    <input
                      type="text"
                      id="recipient.name"
                      name="recipient.name"
                      value={formData.recipient?.name || ''}
                      onChange={handleChange}
                      className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                        errors['recipient.name'] ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                      }`}
                      placeholder="Recipient's name"
                    />
                    {renderError('recipient.name')}
                  </div>
                  <div>
                    <label className="flex items-start mb-2 space-x-2">
                      <input
                        type="checkbox"
                        checked={!skipEmail}
                        onChange={() => {
                          setSkipEmail(!skipEmail);
                          if (!skipEmail) {
                            setFormData(prev => ({
                              ...prev,
                              recipient: {
                                ...prev.recipient!,
                                email: ''
                              }
                            }));
                            setErrors(prev => {
                              const newErrors = { ...prev };
                              delete newErrors['recipient.email'];
                              return newErrors;
                            });
                          }
                        }}
                        className="mt-1"
                      />
                      <span className="text-sm text-gray-700">
                        Include recipient's email (recommended)
                      </span>
                    </label>
                    
                    {!skipEmail && (
                      <div>
                        <label htmlFor="recipient.email" className="flex items-center text-sm font-medium text-gray-700">
                          <Mail className="mr-2 h-4 w-4" />
                          Recipient's Email
                        </label>
                        <input
                          type="email"
                          id="recipient.email"
                          name="recipient.email"
                          value={formData.recipient?.email || ''}
                          onChange={handleChange}
                          className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                            errors['recipient.email'] ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                          }`}
                          placeholder="recipient@example.com"
                        />
                        {renderError('recipient.email')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <label htmlFor="message" className="flex items-center text-sm font-medium text-gray-700">
                <MessageSquare className="mr-2 h-4 w-4" />
                Personal Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message || ''}
                onChange={handleChange}
                rows={4}
                className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${
                  errors.message ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                }`}
                placeholder="Add a personal message to the recipient..."
              />
              {renderError('message')}
            </div>
            
            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                Back
              </button>
              <button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {formStep === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Appearance</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Image className="mr-2 h-4 w-4 inline" />
                      Choose a Theme
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'default', name: 'Classic', color: 'bg-primary-100' },
                        { id: 'birthday', name: 'Birthday', color: 'bg-accent-100' },
                        { id: 'holiday', name: 'Holiday', color: 'bg-success-100' },
                        { id: 'congratulations', name: 'Congrats', color: 'bg-secondary-100' }
                      ].map((theme) => (
                        <div 
                          key={theme.id}
                          className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                            formData.mediaOptions?.theme === theme.id
                              ? 'border-primary-500 ring-2 ring-primary-200'
                              : 'border-gray-300 hover:border-primary-300'
                          } ${theme.color}`}
                          onClick={() => handleThemeChange(theme.id as any)}
                        >
                          <div className="font-medium text-center">{theme.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Animation Style
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'confetti', name: 'Confetti' },
                        { id: 'fireworks', name: 'Fireworks' },
                        { id: 'none', name: 'None' }
                      ].map((animation) => (
                        <div 
                          key={animation.id}
                          className={`border rounded-lg p-3 text-center cursor-pointer transition-colors ${
                            formData.mediaOptions?.animation === animation.id
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-300 hover:border-primary-300'
                          }`}
                          onClick={() => handleAnimationChange(animation.id as any)}
                        >
                          {animation.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Security & Delivery</h3>
                <div className="space-y-4">
                  <div>
                    <label className="flex items-start mb-2 space-x-2">
                      <input
                        type="checkbox"
                        checked={passwordProtect}
                        onChange={() => {
                          setPasswordProtect(!passwordProtect);
                          if (!passwordProtect) {
                            setFormData(prev => ({ ...prev, password: '' }));
                          }
                        }}
                        className="mt-1"
                      />
                      <span className="text-sm text-gray-700 flex items-start">
                        <Shield className="mr-2 h-4 w-4 mt-0.5" />
                        Password protect this gift card
                      </span>
                    </label>
                    
                    {passwordProtect && (
                      <div className="mt-2">
                        <input
                          type="password"
                          id="password"
                          name="password"
                          value={formData.password || ''}
                          onChange={handleChange}
                          className={`block w-full rounded-md shadow-sm p-2 border ${
                            errors.password ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                          }`}
                          placeholder="Enter a password"
                        />
                        {renderError('password')}
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <label className="flex items-start mb-2 space-x-2">
                      <input
                        type="checkbox"
                        checked={scheduleDelivery}
                        onChange={() => {
                          setScheduleDelivery(!scheduleDelivery);
                          if (!scheduleDelivery) {
                            setFormData(prev => ({ ...prev, scheduledFor: undefined }));
                          }
                        }}
                        className="mt-1"
                      />
                      <span className="text-sm text-gray-700 flex items-start">
                        <Calendar className="mr-2 h-4 w-4 mt-0.5" />
                        Schedule delivery for a future date
                      </span>
                    </label>
                    
                    {scheduleDelivery && (
                      <div className="mt-2">
                        <DatePicker
                          selected={formData.scheduledFor}
                          onChange={handleDateChange}
                          minDate={new Date()}
                          className={`block w-full rounded-md shadow-sm p-2 border ${
                            errors.scheduledFor ? 'border-error-500 focus:ring-error-500' : 'border-gray-300 focus:ring-primary-500'
                          }`}
                          placeholderText="Select date and time"
                          showTimeSelect
                          timeFormat="HH:mm"
                          timeIntervals={15}
                          dateFormat="MMMM d, yyyy h:mm aa"
                        />
                        {renderError('scheduledFor')}
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-primary-50 p-4 rounded-lg border border-primary-200 mt-6">
                    <h4 className="font-medium text-primary-800 flex items-center">
                      <Shield className="mr-2 h-4 w-4" />
                      Security Features
                    </h4>
                    <ul className="mt-2 text-sm text-primary-700 space-y-1">
                      <li>• One-time viewing of gift card details</li>
                      <li>• 7-day expiration for unused links</li>
                      <li>• Optional password protection</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={prevStep}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              >
                Create Gift Card
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default GiftCardForm;