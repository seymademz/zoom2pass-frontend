import React, { useState } from 'react';
import { 
    createShopifyCustomer, 
    createShopifyCustomerAccessToken 
} from './shopify.jsx'; 
import { 
    MOCK_BACKEND_VALIDATION 
} from './MockBackendServices.jsx'; 

// ==========================================================
// 0. API CONFIGURATION
// ==========================================================
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : 'https://driving-course-backend.onrender.com';

// ==========================================================
// 1. LOCAL STYLES (Auth-specific)
// ==========================================================

const BASE_COLORS = {
    darkBlue: '#131A28',
    blackBg: '#1A2333',
    gold: '#FDC800',
    white: '#FFFFFF',
    lightGray: '#B0BEC5',
    redSale: '#FF4D4F',
};

const authStyles = {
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
};


// ==========================================================
// 2. AUTH PAGE COMPONENT
// ==========================================================

const AuthPage = ({ 
    navigateToPortal, 
    navigateToSignUp, 
    navigateToLogin, 
    currentView, 
    setAuthError, 
    setLoginRole
}) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [referenceNumber, setReferenceNumber] = useState('');
    const [adiNumber, setAdiNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState('student'); 
    const [formError, setFormError] = useState('');

    const s = authStyles;
    
    const resetForm = () => {
        setEmail('');
        setPassword('');
        setFirstName('');
        setLastName('');
        setMobileNumber('');
        setReferenceNumber('');
        setAdiNumber('');
        setFormError('');
    };

    const handleNavigate = (newView) => {
        resetForm();
        if (newView === 'signup') {
            navigateToSignUp();
        } else {
            navigateToLogin();
        }
    }

    const handleSubmit = async (isLogin) => {
        setFormError('');
        setLoading(true);

        if (isLogin) {
            // --- LOGIN LOGIC ---
            if (!email || !password) {
                setFormError('Email and password are required for login.');
                setLoading(false);
                return;
            }
            try {
                const accessToken = await createShopifyCustomerAccessToken(email, password);
                
                if (accessToken) {
                    const cleanEmail = email.toLowerCase().trim();
                    
                    // --- UPDATED: FETCH ROLE FROM BACKEND API (Cross-Device) ---
                    let userRole = 'student'; // Default fallback
                    try {
                        const roleResponse = await fetch(`${API_BASE_URL}/api/users/role/${cleanEmail}`);
                        if (roleResponse.ok) {
                            const roleData = await roleResponse.json();
                            userRole = roleData.role;
                        }
                    } catch (err) {
                        console.error("Error fetching role from DB, using fallback.");
                    }
                    
                    await navigateToPortal(accessToken, null, userRole); 
                    resetForm();
                }
            } catch (e) {
                setFormError(e.message || 'An unexpected error occurred during login.');
            } finally {
                setLoading(false);
            }
        } else {
            // --- SIGN UP LOGIC ---
            if (!email || !password || !firstName || !lastName || 
                (role === 'student' && !referenceNumber) ||
                (role === 'instructor' && !adiNumber)
            ) {
                setFormError('Please fill in all required fields.');
                setLoading(false);
                return;
            }

            try {
                // 1. Mock Backend Validation 
                const validationInput = role === 'student' ? { referenceNumber } : { adiNumber };
                await MOCK_BACKEND_VALIDATION(role, validationInput);
                
                // 2. Create Customer in Shopify
                await createShopifyCustomer({
                    email,
                    password,
                    firstName,
                    lastName,
                    phone: mobileNumber,
                });
                
                // 3. --- UPDATED: REGISTER USER IN BACKEND DB (Cross-Device) ---
                const cleanEmail = email.toLowerCase().trim();
                const registerResponse = await fetch(`${API_BASE_URL}/api/users/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: cleanEmail,
                        firstName,
                        lastName,
                        role
                    })
                });
                
                if (!registerResponse.ok) {
                     throw new Error(`Registration failed on server.`);
                }

                // 4. IMMEDIATE LOGIN
                const accessToken = await createShopifyCustomerAccessToken(email, password);

                // 5. Success and Portal Redirect
                setAuthError(`Account created and logged in!`); 
                await navigateToPortal(accessToken, null, role); 
                
            } catch (e) {
                setFormError(e.message || 'Registration failed. Check details or contact support.');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleRoleChange = (newRole) => {
        setRole(newRole);
        resetForm();
        setLoginRole(newRole); 
    };

    const renderSignUpForm = () => (
        <>
            <h2 style={s.authTitle}>Create Your Account</h2>
            <div style={s.authTabContainer}>
                <button 
                    style={{...s.authTabButton, ...(role === 'student' ? s.authTabActive : {})}} 
                    onClick={() => handleRoleChange('student')}
                >
                    Student
                </button>
                <button 
                    style={{...s.authTabButton, ...(role === 'instructor' ? s.authTabActive : {})}} 
                    onClick={() => handleRoleChange('instructor')}
                >
                    Instructor
                </button>
            </div>

            <input style={s.authInput} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input style={s.authInput} type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            <input style={s.authInput} type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            <input style={s.authInput} type="text" placeholder="Mobile Number (Optional)" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} />
            <input style={s.authInput} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />

            {/* Role-Specific Fields */}
            {role === 'student' ? (
                <input style={s.authInput} type="text" placeholder="Course Reference Number (Testing: Z2P-VALID-REF)" value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} />
            ) : (
                <input style={s.authInput} type="text" placeholder="DVSA ADI Number (Testing: ADI123456)" value={adiNumber} onChange={(e) => setAdiNumber(e.target.value)} />
            )}

            <button style={s.authPrimaryButton} onClick={() => handleSubmit(false)} disabled={loading}>
                {loading ? 'Processing...' : 'SIGN UP & LOGIN'}
            </button>
            <p style={s.authLinkText}>
                Already have an account? <span onClick={() => handleNavigate('login')} style={s.authLink}>Log in</span>
            </p>
        </>
    );

    const renderLoginForm = () => (
        <>
            <h2 style={s.authTitle}>Log In</h2>
            <input style={s.authInput} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input style={s.authInput} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />

            <button style={s.authPrimaryButton} onClick={() => handleSubmit(true)} disabled={loading}>
                {loading ? 'Logging In...' : 'LOG IN'}
            </button>
            
            <p style={s.authLinkText}>
                Don't have an account? <span onClick={() => handleNavigate('signup')} style={s.authLink}>Sign up</span>
            </p>
        </>
    );

    return (
        <div style={s.authContainer}>
            <div style={s.authForm}>
                {formError && <p style={s.authErrorText}>{formError}</p>}
                {currentView === 'login' ? renderLoginForm() : renderSignUpForm()}
            </div>
        </div>
    );
};

export default AuthPage;