import { Gift } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="mt-24 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="glass-card rounded-3xl p-8 text-center">
          <div className="flex justify-center mb-8">
            <div className="icon-backdrop p-3 rounded-full">
              <Gift className="h-8 w-8 text-cyan-300" aria-hidden="true" />
            </div>
          </div>
          <p className="text-white mb-6 text-lg drop-shadow-md">
            ✨ ReGift - Transform forgotten gifts into memorable moments ✨
          </p>
          <div className="text-sm text-white/90 space-y-2">
            <div>
              Made with ❤ &amp; ☕ by{' '}
              <a
                href="https://instagram.com/vikrantkumar5197"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-200 underline decoration-dotted underline-offset-4 hover:text-white transition-colors"
              >
                Shinei Nouzen
              </a>
            </div>
            <div>© {new Date().getFullYear()} ReGift. All rights reserved.</div>
            <div className="text-xs text-white/80">
              ReGift passes on gift cards that you already own. It does not sell gift cards and is not
              connected with the stores whose cards are shared.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
