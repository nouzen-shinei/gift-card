import { Link } from 'react-router-dom';
import { Calendar, Gift, Mail, Share2, ShieldCheck, Sparkles } from 'lucide-react';

const STEPS = [
  {
    icon: <Gift className="h-8 w-8 text-cyan-300" aria-hidden="true" />,
    title: 'Enter Gift Card Details',
    description: "Type in the unused card: the number and PIN of a physical card, or the code of a digital one.",
  },
  {
    icon: <Sparkles className="h-8 w-8 text-yellow-300" aria-hidden="true" />,
    title: 'Personalize Your Gift',
    description: 'Add a personal message, choose a theme and an unwrapping animation.',
  },
  {
    icon: <Share2 className="h-8 w-8 text-pink-300" aria-hidden="true" />,
    title: 'Share With Anyone',
    description: 'Send the unique link by email or WhatsApp, or copy it into any app.',
  },
];

const FEATURES = [
  {
    icon: <ShieldCheck className="h-6 w-6 text-emerald-300" aria-hidden="true" />,
    title: 'Secure by Design',
    description:
      'The card details are revealed only once, only on the server, and only with the password if you set one. Unused links expire after 7 days.',
  },
  {
    icon: <Sparkles className="h-6 w-6 text-yellow-300" aria-hidden="true" />,
    title: 'Delightful Animations',
    description: 'Confetti or fireworks greet the recipient when the gift is unwrapped.',
  },
  {
    icon: <Calendar className="h-6 w-6 text-blue-300" aria-hidden="true" />,
    title: 'Scheduled Delivery',
    description: 'Choose when the gift opens, up to 30 days ahead, for a birthday or a holiday.',
  },
  {
    icon: <Mail className="h-6 w-6 text-orange-300" aria-hidden="true" />,
    title: 'Email Notifications',
    description: 'The recipient gets the link by email, and you get an email when the gift is opened.',
  },
  {
    icon: <Gift className="h-6 w-6 text-cyan-300" aria-hidden="true" />,
    title: 'Multiple Themes',
    description: 'Classic, Birthday, Holiday or Congratulations: each with its own colours.',
  },
  {
    icon: <Share2 className="h-6 w-6 text-pink-300" aria-hidden="true" />,
    title: 'Easy Sharing',
    description: 'Copy the link, send it by email or share it on WhatsApp with one click.',
  },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="float-animation mb-8 inline-block">
          <div className="icon-backdrop-lg rounded-full w-20 h-20 flex items-center justify-center">
            <Gift className="h-16 w-16 text-white mx-auto drop-shadow-lg" aria-hidden="true" />
          </div>
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight mb-6 drop-shadow-lg">
          <span className="block">Give Your Unused Gift Cards</span>
          <span className="block gradient-text">A Second Life</span>
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-white mb-10 drop-shadow-md">
          Transform forgotten gift cards into memorable digital gifts with personalized unwrapping experiences
        </p>
        <Link to="/create" className="glass-button inline-block px-8 py-4 text-white rounded-lg text-lg font-medium">
          Create Your Gift
        </Link>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" aria-labelledby="how-it-works">
        <div className="glass-card rounded-3xl p-8 mb-16 text-center">
          <h2 id="how-it-works" className="text-3xl font-extrabold text-white mb-4 drop-shadow-lg">
            How ReGift Works
          </h2>
          <p className="max-w-2xl mx-auto text-xl text-white drop-shadow-md">
            Turn unused gift cards into thoughtful presents in three simple steps
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.title} className="glass-card rounded-xl p-6 transition-transform hover:scale-105 hover:shadow-xl">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-md icon-backdrop mb-4">
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-2 drop-shadow-md">{step.title}</h3>
              <p className="text-white/90">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" aria-labelledby="features">
        <div className="glass-card rounded-3xl p-8">
          <div className="text-center mb-16">
            <h2 id="features" className="text-3xl font-extrabold text-white mb-4 drop-shadow-lg">
              Premium Features
            </h2>
            <p className="max-w-2xl mx-auto text-xl text-white drop-shadow-md">
              Everything you need for a secure and delightful gifting experience
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="glass-button rounded-xl p-6 flex transition-transform hover:scale-105">
                <div className="flex-shrink-0 mr-4">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-md icon-backdrop">
                    {feature.icon}
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1 drop-shadow-md">{feature.title}</h3>
                  <p className="text-sm text-white/90">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-16 text-center">
            <Link to="/create" className="glass-button inline-block px-8 py-3 text-white rounded-lg text-lg font-medium">
              Create Your First Gift
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
