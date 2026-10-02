/**
 * Central SEO configuration for all public routes.
 * Each key maps to a route path and contains the SEO metadata for that page.
 *
 * Guidelines:
 * - Every public indexable page must have a unique title and description
 * - Titles follow format: "Page Topic | Codexa"
 * - Descriptions are 120-160 characters, user-focused, action-oriented
 * - Canonicals are path-only (resolved to full URL by SEO.jsx)
 */

const BASE_URL = 'https://codexa.in';

const seoConfig = {
  home: {
    title: 'Codexa | AI Project Management & Developer Tools',
    description:
      'Build better software with Codexa. AI-powered project management with verification pipelines, team collaboration, developer toolkit, and productivity tools for students and developers.',
    canonical: '/',
    ogType: 'website',
  },

  developers: {
    title: 'Developer Resources & Community | Codexa',
    description:
      'Access developer-focused tools, resources, and community features. Project management, team collaboration, developer toolkit, and productivity tools in one platform.',
    canonical: '/developers',
  },

  blogs: {
    title: 'Blog — Developer Productivity | Codexa',
    description:
      'Read articles on developer productivity, project management, and engineering practices. Practical guides for students and developers.',
    canonical: '/blogs',
  },

  support: {
    title: 'Help & Support | Codexa',
    description:
      'Get help with Codexa features. Find answers to your questions about project management, team collaboration, developer toolkit, and more.',
    canonical: '/support',
  },

  feedback: {
    title: 'Share Your Feedback | Codexa',
    description:
      'Help us improve Codexa by sharing your experience and suggestions. Your feedback drives the development of better tools for the developer community.',
    canonical: '/feedback',
  },

  submitRequest: {
    title: 'Submit a Support Request | Codexa',
    description:
      'Need help with Codexa? Submit a support request and our team will assist you with any issues or questions about the platform.',
    canonical: '/submit-a-request',
  },

  review: {
    title: 'Write a Review | Codexa',
    description:
      'Share your experience with Codexa. Your review helps other developers discover tools for project management, collaboration, and developer productivity.',
    canonical: '/review',
  },

  termsAndConditions: {
    title: 'Terms and Conditions | Codexa',
    description:
      'Read the terms and conditions governing your use of Codexa platform, including project management, developer toolkit, and collaboration features.',
    canonical: '/terms-and-conditions',
  },

  privacyPolicy: {
    title: 'Privacy Policy | Codexa',
    description:
      'Learn how Codexa protects your data and privacy. Our privacy policy covers data collection, usage, storage, and your rights under applicable data protection laws.',
    canonical: '/privacy-&-policy-hub',
  },

  engineering: {
    title: 'Engineering & Development Updates | Codexa',
    description:
      'Stay updated on Codexa engineering developments, technical architecture decisions, and behind-the-scenes insights from the development team.',
    canonical: '/engineering',
  },

  newUpdates: {
    title: 'Latest Updates & Release Notes | Codexa',
    description:
      'Discover the latest features, improvements, and updates to Codexa. Stay informed about new tools and enhancements for your developer workflow.',
    canonical: '/new-updates',
  },

  howToUse: {
    title: 'How to Use Codexa — Getting Started Guide | Codexa',
    description:
      'Learn how to use Codexa effectively. Step-by-step guide covering project management, team collaboration, developer toolkit, and more.',
    canonical: '/how-to-use',
  },

  smartScheduler: {
    title: 'Smart Scheduler — Lakshya Goal Tracker | Codexa',
    description:
      'Set goals, track habits, and stay productive with Lakshya, the smart scheduler by Codexa. Monitor progress with analytics and smart reminders.',
    canonical: '/smart-scheduler---lakshya',
  },

  bookSession: {
    title: 'Book a Mentorship Session | Codexa',
    description:
      'Book a one-on-one mentorship session with the Codexa team. Get personalized guidance on your developer career, projects, and technical growth.',
    canonical: '/book-session',
  },

  buyMeChai: {
    title: 'Support Codexa — Fuel My Next Commit | Codexa',
    description:
      'Support Codexa development by buying a chai for the team. Every contribution helps us build better developer tools and keep the platform free.',
    canonical: '/fuel-my-next-commit',
  },

  safety: {
    title: 'Safety & Trust | Codexa',
    description:
      'Learn about safety, trust, and security measures at Codexa. We are committed to creating a safe and inclusive platform for all developers.',
    canonical: '/safety',
  },

  // Auth pages — noindex
  login: {
    title: 'Log In | Codexa',
    description: 'Log in to your Codexa account to access your dashboard, project management, team collaboration, and developer toolkit.',
    canonical: '/login',
    noindex: true,
  },

  signup: {
    title: 'Create Your Account | Codexa',
    description: 'Sign up for Codexa and start building better software with AI-powered project management, team collaboration, and developer tools.',
    canonical: '/signup',
    noindex: true,
  },

  completeProfile: {
    title: 'Complete Your Profile | Codexa',
    description: 'Complete your Codexa profile to get personalized recommendations and access all platform features.',
    canonical: '/complete-profile',
    noindex: true,
  },

  // Error page — noindex
  notFound: {
    title: 'Page Not Found | Codexa',
    description: 'The page you are looking for does not exist or has been moved. Return to Codexa homepage to continue.',
    noindex: true,
  },

  // App shell — noindex for all protected routes
  appShell: {
    title: 'Dashboard | Codexa',
    description: 'Your Codexa dashboard.',
    noindex: true,
  },
};

export { BASE_URL };
export default seoConfig;
