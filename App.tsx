import React, { useState, useCallback, useEffect } from 'react';
import { Screen, User, Service, Conversation, Message, ServiceRequest, Provider, LocationFilter, PriceUnit } from './types';
import { registerServiceWorker } from './utils/notification';
import { getPathForScreen, parseLocationPath, getTitleForScreen, getDescriptionForScreen } from './utils/routing';
import { trackEvent } from './utils/analytics';

import LandingScreen from './screens/LandingScreen';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen, { SignUpExtra } from './screens/SignUpScreen';
import HomeScreen from './screens/HomeScreen';
import FindServiceScreen from './screens/FindServiceScreen';
import OfferServiceScreen from './screens/OfferServiceScreen';
import ProfileScreen from './screens/ProfileScreen';
import LegalScreen from './screens/LegalScreen';
import ServiceDetailScreen from './screens/ServiceDetailScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';
import MessagesScreen from './screens/MessagesScreen';
import ChatScreen from './screens/ChatScreen';
import ProviderDashboardScreen from './screens/ProviderDashboardScreen';
import RequestServiceScreen from './screens/RequestServiceScreen';
import AccountSettingsScreen from './screens/AccountSettingsScreen';
import ServiceHistoryScreen from './screens/ServiceHistoryScreen';
import HelpCenterScreen from './screens/HelpCenterScreen';
import ProviderServicesScreen from './screens/ProviderServicesScreen';
import ProviderHomeScreen from './screens/ProviderHomeScreen';
import DashboardScreen from './screens/DashboardScreen';
import ProviderProfileScreen from './screens/ProviderProfileScreen';
import TrustSafetyScreen from './screens/TrustSafetyScreen';
import CookieBanner from './components/CookieBanner';

import { API_BASE_URL } from './constants';
import AuthModal from './components/AuthModal';

import HomeIcon from './components/icons/HomeIcon';
import SearchIcon from './components/icons/SearchIcon';
import PlusCircleIcon from './components/icons/PlusCircleIcon';
import UserIcon from './components/icons/UserIcon';
import MessageSquareIcon from './components/icons/MessageSquareIcon';
import ClipboardListIcon from './components/icons/ClipboardListIcon';
import BellIcon from './components/icons/BellIcon';

import AppHeader from './components/AppHeader';
import SidebarDrawer from './components/SidebarDrawer';
// import FloatingWhatsApp from './components/FloatingWhatsApp'; // Disabled for now, to be implemented later

