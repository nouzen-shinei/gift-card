export interface GiftCard {
  id: string;
  type: 'physical' | 'digital';
  store: string;
  cardNumber?: string;
  pin?: string;
  code?: string;
  balance?: string;
  redeemLink?: string;
  sender: {
    name: string;
    email: string;
  };
  recipient: {
    name: string;
    email: string;
  };
  message: string;
  password?: string;
  expiresAt?: Date;
  scheduledFor?: Date;
  viewed: boolean;
  mediaOptions: {
    backgroundImage?: string;
    animation?: 'confetti' | 'fireworks' | 'none';
    theme: 'default' | 'birthday' | 'holiday' | 'congratulations';
  };
  createdAt: Date;
}

export interface User {
  email: string;
  name: string;
}