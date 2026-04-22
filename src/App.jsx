// App.jsx (FIXED: PERMANENT LOGIN ON REFRESH)

import React, { useState, useEffect } from 'react';
import { 
  Routes, 
  Route, 
  useNavigate,
  useLocation
} from 'react-router-dom'; 

// --- Import separated components and services using the /pages path ---
import AuthPage from './pages/AuthPage.jsx';
import PortalRouter from './pages/PortalRouter.jsx';
import CourseSelectionPage from './pages/CourseSelectionPage.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx'; // Import new page

import {
  getCustomerDetails,
  fetchShopifyProducts
} from './pages/shopify.jsx';

import {
  dbCreateUser,
  dbGetRoleByEmail,
  MOCK_BACKEND_VALIDATION
} from './pages/MockBackendServices.jsx';

// ==========================================================
// 2. STYLES (Centralized in App.jsx and passed to children)
// ==========================================================

const BASE_COLORS = {
  darkBlue: '#131A28',
  blackBg: '#1A2333',
  gold: '#FDC800',
  white: '#FFFFFF',
  lightGray: '#B0BEC5',
  redSale: '#FF4D4F',
  greenAccent: '#00B140',
};

const portalStyles = {
  // Auth Page Styles
  authContainer: {
    minHeight: '80vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '2rem',
    backgroundColor: BASE_COLORS.blackBg,
  },
  authForm: {
    width: '100%',
    maxWidth: '400px',
    padding: '2rem',
    backgroundColor: BASE_COLORS.darkBlue,
    borderRadius: '8px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
    textAlign: 'center',
  },
  authTitle: {
    color: BASE_COLORS.white,
    fontSize: '1.8rem',
    marginBottom: '1.5rem',
  },
  authInput: {
    width: 'calc(100% - 20px)',
    padding: '12px 10px',
    margin: '0.5rem 0',
    borderRadius: '4px',
    border: '1px solid #334155',
    backgroundColor: '#1A2333',
    color: BASE_COLORS.white,
  },
  authPrimaryButton: {
    width: '100%',
    padding: '12px 20px',
    marginTop: '1rem',
    backgroundColor: BASE_COLORS.gold,
    color: BASE_COLORS.darkBlue,
    fontWeight: 'bold',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  authLinkText: {
    color: BASE_COLORS.lightGray,
    fontSize: '0.9rem',
    marginTop: '1rem',
  },
  authLink: {
    color: BASE_COLORS.gold,
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  authErrorText: {
    color: BASE_COLORS.redSale,
    marginBottom: '1rem',
  },
  authTabContainer: {
    display: 'flex',
    marginBottom: '1rem',
    width: '100%',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  authTabButton: {
    flex: 1,
    padding: '10px',
    border: 'none',
    background: '#1A2333',
    color: BASE_COLORS.lightGray,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  authTabActive: {
    background: BASE_COLORS.gold,
    color: BASE_COLORS.darkBlue,
    fontWeight: 'bold',
  },

  // Portal Base Styles
  portalContainer: {
    backgroundColor: BASE_COLORS.blackBg,
    minHeight: '100vh',
    padding: '2rem 1rem',
  },
  portalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    paddingBottom: '1rem',
    borderBottom: `1px solid #334155`,
  },
  portalWelcome: {
    fontSize: '1.8rem',
    fontWeight: '800',
    color: BASE_COLORS.gold,
    margin: 0,
  },
  portalLogoutBtn: {
    background: 'none',
    border: `1px solid ${BASE_COLORS.lightGray}`,
    color: BASE_COLORS.lightGray,
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  portalGrid: {
    display: 'grid',
    gap: '1.5rem',
    gridTemplateColumns: '1fr',
  },
  portalCard: {
    backgroundColor: BASE_COLORS.darkBlue,
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
  },
  portalActionBtn: {
    padding: '0.5rem 0.75rem',
    border: 'none',
    borderRadius: '4px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    flexGrow: 1,
    whiteSpace: 'nowrap',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    width: '100%',
  },

  // Progress Bar Styles
  progressBarContainer: {
    backgroundColor: '#334155',
    borderRadius: '10px',
    height: '15px',
    overflow: 'hidden',
    marginBottom: '0.5rem',
  },
  progressBarFill: {
    height: '100%',
    transition: 'width 0.5s ease-in-out',
  },

  // Styles for Course Selection Page
  courseSelectionContainer: {
    padding: '3rem 1rem',
    backgroundColor: BASE_COLORS.blackBg,
    minHeight: '90vh',
  },
  courseSelectionTitle: {
    fontSize: '2rem',
    fontWeight: '800',
    color: BASE_COLORS.white,
    textAlign: 'center',
    marginBottom: '2rem',
    paddingBottom: '1rem',
    borderBottom: `1px solid ${BASE_COLORS.darkBlue}`,
  },
  toggleContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '2rem',
    backgroundColor: BASE_COLORS.darkBlue,
    borderRadius: '8px',
    padding: '0.5rem',
    maxWidth: '400px',
    margin: '0 auto 1.5rem',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.3)',
  },
  toggleButton: {
    flex: 1,
    padding: '12px 20px',
    fontSize: '1rem',
    fontWeight: '700',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    backgroundColor: 'transparent',
    color: BASE_COLORS.lightGray,
  },
  toggleActive: {
    backgroundColor: BASE_COLORS.gold,
    color: BASE_COLORS.darkBlue,
    fontWeight: 'bold',
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
  },
  feeToggleBox: {
    maxWidth: '400px',
    margin: '0 auto 1.5rem',
    padding: '1rem 0',
    borderBottom: `1px solid #334155`,
  },
  feeToggleLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: BASE_COLORS.white,
    cursor: 'pointer',
    marginBottom: '0.5rem',
  },
  feeToggleCheckbox: {
    width: '20px',
    height: '20px',
    backgroundColor: BASE_COLORS.darkBlue,
    border: `1px solid ${BASE_COLORS.lightGray}`,
    appearance: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    position: 'relative',
    transition: 'background-color 0.2s',
  },
  feeToggleChecked: {
    backgroundColor: BASE_COLORS.gold,
  },
};

// ==========================================================
// 6. MAIN APP COMPONENT (Router and State Management)
// ==========================================================

const App = () => {
  const [authView, setAuthView] = useState('login');
  const [user, setUser] = useState(null);
  const [authMessage, setAuthMessage] = useState('');
  const [loginRole, setLoginRole] = useState('student');

  const [products, setProducts] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // --- NEW: Restore User Session on Page Load ---
  useEffect(() => {
    const savedUser = localStorage.getItem('z2p_user');
    const savedRole = localStorage.getItem('z2p_role');
    if (savedUser && savedRole) {
      setUser(JSON.parse(savedUser));
      setLoginRole(savedRole);
    }
  }, []);

  // --- API Fetch Logic (Unchanged) ---
  useEffect(() => {
    const fetchAndSetProducts = async () => {
      try {
        setIsLoading(true);
        const productsData = await fetchShopifyProducts();
        setProducts(productsData);
      } catch (err) {
        setError(err.message || "Failed to fetch products.");
      } finally {
        setIsLoading(false);
      }
    };
    if (products === null) fetchAndSetProducts();
  }, [products]);

  // --- Navigation logic that handles "Remember Me" ---
  const handlePortalClick = (role) => {
    if (user && loginRole === role) {
      navigate('/portal');
    } else {
      setAuthMessage('');
      setAuthView('login');
      setLoginRole(role);
      navigate('/auth');
    }
  };

  const navigateToPortal = async (customerAccessToken, mockUser = null, enforcedRole) => {
    try {
      let customerDetails;
      if (mockUser) {
        customerDetails = mockUser;
      } else {
        customerDetails = await getCustomerDetails(customerAccessToken);
      }

      if (customerDetails) {
        setLoginRole(enforcedRole);
        customerDetails.tags = [enforcedRole];
        setUser(customerDetails);
        
        // --- NEW: Save to LocalStorage so refresh doesn't log out ---
        localStorage.setItem('z2p_user', JSON.stringify(customerDetails));
        localStorage.setItem('z2p_role', enforcedRole);

        navigate('/portal');
        const roleMessage = enforcedRole === 'instructor' ? 'Instructor' : 'Student';
        setAuthMessage(`Login successful! Welcome, ${customerDetails.firstName} (${roleMessage}).`);
      } else {
        setAuthMessage("Could not retrieve customer details.");
        navigate('/auth');
      }
    } catch (e) {
      setAuthMessage("Failed to verify user role.");
      navigate('/auth');
    }
  };

  const navigateToHome = () => {
    setAuthMessage('');
    navigate('/');
  };

  // --- NEW: Clear LocalStorage on Logout ---
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('z2p_user');
    localStorage.removeItem('z2p_role');
    setAuthMessage('Logged out successfully.');
    navigate('/');
  };

  const navigateToCourseSelection = () => navigate('/courses');
  
  const navigateToProduct = (productIdOrGID) => {
    let cleanId = productIdOrGID;
    if (typeof productIdOrGID === 'string' && productIdOrGID.startsWith('gid://shopify/')) {
        cleanId = productIdOrGID.split('/').pop();
    }
    navigate(`/product/${cleanId}`);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
        @import url('https://cdn.jsdelivr.net/npm/remixicon@4.2.0/fonts/remixicon.css');

        :root {
          --color-dark-blue: #131A28;
          --color-black-bg: #1A2333;
          --color-gold: #FDC800;
          --color-white: #FFFFFF;
          --color-light-gray: #B0BEC5;
          --color-red-sale: #FF4D4F;
          --color-green-accent: #00B140;
          --color-footer-bg: #101620;
          --color-footer-text: #B0BEC5;
          --color-footer-heading: #FFFFFF;
        }

        body, html {
          margin: 0; padding: 0; box-sizing: border-box;
          font-family: 'Inter', sans-serif;
          background-color: var(--color-black-bg);
          color: var(--color-white);
          line-height: 1.5; overflow-x: hidden;
        }

        .announcement-bar-final { background-color: var(--color-gold); color: var(--color-dark-blue); font-size: 0.8rem; font-weight: 600; padding: 0.5rem 1rem; white-space: nowrap; overflow: hidden; }
        .announcement-content-final { display: inline-block; padding-left: 100%; animation: scroll-text 30s linear infinite; }
        .announcement-content-final span { padding-right: 1rem; }
        @keyframes scroll-text { from { transform: translateX(0); } to { transform: translateX(-100%); } }

        .main-nav-final { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1rem; background-color: var(--color-dark-blue); position: relative; z-index: 10; }
        .nav-menu-icons-final { display: flex; align-items: center; gap: 1.5rem; font-size: 1.5rem; }
        .nav-links-right-final { display: flex; align-items: center; gap: 1.5rem; }
        .portal-button { background-color: transparent; color: var(--color-white); border: 1px solid var(--color-white); padding: 0.5rem 0.75rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: background-color 0.2s ease, border-color 0.2s ease; text-decoration: none; white-space: nowrap; }
        .portal-button:hover { background-color: var(--color-white); color: var(--color-dark-blue); }
        .student-portal-btn, .instructor-portal-btn { display: none; }
        .mobile-user-icon { font-size: 1.5rem; display: block; }
        .nav-contact-final { display: none; color: var(--color-white); text-decoration: none; font-weight: 600; font-size: 1rem; }
        .logo-text-final { font-size: 1.5rem; font-weight: 800; color: var(--color-white); flex-grow: 1; text-align: center; }

        .hero-section-final { position: relative; width: 100%; overflow: hidden; display: flex; flex-direction: column; align-items: center; background-color: var(--color-black-bg); padding: 0; }
        .hero-image-container-final { width: 100%; z-index: 1; position: relative; }
        .hero-image-container-final img { width: 100%; height: auto; min-height: 250px; object-fit: cover; object-position: 50% 25%; }
        .image-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.4); z-index: 2; }
        .hero-content-overlay-final { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 1rem; text-align: center; z-index: 10; padding-top: 5rem; }
        .hero-heading-final { font-size: 1rem; font-weight: 700; line-height: 1.4; margin: 0 0 1rem; max-width: 600px; }
        .search-bar-container-final { display: flex; width: 100%; max-width: 350px; border-radius: 9999px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin-top: 1.5rem; }
        .postcode-input-final { flex-grow: 1; padding: 0.75rem 1.5rem; border: none; outline: none; font-size: 1rem; color: #333; }
        .postcode-input-final::placeholder { color: #888; }
        .find-course-btn-final { background-color: var(--color-gold); color: var(--color-dark-blue); font-weight: bold; padding: 0.75rem 1.5rem; border: none; cursor: pointer; transition: background-color 0.2s ease; }

        .best-sellers-section-final { padding: 2rem 1rem; background-color: var(--color-black-bg); }
        .best-sellers-header-final { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 0.5rem; }
        .best-sellers-title-final { font-size: 1.5rem; font-weight: 700; margin: 0; }
        .best-sellers-controls-final { display: flex; align-items: center; gap: 0.5rem; }
        .view-all-link-final { color: var(--color-gold); text-decoration: none; font-size: 0.9rem; }

        .product-card-container-final { display: grid; gap: 1rem; margin-top: 1rem; grid-template-columns: repeat(1, 1fr); }
        .product-card-final { background-color: var(--color-dark-blue); border-radius: 8px; overflow: hidden; position: relative; padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; }
        .product-icon-final { font-size: 3rem; color: var(--color-gold); text-align: center; margin-bottom: 1rem; }
        .product-text-content-final { text-align: center; margin-bottom: 1rem; }
        .product-title-final { font-size: 1.25rem; font-weight: 700; margin: 0; }
        .product-subtitle-final { font-size: 0.875rem; color: var(--color-light-gray); margin: 0.25rem 0; }
        .product-price-final { text-align: center; font-size: 2rem; font-weight: 800; color: var(--color-white); margin-bottom: 0.5rem; }
        .product-prices-bottom-final { text-align: center; }
        .price-strike-final { font-size: 0.9rem; color: var(--color-red-sale); text-decoration: line-through; margin-left: 0.25rem; font-weight: 600; }
        .discount-badge-final { display: inline-block; background-color: var(--color-red-sale); color: white; font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.4rem; border-radius: 4px; margin-left: 0.4rem; vertical-align: middle; }
        .save-badge-final { position: absolute; top: 1rem; left: 1rem; background-color: var(--color-gold); color: var(--color-dark-blue); font-size: 0.75rem; font-weight: 600; padding: 0.25rem 0.5rem; border-radius: 4px; }
        .book-now-btn-final { background-color: var(--color-gold); color: var(--color-dark-blue); font-weight: 700; padding: 0.75rem; width: 100%; border: none; border-radius: 9999px; cursor: pointer; transition: background-color 0.2s ease; margin-top: 1rem; }

        .testimonials-section { background-color: #000; color: white; padding: 4rem 1rem; text-align: center; position: relative; }
        .testimonials-content { position: relative; padding-bottom: 2rem; }
        .testimonials-heading { font-size: 1.75rem; font-weight: 800; margin-bottom: 2rem; color: #fff; text-shadow: 0 0 20px rgba(255, 255, 255, 0.8), 0 0 30px rgba(255, 255, 255, 0.6), 0 0 40px rgba(255, 255, 255, 0.4); }
        .testimonial-card { background-color: #1a1a1a; padding: 1.5rem; border-radius: 8px; text-align: left; position: relative; border: 1px solid #333; display: flex; flex-direction: column; justify-content: space-between; min-height: 180px; }
        .star-rating { color: #FFC107; margin-bottom: 0.5rem; }
        .star-rating i { margin-right: 2px; }
        .testimonial-quote { font-size: 1rem; font-weight: 400; margin: 0; line-height: 1.4; flex-grow: 1; }
        .testimonial-author { font-size: 0.8rem; font-weight: 600; color: #999; margin-top: 0.5rem; }

        .desktop-testimonials { display: none; }
        .testimonials-grid-first-two-rows { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; align-items: stretch; }
        .testimonials-grid-last-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; align-items: stretch; -webkit-mask-image: linear-gradient(to bottom, black 50%, transparent 100%); mask-image: linear-gradient(to bottom, black 50%, transparent 100%); }
        .testimonial-card-2, .testimonial-card-5 { transform: translateY(-1rem); }
        .testimonials-mobile-wrapper { display: block; overflow-y: hidden; position: relative; max-height: 700px; padding: 0 2rem; }
        .mobile-testimonials { display: grid; grid-template-columns: 1fr; gap: 1rem; overflow-y: scroll; -ms-overflow-style: none; scrollbar-width: none; height: 100%; }
        .mobile-testimonials::-webkit-scrollbar { display: none; }
        .mobile-fade-bottom { height: 200px; width: 100%; background: linear-gradient(to top, #000, transparent); position: absolute; bottom: 0; left: 0; z-index: 1; pointer-events: none; }
        .testimonials-grid-first-two-rows, .testimonials-grid-last-row { margin-bottom: 0.75rem; }

        .site-footer { background-color: var(--color-footer-bg); color: var(--color-footer-text); padding: 3rem 1rem 1rem; font-size: 0.9rem; }
        .footer-content { display: flex; flex-direction: column; gap: 2rem; margin-bottom: 2rem; }
        .footer-section h4 { color: var(--color-footer-heading); font-size: 1rem; font-weight: 700; margin-bottom: 1rem; border-bottom: 1px solid #333; padding-bottom: 0.5rem; }
        .footer-logo { font-size: 1.8rem; font-weight: 800; color: var(--color-white); margin: 0 0 0.5rem; }
        .footer-tagline { font-size: 0.9rem; color: var(--color-gold); margin: 0 0 1rem; }
        .footer-detail { display: flex; align-items: center; margin: 0.5rem 0; }
        .footer-detail i { font-size: 1.1rem; margin-right: 0.5rem; color: var(--color-gold); }
        .footer-links ul { list-style: none; padding: 0; margin: 0; }
        .footer-links li { margin-bottom: 0.5rem; }
        .footer-link { color: var(--color-footer-text); text-decoration: none; transition: color 0.2s ease; }
        .footer-link:hover { color: var(--color-gold); }
        .footer-social { margin-top: 1rem; display: flex; gap: 1rem; font-size: 1.5rem; }
        .footer-social a { color: var(--color-footer-text); transition: color 0.2s ease; }
        .footer-social a:hover { color: var(--color-gold); }
        .footer-bottom { padding-top: 1rem; border-top: 1px solid #333; text-align: center; }
        .footer-payment { margin-bottom: 1rem; display: flex; flex-direction: column; align-items: center; }
        .footer-payment span { font-weight: 600; margin-bottom: 0.5rem; }
        .payment-icons { display: flex; gap: 1rem; font-size: 2rem; color: var(--color-white); }
        .payment-text { font-size: 0.8rem; font-weight: 800; color: var(--color-white); background-color: #333; padding: 0.5rem 0.6rem; border-radius: 4px; line-height: 1; align-self: center; }
        .footer-copyright { margin: 1rem 0 0; font-size: 0.8rem; color: #777; }

        @media (min-width: 480px) {
          .student-portal-btn, .instructor-portal-btn { display: block; }
          .mobile-user-icon { display: none; }
          .nav-links-right-final { gap: 0.75rem; }
        }
        @media (min-width: 768px) {
          .main-nav-final { padding: 1rem 3rem; }
          .nav-menu-icons-final { display: none; }
          .logo-text-final { text-align: left; }
          .nav-links-right-final { display: flex; flex-grow: 1; justify-content: flex-end; gap: 1.5rem; }
          .nav-contact-final { display: block; }
          .student-portal-btn, .instructor-portal-btn { display: block; font-size: 0.9rem; }
          .mobile-user-icon { display: none; }
          .nav-links-right-final i.ri-shopping-cart-2-line { font-size: 1.5rem; }
          .hero-image-container-final img { min-height: 400px; object-position: 50% 50%; }
          .hero-heading-final { font-size: 2.5rem; }
          .search-bar-container-final { max-width: 600px; }
          .best-sellers-section-final { padding: 2rem 3rem; }
          .product-card-container-final { grid-template-columns: repeat(3, 1fr); }
          .desktop-testimonials { display: block; }
          .testimonials-grid-last-row { -webkit-mask-image: linear-gradient(to bottom, black 50%, transparent 100%); mask-image: linear-gradient(to bottom, black 50%, transparent 100%); }
          .mobile-testimonials, .testimonials-mobile-wrapper { display: none; }
          .site-footer { padding: 4rem 3rem 1.5rem; }
          .footer-content { flex-direction: row; justify-content: space-between; align-items: flex-start; text-align: left; }
          .footer-section { flex-basis: 20%; }
          .footer-contact-info { flex-basis: 30%; }
          .footer-section h4 { border-bottom: none; padding-bottom: 0; }
          .footer-bottom { display: flex; justify-content: space-between; align-items: center; text-align: left; }
          .footer-payment { flex-direction: row; margin-bottom: 0; }
          .footer-payment span { margin-bottom: 0; margin-right: 1rem; }
          .footer-copyright { margin: 0; }
        }
      `}</style>

      <div className="app-container-final">
        <div className="announcement-bar-final">
          <div className="announcement-content-final">
            <span>Get an extra 5% off! · Flexible courses · Fast-track tests · Money-Back Guarantee ·</span>
          </div>
        </div>

        <nav className="main-nav-final">
          <div className="nav-menu-icons-final">
            <i className="ri-menu-line"></i>
            <i className="ri-search-line"></i>
          </div>
          <div className="nav-logo-container">
            <h1 className="logo-text-final" onClick={navigateToHome} style={{ cursor: 'pointer' }}>Zoom2Pass</h1>
          </div>
          <div className="nav-links-right-final">
            <a href="#" className="nav-contact-final">0333 123 4949</a>
            <a href="#" className="portal-button student-portal-btn" onClick={(e) => { e.preventDefault(); handlePortalClick('student'); }}>Student Portal</a>
            <a href="#" className="portal-button instructor-portal-btn" onClick={(e) => { e.preventDefault(); handlePortalClick('instructor'); }}>Instructor Portal</a>
            <i className="ri-user-3-line mobile-user-icon" onClick={(e) => { e.preventDefault(); handlePortalClick('student'); }}></i>
            <i className="ri-shopping-cart-2-line"></i>
          </div>
        </nav>

        <div className="main-content">
          <Routes>
              <Route path="/" element={<HomePage products={products || []} isLoading={isLoading} error={error} navigateToCourseSelection={navigateToCourseSelection} navigateToProduct={navigateToProduct} portalStyles={portalStyles} BASE_COLORS={BASE_COLORS} />}/>
              <Route path="/courses" element={<CourseSelectionPage products={products || []} navigateToHome={navigateToHome} portalStyles={portalStyles} BASE_COLORS={BASE_COLORS} />}/>
              <Route path="/product/:productId" element={<ProductDetailPage products={products || []} BASE_COLORS={BASE_COLORS} portalStyles={portalStyles} />}/>
              <Route path="/auth" element={<AuthPage navigateToPortal={navigateToPortal} navigateToSignUp={() => setAuthView('signup')} navigateToLogin={() => setAuthView('login')} currentView={authView} setAuthError={setAuthMessage} setLoginRole={setLoginRole} dbGetRoleByEmail={dbGetRoleByEmail} dbCreateUser={dbCreateUser} MOCK_BACKEND_VALIDATION={MOCK_BACKEND_VALIDATION} portalStyles={portalStyles} BASE_COLORS={BASE_COLORS} />}/>
              <Route path="/portal/*" element={user ? <PortalRouter user={user} navigateToHome={handleLogout} enforcedRole={loginRole} portalStyles={portalStyles} BASE_COLORS={BASE_COLORS} /> : <AuthPage navigateToPortal={navigateToPortal} navigateToSignUp={() => setAuthView('signup')} navigateToLogin={() => setAuthView('login')} currentView={authView} setAuthError={setAuthMessage} setLoginRole={setLoginRole} dbGetRoleByEmail={dbGetRoleByEmail} dbCreateUser={dbCreateUser} MOCK_BACKEND_VALIDATION={MOCK_BACKEND_VALIDATION} portalStyles={portalStyles} BASE_COLORS={BASE_COLORS} />} />
              <Route path="*" element={<h2 style={{ padding: '5rem', textAlign: 'center', color: BASE_COLORS.redSale }}>404 - Page Not Found</h2>} />
          </Routes>
        </div>
      </div>
    </>
  );
};

export default App;