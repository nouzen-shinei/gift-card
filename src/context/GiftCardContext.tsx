import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { GiftCard } from '../types';
import { v4 as uuidv4 } from 'uuid';

type GiftCardState = {
  giftCards: GiftCard[];
  currentGiftCard: GiftCard | null;
};

type GiftCardAction =
  | { type: 'CREATE_GIFT_CARD'; payload: Omit<GiftCard, 'id' | 'viewed' | 'createdAt'> }
  | { type: 'SET_CURRENT_GIFT_CARD'; payload: string }
  | { type: 'MARK_AS_VIEWED'; payload: string }
  | { type: 'RESET_CURRENT_GIFT_CARD' };

const initialGiftCard: GiftCard = {
  id: '',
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
  viewed: false,
  mediaOptions: {
    theme: 'default',
    animation: 'confetti',
  },
  createdAt: new Date(),
};

const initialState: GiftCardState = {
  giftCards: [],
  currentGiftCard: null,
};

const giftCardReducer = (state: GiftCardState, action: GiftCardAction): GiftCardState => {
  switch (action.type) {
    case 'CREATE_GIFT_CARD': {
      const newGiftCard: GiftCard = {
        ...action.payload,
        id: uuidv4(),
        viewed: false,
        createdAt: new Date(),
      };
      
      const updatedGiftCards = [...state.giftCards, newGiftCard];
      
      // Save to localStorage
      localStorage.setItem('giftCards', JSON.stringify(updatedGiftCards));
      
      return {
        ...state,
        giftCards: updatedGiftCards,
        currentGiftCard: newGiftCard,
      };
    }
    
    case 'SET_CURRENT_GIFT_CARD': {
      const foundGiftCard = state.giftCards.find(gc => gc.id === action.payload) || null;
      return {
        ...state,
        currentGiftCard: foundGiftCard,
      };
    }
    
    case 'MARK_AS_VIEWED': {
      const updatedGiftCards = state.giftCards.map(gc => 
        gc.id === action.payload ? { ...gc, viewed: true } : gc
      );
      
      // Save to localStorage
      localStorage.setItem('giftCards', JSON.stringify(updatedGiftCards));
      
      return {
        ...state,
        giftCards: updatedGiftCards,
        currentGiftCard: state.currentGiftCard 
          ? { ...state.currentGiftCard, viewed: true } 
          : null,
      };
    }
    
    case 'RESET_CURRENT_GIFT_CARD': {
      return {
        ...state,
        currentGiftCard: null,
      };
    }
    
    default:
      return state;
  }
};

type GiftCardContextType = {
  state: GiftCardState;
  createGiftCard: (giftCard: Omit<GiftCard, 'id' | 'viewed' | 'createdAt'>) => void;
  setCurrentGiftCard: (id: string) => void;
  markAsViewed: (id: string) => void;
  resetCurrentGiftCard: () => void;
};

const GiftCardContext = createContext<GiftCardContextType | undefined>(undefined);

export const GiftCardProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(giftCardReducer, initialState);

  // Load gift cards from localStorage on initial render
  useEffect(() => {
    const savedGiftCards = localStorage.getItem('giftCards');
    if (savedGiftCards) {
      const parsedGiftCards = JSON.parse(savedGiftCards);
      if (Array.isArray(parsedGiftCards)) {
        dispatch({ 
          type: 'CREATE_GIFT_CARD', 
          payload: { ...initialGiftCard } 
        });
      }
    }
  }, []);

  const createGiftCard = (giftCard: Omit<GiftCard, 'id' | 'viewed' | 'createdAt'>) => {
    dispatch({ type: 'CREATE_GIFT_CARD', payload: giftCard });
  };

  const setCurrentGiftCard = (id: string) => {
    dispatch({ type: 'SET_CURRENT_GIFT_CARD', payload: id });
  };

  const markAsViewed = (id: string) => {
    dispatch({ type: 'MARK_AS_VIEWED', payload: id });
  };

  const resetCurrentGiftCard = () => {
    dispatch({ type: 'RESET_CURRENT_GIFT_CARD' });
  };

  return (
    <GiftCardContext.Provider
      value={{
        state,
        createGiftCard,
        setCurrentGiftCard,
        markAsViewed,
        resetCurrentGiftCard,
      }}
    >
      {children}
    </GiftCardContext.Provider>
  );
};

export const useGiftCard = () => {
  const context = useContext(GiftCardContext);
  if (context === undefined) {
    throw new Error('useGiftCard must be used within a GiftCardProvider');
  }
  return context;
};