const App: React.FC = () => {
  const initialRoute = parseLocationPath(window.location.pathname, window.location.search);

  const [currentScreen, setCurrentScreen] = useState<Screen>(initialRoute.screen);
  const [pendingServiceId, setPendingServiceId] = useState<string | null>(initialRoute.serviceId || null);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(initialRoute.providerId || null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [pendingScreen, setPendingScreen] = useState<Screen | null>(null);
  const [prefilledRequest, setPrefilledRequest] = useState<{
    query: string;
    category: string;
    location: LocationFilter | null;
  } | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [filterLocation, setFilterLocation] = useState<LocationFilter | null>(null);

  const [services, setServices] = useState<Service[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialRoute.category || 'Tous');
  const [searchTerm, setSearchTerm] = useState<string>(initialRoute.searchQuery || '');

  const navigateTo = useCallback((
    screen: Screen,
    addToHistory = true,
    routeOptions?: { serviceId?: string; serviceTitle?: string; category?: string; city?: string; providerId?: string }
  ) => {
    console.log('App: navigateTo called with screen:', screen);
    setError(null);
    if (screen === Screen.Login) {
      setAuthModal('login');
      return;
    }
    if (screen === Screen.SignUp) {
      setAuthModal('signup');
      return;
    }
    setCurrentScreen(screen);
    if (addToHistory) {
      const path = getPathForScreen(screen, routeOptions);
      window.history.pushState(
        {
          screen,
          serviceId: routeOptions?.serviceId,
          serviceTitle: routeOptions?.serviceTitle,
          category: routeOptions?.category,
          city: routeOptions?.city,
          providerId: routeOptions?.providerId,
        },
        '',
        path
      );
    }
  }, []);

  const requestAuthWithIntent = useCallback((mode: 'login' | 'signup', targetScreen: Screen) => {
    setPendingScreen(targetScreen);
    setAuthModal(mode);
  }, []);

  useEffect(() => {
    // Handle browser back/forward buttons
    const handlePopState = (event: PopStateEvent) => {
      const parsed = parseLocationPath(window.location.pathname, window.location.search);
      const targetScreen = event.state?.screen !== undefined ? event.state.screen : parsed.screen;
      const targetServiceId = event.state?.serviceId || parsed.serviceId;
      const targetCategory = event.state?.category || parsed.category;
      const targetProviderId = event.state?.providerId || parsed.providerId;

      if (targetProviderId) {
        setSelectedProviderId(targetProviderId);
      }

      if (targetCategory) {
        setSelectedCategory(targetCategory);
      } else if (targetScreen === Screen.Find) {
        setSelectedCategory('Tous');
      }

      if (targetScreen === Screen.ServiceDetail && targetServiceId) {
        setPendingServiceId(targetServiceId);
      }

      setCurrentScreen(targetScreen);
    };

    window.addEventListener('popstate', handlePopState);

    // Replace initial state without erasing the current URL
    const currentPath = window.location.pathname + window.location.search;
    window.history.replaceState(
      { screen: initialRoute.screen, serviceId: initialRoute.serviceId, category: initialRoute.category },
      '',
      currentPath || '/'
    );

    registerServiceWorker(); // Register Service Worker

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resolve deep-linked service URL (/offres/:id) once services are loaded
  useEffect(() => {
    if (!pendingServiceId || services.length === 0) return;

    const matched = services.find((s) => String(s.id) === String(pendingServiceId));
    if (matched) {
      setSelectedService(matched);
      setCurrentScreen(Screen.ServiceDetail);
    } else {
      setCurrentScreen(Screen.Find);
      window.history.replaceState({ screen: Screen.Find }, '', '/offres');
    }
    setPendingServiceId(null);
  }, [pendingServiceId, services]);

  // Keep browser document.title & meta description in sync with the active screen
  useEffect(() => {
    const title = getTitleForScreen(currentScreen, {
      service: selectedService,
      category: selectedCategory,
      city: filterLocation?.city,
    });
    const description = getDescriptionForScreen(currentScreen, {
      service: selectedService,
      category: selectedCategory,
      city: filterLocation?.city,
    });
    document.title = title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
  }, [currentScreen, selectedService, selectedCategory, filterLocation]);

  const handleCategorySelect = useCallback((category: string) => {
    setSelectedCategory(category);
    if (currentUser?.role === 'provider') {
      navigateTo(Screen.ProviderDashboard);
    } else {
      navigateTo(Screen.Find, true, { category, city: filterLocation?.city });
    }
  }, [navigateTo, currentUser, filterLocation]);

  const handleQuickSearchFromLanding = useCallback((query: string, location?: LocationFilter | null) => {
    setSearchTerm(query);
    setSelectedCategory('Tous');
    if (location !== undefined) {
      setFilterLocation(location);
    }
    navigateTo(Screen.Find);
  }, [navigateTo]);

  const handleCreatePrefilledRequest = useCallback((query: string, category: string, location: LocationFilter | null) => {
    setPrefilledRequest({ query, category, location });
    navigateTo(Screen.RequestService);
  }, [navigateTo]);

  // Helper function for authenticated fetches
  const fetchWithAuth = useCallback(async (url: string, options?: RequestInit) => {
    const token = localStorage.getItem('jwtToken');
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options?.headers,
    };
    return fetch(url, { ...options, headers });
  }, []);

  useEffect(() => {
    const initializeAppData = async () => {
      setIsLoading(true);
      try {
        // Attempt to auto-login if token exists
        const token = localStorage.getItem('jwtToken');
        if (token) {
          try {
            const profileResponse = await fetchWithAuth(`${API_BASE_URL}/auth/me`);
            const user = await profileResponse.json();

            if (!profileResponse.ok) {
              throw new Error(user.error || 'Impossible de récupérer le profil utilisateur');
            }
            setCurrentUser(user);

            // If user is provider -> all requests (marketplace)
            // If user is client -> my requests (history)
            const serviceRequestsRes = await fetchWithAuth(`${API_BASE_URL}/servicerequests`);
            if (serviceRequestsRes.ok) {
              const requestsData = await serviceRequestsRes.json();
              setServiceRequests(requestsData);
            }

            // If we are on Landing, we might want to go to Dashboard/Home.
            if (currentScreen === Screen.Landing || currentScreen === Screen.Login || currentScreen === Screen.SignUp) {
              if (user.role === 'admin') {
                navigateTo(Screen.Dashboard);
              } else {
                navigateTo(Screen.Home);
              }
            }

          } catch (autoLoginError) {
            console.error("Auto-login failed, clearing token", autoLoginError);
            localStorage.removeItem('jwtToken'); // Clear invalid token
            setCurrentUser(null);
            // navigateTo(Screen.Landing); // Don't force redirect to landing on auto-login fail, allow public browsing
          }
        }

        // Fetch initial public data (services and providers) AND Service Requests (now public)
        const [servicesRes, providersRes, requestsRes] = await Promise.all([
          fetchWithAuth(`${API_BASE_URL}/services`),
          fetchWithAuth(`${API_BASE_URL}/providers`),
          // Fetch requests publicly if no user or if user is provider (marketplace style)
          // If user is client, we might want "my requests" specifically, but for public browsing we want "all"?
          // The backend route is now public for getting ALL requests.
          // Filtering happening on frontend or backend?
          // The current backend getServiceRequests returns ALL requests if allowed. 
          // We removed 'protect' so it returns all.
          fetch(`${API_BASE_URL}/servicerequests`)
        ]);

        if (!servicesRes.ok || !providersRes.ok) {
          throw new Error(`Services: ${servicesRes.statusText}, Providers: ${providersRes.statusText}`);
        }

        const servicesData = await servicesRes.json();
        const providersData = await providersRes.json();

        setServices(servicesData);
        setProviders(providersData);

        if (requestsRes.ok) {
          const requestsData = await requestsRes.json();
          setServiceRequests(requestsData);
        }

      } catch (error) {
        console.error("Failed to fetch initial data or auto-login", error);
        setError(`Erreur de chargement initial: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        setIsLoading(false);
      }
    };
    initializeAppData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchWithAuth, navigateTo]); // Removed currentUser dependency to avoid loops

  useEffect(() => {
    if (currentUser) {
      console.log('User data updated in frontend:', currentUser);
    }
  }, [currentUser]);

  // New useEffect to fetch conversations when currentUser changes
  // Poll for new messages every 30 seconds
  useEffect(() => {
    if (!currentUser) return;

    const fetchConversations = async () => {
      try {
        const conversationsRes = await fetchWithAuth(`${API_BASE_URL}/messages`);
        if (!conversationsRes.ok) return; // Silent fail on poll

        const conversationsData = await conversationsRes.json();

        // Update state
        setConversations(prev => {
          // Simple check to see if we have new unread messages compared to previous state
          // to potentially show a toast (omitted for now, just updating data)
          return conversationsData;
        });

      } catch (error) {
        console.error("Error polling conversations:", error);
      }
    };

    fetchConversations(); // Initial fetch

    const intervalId = setInterval(fetchConversations, 10000); // Poll every 10 seconds

    return () => clearInterval(intervalId);
  }, [currentUser, fetchWithAuth]);

  // Handle App Badge based on unread conversations
  useEffect(() => {
    const unreadCount = conversations.filter(c => c.unread).length;

    if ('setAppBadge' in navigator) {
      if (unreadCount > 0) {
        navigator.setAppBadge(unreadCount).catch(e => console.error("Error setting app badge:", e));
      } else {
        navigator.clearAppBadge().catch(e => console.error("Error clearing app badge:", e));
      }
    }
  }, [conversations]);

  const handleLogin = useCallback(async (email: string, password: string) => {
    setError(null);
    setIsLoading(true);
    try {
      // Step 1: Authenticate and get the token
      const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(loginData.error || 'Erreur de connexion');
      }

      const token = loginData.token;
      console.log('Login successful, token:', token);
      localStorage.setItem('jwtToken', token);

      // Step 2: Use the token to fetch the user's profile
      const profileResponse = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const user = await profileResponse.json();

      if (!profileResponse.ok) {
        throw new Error(user.error || 'Impossible de récupérer le profil utilisateur');
      }

      // Step 3: Set the user and navigate
      setCurrentUser(user);
      setAuthModal(null); // Fermer la modal après connexion réussie

      // Fetch service requests based on role (refresh)
      const serviceRequestsRes = await fetchWithAuth(`${API_BASE_URL}/servicerequests`);
      if (serviceRequestsRes.ok) {
        const requestsData = await serviceRequestsRes.json();
        setServiceRequests(requestsData);
      } else {
        console.warn(`Impossible de récupérer les demandes de service : ${serviceRequestsRes.statusText}`);
      }

      if (user.role === 'admin') {
        setPendingScreen(null);
        navigateTo(Screen.Dashboard);
      } else if (pendingScreen !== null) {
        const target = pendingScreen;
        setPendingScreen(null);
        navigateTo(target);
      } else {
        navigateTo(Screen.Home);
      }
    } catch (error: any) {
      console.error("Login process failed", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [navigateTo, fetchWithAuth, pendingScreen]);

  const handleSignUp = useCallback(async (
    name: string,
    email: string,
    password: string,
    role: 'user' | 'provider',
    city?: string,
    zipCode?: string,
    department?: string,
    extra?: SignUpExtra
  ) => {
    setError(null);
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          city,
          zipCode,
          department,
          accountType: extra?.accountType,
          siret: extra?.siret,
          intentRole: extra?.intentRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'inscription');
      }

      // Auto-login logic
      if (data.token) {
        localStorage.setItem('jwtToken', data.token);
        console.log('Signup successful, auto-login with token:', data.token);

        // Fetch user profile immediately
        const profileResponse = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            'Authorization': `Bearer ${data.token}`
          }
        });

        const user = await profileResponse.json();

        if (!profileResponse.ok) {
          throw new Error('Inscription réussie mais impossible de récupérer le profil.');
        }

        setCurrentUser(user);
        setAuthModal(null); // Fermer la modal après inscription réussie
        trackEvent('signup_completed', { city: user.city, userId: user.id });

        // Fetch service requests
        try {
          const serviceRequestsRes = await fetch(`${API_BASE_URL}/servicerequests`, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${data.token}`
            }
          });
          if (serviceRequestsRes.ok) {
            const requestsData = await serviceRequestsRes.json();
            setServiceRequests(requestsData);
          }
        } catch (reqError) {
          console.warn("Could not fetch service requests on signup auto-login", reqError);
        }

        // Resume pending intent if any, otherwise follow signup intent or Home
        if (user.role === 'admin') {
          setPendingScreen(null);
          navigateTo(Screen.Dashboard);
        } else if (pendingScreen !== null) {
          const target = pendingScreen;
          setPendingScreen(null);
          navigateTo(target);
        } else if (extra?.intentRole === 'provider') {
          navigateTo(Screen.Offer);
        } else {
          navigateTo(Screen.Home);
        }
      } else {
        // Fallback if legacy backend (no token)
        navigateTo(Screen.Login);
      }

    } catch (error: any) {
      console.error("Sign up failed", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [navigateTo, pendingScreen]);

  const handlePublishRequest = useCallback(async (
    title: string,
    category: string,
    description: string,
    budget?: number,
    zipCode?: string,
    city?: string,
    department?: string,
    desiredDate?: string,
    latitude?: number,
    longitude?: number
  ) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/servicerequests`, {
      method: 'POST',
      body: JSON.stringify({ title, category, description, budget, desiredDate, zipCode, city, department, latitude, longitude }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to publish service request.');
    }
    setPrefilledRequest(null);
    trackEvent('request_published', { category, city, targetId: String(data.id), userId: currentUser?.id });
    console.log('Service request created:', data);

    // Refresh the list of service requests
    try {
      const serviceRequestsRes = await fetchWithAuth(`${API_BASE_URL}/servicerequests`);
      if (serviceRequestsRes.ok) {
        const requestsData = await serviceRequestsRes.json();
        setServiceRequests(requestsData);
      }
    } catch (error) {
      console.error("Failed to refresh service requests:", error);
    }
  }, [fetchWithAuth]);

  const handlePublishService = useCallback(async (
    title: string,
    description: string,
    category: string,
    price: number,
    zipCode?: string,
    city?: string,
    department?: string,
    priceUnit?: PriceUnit,
    latitude?: number,
    longitude?: number
  ) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/services`, {
      method: 'POST',
      body: JSON.stringify({ title, description, category, price, priceUnit, zipCode, city, department, latitude, longitude }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to publish service.');
    }
    console.log('Service created:', data);
    trackEvent('service_published', { category, city, targetId: String(data.id), userId: currentUser?.id });

    // Refresh the list of services
    try {
      const servicesRes = await fetchWithAuth(`${API_BASE_URL}/services`);
      if (servicesRes.ok) {
        const servicesData = await servicesRes.json();
        setServices(servicesData);
      }
    } catch (error) {
      console.error("Failed to refresh services:", error);
    }
  }, [fetchWithAuth]);


  const handleLogout = useCallback(async () => {
    setCurrentUser(null);
    setConversations([]);

    // Fetch public service requests for the landing/dashboard page instead of clearing it completely
    try {
      const requestsRes = await fetch(`${API_BASE_URL}/servicerequests`);
      if (requestsRes.ok) {
        const requestsData = await requestsRes.json();
        setServiceRequests(requestsData);
      } else {
        setServiceRequests([]); // Fallback to empty if public fetch fails
      }
    } catch (error) {
      console.error("Failed to fetch public requests on logout", error);
      setServiceRequests([]); // Fallback to empty
    }

    localStorage.removeItem('jwtToken'); // Remove token on logout
    navigateTo(Screen.Landing);
  }, [navigateTo]);

  const handleSelectService = useCallback((service: Service) => {
    setSelectedService(service);
    navigateTo(Screen.ServiceDetail, true, { serviceId: service.id, serviceTitle: service.title });
  }, [navigateTo]);

  const handleSelectProvider = useCallback((providerId: string) => {
    setSelectedProviderId(providerId);
    navigateTo(Screen.ProviderProfile, true, { providerId });
  }, [navigateTo]);

  const handleSelectConversation = useCallback(async (conversation: Conversation) => {
    setSelectedConversation(conversation);
    // Fetch latest messages for the selected conversation
    try {
      const messagesRes = await fetchWithAuth(`${API_BASE_URL}/messages/${conversation.id}/messages`);
      if (!messagesRes.ok) {
        throw new Error(`Failed to fetch messages: ${messagesRes.statusText}`);
      }
      const messagesData = await messagesRes.json();
      // Sort messages chronologically by timestamp
      messagesData.sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      const updatedConversation = { ...conversation, messages: messagesData, unread: false };
      setConversations(prev => prev.map(c => c.id === conversation.id ? updatedConversation : c));
      setSelectedConversation(updatedConversation);
      navigateTo(Screen.Chat);
    } catch (error) {
      console.error("Error fetching messages for conversation:", error);
      const errorMessage = `Erreur de chargement des messages: ${error instanceof Error ? error.message : String(error)}`;
      setError(errorMessage);
      alert(errorMessage); // Temporary debugging: Show alert so user sees the error
    }
  }, [fetchWithAuth, navigateTo]);

  const handleStartConversation = useCallback(async (service: Service, initialMessageContent: string) => {
    console.log('App.tsx: handleStartConversation called with service:', service);
    if (!currentUser) {
      console.log("User not logged in, redirecting to SignUp");
      navigateTo(Screen.SignUp);
      return;
    }

    try {
      const response = await fetchWithAuth(`${API_BASE_URL}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          ServiceId: service.id,
          providerId: service.provider.id,
          initialMessageContent,
        }),
      });

      const newConversation = await response.json();
      console.log('Frontend: Received new conversation object:', newConversation);

      if (!response.ok) {
        throw new Error(newConversation.message || 'Failed to start conversation.');
      }

      // If a conversation already existed, the backend returns it. Otherwise, a new one is created.
      // We need to ensure our local state reflects this.
      setConversations(prev => {
        const existingIndex = prev.findIndex(c => c.id === newConversation.id);
        if (existingIndex > -1) {
          // Update existing conversation (e.g., with new messages if any)
          return prev.map((c, index) => index === existingIndex ? newConversation : c);
        } else {
          // Add new conversation to the top
          return [newConversation, ...prev];
        }
      });
      setSelectedConversation(newConversation);
      trackEvent('message_sent', { targetId: String(service.id), category: service.category, city: service.city, userId: currentUser?.id });
      navigateTo(Screen.Chat);

    } catch (error: any) {
      console.error("Error starting conversation:", error);
      setError(error.message);
    }
  }, [currentUser, fetchWithAuth, navigateTo]);

  const handleRespondToRequest = useCallback(async (request: ServiceRequest, initialMessageContent: string) => {
    if (!currentUser) {
      navigateTo(Screen.SignUp);
      return;
    }

    try {
      const response = await fetchWithAuth(`${API_BASE_URL}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          ServiceRequestId: request.id,
          providerId: currentUser.id, // Current user is the provider responding
          initialMessageContent,
        }),
      });

      const newConversation = await response.json();

      if (!response.ok) {
        throw new Error(newConversation.message + (newConversation.error ? `: ${newConversation.error}` : '') || 'Failed to start conversation.');
      }

      setConversations(prev => {
        const existingIndex = prev.findIndex(c => c.id === newConversation.id);
        if (existingIndex > -1) {
          return prev.map((c, index) => index === existingIndex ? newConversation : c);
        } else {
          return [newConversation, ...prev];
        }
      });
      setSelectedConversation(newConversation);
      trackEvent('message_sent', { targetId: String(service.id), category: service.category, city: service.city, userId: currentUser?.id });
      navigateTo(Screen.Chat);

    } catch (error: any) {
      console.error("Error responding to request:", error);
      setError(error.message);
    }
  }, [currentUser, fetchWithAuth, navigateTo]);

  const handleSendMessage = useCallback(async (conversationId: string, messageText: string) => {
    if (!currentUser) return; // Guard against user being null

    try {
      const response = await fetchWithAuth(`${API_BASE_URL}/messages/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content: messageText }),
      });

      const newMessage = await response.json();

      if (!response.ok) {
        throw new Error(newMessage.message || 'Failed to send message.');
      }

      // Update local state with the new message
      setConversations(prev => prev.map(c => {
        if (c.id === conversationId) {
          const updatedConversation = { ...c, messages: [...c.messages, newMessage], lastMessageAt: newMessage.timestamp };
          setSelectedConversation(updatedConversation);
          return updatedConversation;
        }
        return c;
      }));

    } catch (error: any) {
      console.error("Error sending message:", error);
      setError(error.message);
    }
  }, [currentUser, fetchWithAuth]);

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.Landing:
        return (
          <LandingScreen
            navigateTo={navigateTo}
            services={services}
            isLoading={isLoading}
            onSelectService={handleSelectService}
            onSelectCategory={handleCategorySelect}
            onQuickSearch={handleQuickSearchFromLanding}
          />
        );
      case Screen.Login:
        return <LoginScreen navigateTo={navigateTo} onLogin={handleLogin} error={error} isLoading={isLoading} />;
      case Screen.SignUp:
        return <SignUpScreen navigateTo={navigateTo} onSignUp={handleSignUp} error={error} isLoading={isLoading} />;
      case Screen.ForgotPassword:
        return <ForgotPasswordScreen navigateTo={navigateTo} />;
      case Screen.ResetPassword:
        return <ResetPasswordScreen navigateTo={navigateTo} />;
      case Screen.Home:
        if (!currentUser) { navigateTo(Screen.Find); setAuthModal('login'); return null; }
        return <HomeScreen navigateTo={navigateTo} user={currentUser} providers={providers} services={services} onSelectService={handleSelectService} onSelectCategory={handleCategorySelect} filterLocation={filterLocation} />;
      case Screen.Find:
        return (
          <FindServiceScreen
            services={services}
            isLoading={isLoading}
            navigateTo={navigateTo}
            onSelectService={handleSelectService}
            onCreatePrefilledRequest={handleCreatePrefilledRequest}
            initialCategory={selectedCategory}
            user={currentUser}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterLocation={filterLocation}
            onLocationChange={setFilterLocation}
          />
        );
      case Screen.Offer:
        return (
          <OfferServiceScreen
            navigateTo={navigateTo}
            user={currentUser}
            onRequestAuth={(mode) => requestAuthWithIntent(mode, Screen.Offer)}
            onPublishService={handlePublishService}
          />
        );
      case Screen.Profile:
        if (!currentUser) { navigateTo(Screen.Find); setAuthModal('login'); return null; }
        const profileUnreadCount = conversations.filter(c => c.unread).length;
        return <ProfileScreen user={currentUser} onLogout={handleLogout} navigateTo={navigateTo} unreadCount={profileUnreadCount} />;
      case Screen.Legal:
        return <LegalScreen navigateTo={navigateTo} user={currentUser} />;
      case Screen.ServiceDetail:
        if (!selectedService) {
          if (pendingServiceId || isLoading) {
            return (
              <div className="p-4 space-y-4 animate-pulse">
                <div className="h-8 w-1/2 bg-gray-200 rounded-lg"></div>
                <div className="h-6 w-1/3 bg-gray-200 rounded-lg"></div>
                <div className="h-32 w-full bg-white rounded-xl"></div>
              </div>
            );
          }
          navigateTo(Screen.Find);
          return null;
        }
        return (
          <ServiceDetailScreen
            service={selectedService}
            navigateTo={navigateTo}
            onStartConversation={handleStartConversation}
            onSelectProvider={handleSelectProvider}
            user={currentUser}
            filterLocation={filterLocation}
          />
        );
      case Screen.Messages:
        if (!currentUser) { navigateTo(Screen.Find); setAuthModal('login'); return null; }
        return <MessagesScreen conversations={conversations} onSelectConversation={handleSelectConversation} currentUser={currentUser} />;
      case Screen.Chat:
        if (!selectedConversation || !currentUser) { navigateTo(Screen.Messages); return null; }
        return <ChatScreen conversation={selectedConversation} currentUser={currentUser} navigateTo={navigateTo} onSendMessage={handleSendMessage} />;
      case Screen.ProviderDashboard:
        // Now unified as general "Requests View" for everyone
        return (
          <ProviderDashboardScreen
            serviceRequests={serviceRequests}
            isLoading={isLoading}
            navigateTo={navigateTo}
            onRespond={handleRespondToRequest}
            initialCategory={selectedCategory}
            user={currentUser}
            filterLocation={filterLocation}
            onLocationChange={setFilterLocation}
          />
        );
      case Screen.ProviderHome:
        // No longer used, redirecting to Home if somehow reached
        if (!currentUser) { navigateTo(Screen.Find); setAuthModal('login'); return null; }
        navigateTo(Screen.Home);
        return null;
      case Screen.RequestService:
        return (
          <RequestServiceScreen
            navigateTo={navigateTo}
            user={currentUser}
            onRequestAuth={(mode) => requestAuthWithIntent(mode, Screen.RequestService)}
            initialQuery={prefilledRequest?.query}
            initialCategory={prefilledRequest?.category}
            initialLocation={prefilledRequest?.location || filterLocation}
            onPublish={handlePublishRequest}
          />
        );
      case Screen.AccountSettings:
        if (!currentUser) { navigateTo(Screen.Find); setAuthModal('login'); return null; }
        console.log('App: Rendering AccountSettingsScreen');
        return <AccountSettingsScreen user={currentUser} navigateTo={navigateTo} onLogout={handleLogout} onUpdateUser={setCurrentUser} />;
      case Screen.ServiceHistory:
        if (!currentUser) { navigateTo(Screen.Find); setAuthModal('login'); return null; }
        return <ServiceHistoryScreen user={currentUser} serviceRequests={serviceRequests} navigateTo={navigateTo} />;
      case Screen.HelpCenter:
        return <HelpCenterScreen navigateTo={navigateTo} user={currentUser} />;
      case Screen.TrustSafety:
        return <TrustSafetyScreen navigateTo={navigateTo} user={currentUser} />;
      case Screen.ProviderProfile:
        if (!selectedProviderId) {
          navigateTo(Screen.Find);
          return null;
        }
        return (
          <ProviderProfileScreen
            providerId={selectedProviderId}
            user={currentUser}
            navigateTo={navigateTo}
            onSelectService={handleSelectService}
            onRequestAuth={(mode) => requestAuthWithIntent(mode, Screen.ProviderProfile)}
          />
        );
      case Screen.ProviderServices:
        if (!currentUser) { navigateTo(Screen.Find); setAuthModal('login'); return null; }
        return <ProviderServicesScreen user={currentUser} navigateTo={navigateTo} onSelectService={handleSelectService} />;
      case Screen.Dashboard:
        return <DashboardScreen navigateTo={navigateTo} onLogout={handleLogout} />;
      default:
        return (
          <LandingScreen
            navigateTo={navigateTo}
            services={services}
            onSelectService={handleSelectService}
            onSelectCategory={handleCategorySelect}
            onQuickSearch={handleQuickSearchFromLanding}
          />
        );
    }
  };

  const NavItem: React.FC<{ screen: Screen; icon: React.ReactNode; label: string; hasNotification?: boolean }> = ({ screen, icon, label, hasNotification }) => (
    <button
      onClick={() => navigateTo(screen)}
      className={`relative flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${currentScreen === screen ? 'text-teal-500' : 'text-gray-500 hover:text-teal-600'
        }`}
    >
      <div className="relative">
        {icon}
        {hasNotification && (
          <div className="absolute -top-2 -right-2 bg-white rounded-full p-0.5 border border-white">
            <BellIcon className="w-4 h-4 text-red-500 fill-current" />
          </div>
        )}
      </div>
      <span className="text-xs mt-1">{label}</span>
    </button>
  );

  const hasUnreadMessages = conversations.some(c => c.unread);

  const renderMainNav = () => (
    <div className="flex justify-around items-center h-16">
      <NavItem screen={Screen.Home} icon={<HomeIcon className="w-6 h-6" />} label="Accueil" />
      <NavItem screen={Screen.Find} icon={<SearchIcon className="w-6 h-6" />} label="Trouver" />
      <NavItem screen={Screen.ProviderDashboard} icon={<ClipboardListIcon className="w-6 h-6" />} label="Demandes" />
      <NavItem screen={Screen.Messages} icon={<MessageSquareIcon className="w-6 h-6" />} label="Messages" hasNotification={hasUnreadMessages} />
      <NavItem screen={Screen.Offer} icon={<PlusCircleIcon className="w-6 h-6" />} label="Proposer" />
      <NavItem screen={Screen.Profile} icon={<UserIcon className="w-6 h-6" />} label="Profil" />
    </div>
  );

  const renderGuestNav = () => (
    <div className="flex justify-around items-center h-16">
      <NavItem screen={Screen.Find} icon={<SearchIcon className="w-6 h-6" />} label="Offres" />
      <NavItem screen={Screen.ProviderDashboard} icon={<ClipboardListIcon className="w-6 h-6" />} label="Demandes" />
      <NavItem screen={Screen.Login} icon={<UserIcon className="w-6 h-6" />} label="Connexion" />
    </div>
  );

  const showHeader = currentScreen !== Screen.Landing && 
                     currentScreen !== Screen.Login && 
                     currentScreen !== Screen.SignUp && 
                     currentScreen !== Screen.ForgotPassword && 
                     currentScreen !== Screen.ResetPassword &&
                     currentScreen !== Screen.Chat;

  const isAdminDashboard = currentScreen === Screen.Dashboard;

  return (
    <div className={`${isAdminDashboard ? 'max-w-6xl w-full' : 'max-w-md'} mx-auto bg-gray-100 shadow-lg h-screen flex flex-col font-sans relative`}>
      {/* App Header with Logo, Location Pill (Option 1) & Hamburger Menu */}
      {showHeader && (
        <AppHeader
          user={currentUser}
          currentLocation={filterLocation}
          onLocationChange={setFilterLocation}
          onOpenMenu={() => setIsDrawerOpen(true)}
          searchTerm={searchTerm}
          onSearchChange={(val) => {
            setSearchTerm(val);
            if (val.trim() !== '' && selectedCategory !== 'Tous') {
              setSelectedCategory('Tous');
            }
          }}
          onSearchFocus={() => {
            if (currentScreen !== Screen.Find) {
              navigateTo(Screen.Find);
            }
          }}
          onLogoClick={() => navigateTo(currentUser ? Screen.Home : Screen.Landing)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">{renderScreen()}</main>

      {/* Sidebar Drawer Menu */}
      <SidebarDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={currentUser}
        currentScreen={currentScreen}
        navigateTo={navigateTo}
        onLogout={handleLogout}
        hasUnreadMessages={hasUnreadMessages}
      />

      {((currentUser && currentUser.role !== 'admin') || (!currentUser && currentScreen !== Screen.Landing && currentScreen !== Screen.Login && currentScreen !== Screen.SignUp && currentScreen !== Screen.ForgotPassword && currentScreen !== Screen.ResetPassword)) && (
        <footer className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 shadow-t-strong z-20">
          {currentUser ? renderMainNav() : renderGuestNav()}
        </footer>
      )}

      <AuthModal
        isOpen={authModal !== null}
        type={authModal || 'login'}
        onClose={() => setAuthModal(null)}
        setType={setAuthModal}
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        error={error}
        isLoading={isLoading}
        appNavigateTo={navigateTo}
      />

      <CookieBanner navigateTo={navigateTo} />
    </div>
  );
};

export default App;