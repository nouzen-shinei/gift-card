import { Link } from 'react-router-dom';
import { CircleAlert, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-card rounded-xl p-8 text-center">
        <div className="icon-backdrop-lg rounded-full w-16 h-16 flex items-center justify-center mb-6 float-animation inline-flex">
          <CircleAlert className="h-8 w-8 text-red-200" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Page Not Found</h1>
        <p className="text-white/90 mb-6 drop-shadow-md">
          Sorry, there is no page at this address. Please check the link or start again from the home page.
        </p>
        <Link
          to="/"
          className="px-6 py-3 glass-button text-white rounded-md focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all inline-flex items-center justify-center"
        >
          <Home className="mr-2 h-5 w-5" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
