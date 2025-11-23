import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Bell, Shield, TrendingUp, LogOut, User } from 'lucide-react';
import DecisionExplorer from './pages/DecisionExplorer';
import WhatIfSimulator from './pages/WhatIfSimulator';
import ConsentCenter from './pages/ConsentCenter';
import FairnessReplay from './pages/FairnessReplay';
import EvidencePacks from './pages/EvidencePacks';
import GovernanceControlTower from './pages/GovernanceControlTower';
import ExplainMyProfile from './pages/ExplainMyProfile';
import AIChat from './pages/AIChat';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import { getLatestConsent, getCurrentUser, onAuthStateChange, signOut } from './lib/supabase';
import { computeTrustIndex, scoreProfile, computeFairnessSnapshot } from './lib/scoring';
import type { Profile, Consent } from './lib/scoring';

const DEMO_USER = 'demo';
const DEFAULT_PROFILE: Profile = {
  income: 60000,
  debt: 200000,
  late_payments: 1,
  credit_util: 45,
  age: 30,
  region_risk: 0.5,
  txn_score: 0.6,
};

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [consent, setConsent] = useState<Consent>({
    transactions: true,
    location: true,
    behavior: true,
  });
  const [trustIndex, setTrustIndex] = useState<number>(75);
  const [privacyScore, setPrivacyScore] = useState<number>(85);
  const [alerts, setAlerts] = useState<number>(0);

  useEffect(() => {
    // Check for existing session
    getCurrentUser().then((currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        loadConsent(currentUser.id);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = onAuthStateChange((currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        loadConsent(currentUser.id);
      } else {
        setConsent({ transactions: true, location: true, behavior: true });
      }
    });

    // Simulate alerts (in real app, this would come from Supabase)
    setAlerts(2);

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadConsent = async (userId: string) => {
    const policy = await getLatestConsent(userId);
    if (policy) {
      const loadedConsent = {
        transactions: policy.transactions,
        location: policy.location,
        behavior: policy.behavior,
      };
      setConsent(loadedConsent);
      // Calculate privacy score based on consent
      const enabledCount = [loadedConsent.transactions, loadedConsent.location, loadedConsent.behavior].filter(Boolean).length;
      setPrivacyScore(100 - (enabledCount * 15)); // More data shared = lower privacy score
    }
    // Update trust index based on default profile
    updateTrustIndex(DEFAULT_PROFILE);
  };

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
  };

  const updateTrustIndex = (profile: Profile) => {
    const result = scoreProfile(profile, consent);
    const fairness = computeFairnessSnapshot(profile, consent);
    const index = computeTrustIndex(result.probability, consent, fairness.gap);
    setTrustIndex(index);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/decision" replace /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/decision" replace /> : <SignUp />} />
        <Route
          path="/*"
          element={
            user ? (
              <AppContent
                user={user}
                consent={consent}
                setConsent={setConsent}
                trustIndex={trustIndex}
                privacyScore={privacyScore}
                alerts={alerts}
                onSignOut={handleSignOut}
                updateTrustIndex={updateTrustIndex}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

function AppContent({
  user,
  consent,
  setConsent,
  trustIndex,
  privacyScore,
  alerts,
  onSignOut,
  updateTrustIndex,
}: {
  user: any;
  consent: Consent;
  setConsent: (c: Consent) => void;
  trustIndex: number;
  privacyScore: number;
  alerts: number;
  onSignOut: () => void;
  updateTrustIndex: (p: Profile) => void;
}) {
  return (
    <div className="min-h-screen animate-fade-in">
      <TopBar
        user={user}
        trustIndex={trustIndex}
        privacyScore={privacyScore}
        alerts={alerts}
        onSignOut={onSignOut}
      />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full animate-slide-up">
          <Routes>
            <Route path="/" element={<Navigate to="/decision" replace />} />
            <Route
              path="/decision"
              element={
                <DecisionExplorer
                  consent={consent}
                  setConsent={setConsent}
                  onProfileChange={updateTrustIndex}
                  userId={user.id}
                />
              }
            />
            <Route path="/what-if" element={<WhatIfSimulator consent={consent} userId={user.id} />} />
            <Route
              path="/consent"
              element={
                <ConsentCenter
                  consent={consent}
                  setConsent={setConsent}
                  setPrivacyScore={() => {}}
                  userId={user.id}
                />
              }
            />
            <Route path="/fairness" element={<FairnessReplay consent={consent} userId={user.id} />} />
            <Route path="/evidence" element={<EvidencePacks consent={consent} userId={user.id} />} />
            <Route path="/governance" element={<GovernanceControlTower userId={user.id} />} />
            <Route path="/explain-profile" element={<ExplainMyProfile consent={consent} />} />
            <Route path="/ai-chat" element={<AIChat consent={consent} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function TopBar({
  user,
  trustIndex,
  privacyScore,
  alerts,
  onSignOut,
}: {
  user: any;
  trustIndex: number;
  privacyScore: number;
  alerts: number;
  onSignOut: () => void;
}) {
  const userInitials = user?.email
    ?.split('@')[0]
    .substring(0, 2)
    .toUpperCase() || 'U';
  const userDisplayName = user?.email?.split('@')[0] || 'User';

  return (
    <header className="glass border-b border-white/30 shadow-sm sticky top-0 z-50 backdrop-blur-xl">
      <div className="px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 animate-fade-in">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-200">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">Aegis 2.0</h1>
              <p className="text-xs text-gray-600 font-medium">Personal AI Banking Advocate</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {alerts > 0 && (
              <Link
                to="/governance"
                className="relative px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 transition-all duration-200 border border-red-200 hover:scale-105"
              >
                <Bell className="w-5 h-5 text-red-600" />
                {alerts > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold animate-scale-in">
                    {alerts}
                  </span>
                )}
              </Link>
            )}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 border border-gray-200 hover:scale-105 transition-transform duration-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                {userInitials}
              </div>
              <span className="text-sm font-medium text-gray-700">{userDisplayName}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 hover:scale-105 transition-transform duration-200">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-700">Trust: {trustIndex}/100</span>
                </div>
              </div>
              <div className="px-4 py-2 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 hover:scale-105 transition-transform duration-200">
                <span className="text-sm font-semibold text-green-700">Privacy: {privacyScore}/100</span>
              </div>
            </div>
            <button
              onClick={onSignOut}
              className="px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-all duration-200 border border-gray-200 hover:scale-105 flex items-center gap-2"
              title="Sign out"
            >
              <LogOut className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function Sidebar() {
  const location = useLocation();

  const navItems = [
    { 
      path: '/decision', 
      label: 'Check My Loan', 
      icon: '🔍',
      description: 'See if your loan will be approved and why'
    },
    { 
      path: '/explain-profile', 
      label: 'My Profile', 
      icon: '👤', 
      highlight: true,
      description: 'View what the AI sees about you'
    },
    { 
      path: '/what-if', 
      label: 'What If?', 
      icon: '📊',
      description: 'Try different scenarios to improve your chances'
    },
    { 
      path: '/ai-chat', 
      label: 'Ask Questions', 
      icon: '💬', 
      highlight: true,
      description: 'Get instant answers about your loan'
    },
    { 
      path: '/consent', 
      label: 'Privacy Settings', 
      icon: '🔒',
      description: 'Control which data is used'
    },
    { 
      path: '/fairness', 
      label: 'Fairness Check', 
      icon: '⚖️',
      description: 'Check for bias in decisions'
    },
    { 
      path: '/evidence', 
      label: 'Download Report', 
      icon: '📦',
      description: 'Get a copy of your decision details'
    },
    { 
      path: '/governance', 
      label: 'Activity Log', 
      icon: '📈',
      description: 'View all your loan activities'
    },
  ];

  return (
    <aside className="w-80 glass border-r border-white/30 min-h-[calc(100vh-80px)] sticky top-[73px] overflow-y-auto">
      <nav className="p-4">
        <div className="mb-4 px-3 animate-fade-in">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Menu</p>
          <p className="text-xs text-gray-400">Choose what you want to do</p>
        </div>
        <ul className="space-y-2">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path || (item.path === '/decision' && location.pathname === '/');
            return (
              <li key={item.path} style={{ animationDelay: `${index * 50}ms` }} className="animate-slide-up">
                <Link
                  to={item.path}
                  className={`group block px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 scale-105'
                      : item.highlight
                      ? 'bg-gradient-to-r from-purple-50 to-pink-50 text-gray-700 hover:from-purple-100 hover:to-pink-100 border border-purple-200 hover:scale-105'
                      : 'text-gray-700 hover:bg-white/50 hover:scale-105 border border-transparent hover:border-gray-200'
                  }`}
                  title={item.description}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl transition-transform duration-200 group-hover:scale-110">{item.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{item.label}</span>
                        {item.highlight && !isActive && (
                          <span className="px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full font-bold animate-pulse">
                            NEW
                          </span>
                        )}
                      </div>
                      <p className={`text-xs mt-0.5 ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

export default App;

