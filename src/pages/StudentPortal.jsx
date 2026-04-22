import React, { useState, useEffect, useCallback } from 'react';

// ==========================================================
// 0. API CONFIGURATION
// ==========================================================
// Automatically detects if you are running on localhost or on the web
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000' 
    : 'https://driving-course-backend.onrender.com';

// ==========================================================
// 1. CONSTANTS AND STYLES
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
    portalContainer: {
        backgroundColor: BASE_COLORS.blackBg,
        minHeight: '100vh',
        padding: '2rem 1rem',
        color: BASE_COLORS.white,
        fontFamily: 'Inter, sans-serif'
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
        padding: '0.75rem 1rem',
        border: 'none',
        borderRadius: '4px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        width: '100%',
        fontSize: '1rem'
    },
    progressBarContainer: { 
        backgroundColor: '#334155', 
        borderRadius: '10px', 
        height: '15px', 
        overflow: 'hidden',
        marginBottom: '0.5rem',
        marginTop: '1rem'
    },
    progressBarFill: { 
        height: '100%', 
        transition: 'width 0.5s ease-in-out' 
    },
    noteItem: {
        borderBottom: '1px solid #334155',
        padding: '1rem 0',
    }
};

// ==========================================================
// 2. MAIN COMPONENT
// ==========================================================

const StudentPortal = ({ user, navigateToHome }) => {
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [hasAttempted, setHasAttempted] = useState(false);
    const s = portalStyles;

    // Fetch student's course based on their login email
    const fetchStudentData = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/assignments/student/${user.email}`);
            const data = await response.json();
            
            if (response.ok) {
                setCourse(data);
            } else {
                // If 404 or other error, we set course to null so we can show the "Empty State"
                setCourse(null);
            }
        } catch (err) {
            console.error("Network Error:", err);
            setCourse(null);
        } finally {
            setLoading(false);
            setHasAttempted(true);
        }
    }, [user.email]);

    useEffect(() => {
        fetchStudentData();
    }, [fetchStudentData]);

    // --- Calculation Helpers ---
    const getProgressData = () => {
        if (!course) return { total: 0, completed: 0, percent: 0 };
        
        const hoursRegex = /(\d+)\s*(hour|hor)?s?/i;
        const match = course.course_title.match(hoursRegex);
        const total = match ? parseInt(match[1], 10) : 0;
        const completed = parseInt(course.lessons_completed || 0, 10);
        const percent = total > 0 ? Math.min(Math.floor((completed / total) * 100), 100) : 0;
        
        return { total, completed, percent };
    };

    // 1. Loading State
    if (loading) {
        return (
            <div style={s.portalContainer}>
                <h2 style={{color: BASE_COLORS.gold, textAlign: 'center', marginTop: '20vh'}}>
                    <i className="ri-loader-4-line ri-spin"></i> Syncing your profile...
                </h2>
            </div>
        );
    }

    // 2. "No Course Found" / Professional Empty State
    if (hasAttempted && !course) {
        return (
            <div style={s.portalContainer}>
                <header style={s.portalHeader}>
                    <div>
                        <h1 style={s.portalWelcome}>Hi, {user.firstName}!</h1>
                        <p style={{color: BASE_COLORS.lightGray, margin: 0}}>Setting up your account</p>
                    </div>
                    <button style={s.portalLogoutBtn} onClick={navigateToHome}>Logout</button>
                </header>

                <div style={{...s.portalCard, textAlign: 'center', padding: '3rem 1.5rem'}}>
                    <i className="ri-information-line" style={{fontSize: '3rem', color: BASE_COLORS.gold}}></i>
                    <h2 style={{marginTop: '1rem'}}>Looking for your course?</h2>
                    <p style={{color: BASE_COLORS.lightGray, lineHeight: '1.6', maxWidth: '400px', margin: '1rem auto'}}>
                        We couldn't find an active booking for **{user.email}** yet. 
                        If you just made a purchase, please allow up to 5 minutes for Shopify to sync with our system.
                    </p>
                    
                    <div style={{marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '300px', margin: '2rem auto 0'}}>
                        <button 
                            style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue}}
                            onClick={fetchStudentData}
                        >
                            <i className="ri-refresh-line"></i> REFRESH DASHBOARD
                        </button>
                        <button 
                            style={{...s.portalActionBtn, backgroundColor: 'transparent', border: `1px solid ${BASE_COLORS.lightGray}`, color: BASE_COLORS.white}}
                            onClick={navigateToHome}
                        >
                            RETURN TO HOME
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // 3. Normal Portal View (If course exists)
    const { total, completed, percent } = getProgressData();

    return (
        <div className="portal-container" style={s.portalContainer}>
             <header style={s.portalHeader}>
                <div>
                    <h1 style={s.portalWelcome}>Welcome, {user.firstName}!</h1>
                    <p style={{color: BASE_COLORS.lightGray, margin: 0, fontSize: '0.9rem'}}>Student Dashboard</p>
                </div>
                <button style={s.portalLogoutBtn} onClick={navigateToHome}>
                    <i className="ri-logout-box-line"></i> Logout
                </button>
            </header>
            
            <div className="portal-grid" style={s.portalGrid}>
                
                {/* Progress Tracker Card */}
                <div style={s.portalCard}>
                    <h2 style={{margin: '0 0 0.5rem'}}>Course Progress</h2>
                    <p style={{color: BASE_COLORS.gold, fontWeight: '700', fontSize: '1.1rem'}}>{course.course_title}</p>
                    
                    <div style={s.progressBarContainer}>
                        <div style={{ ...s.progressBarFill, width: `${percent}%`, backgroundColor: BASE_COLORS.greenAccent }}></div>
                    </div>
                    
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                        <p style={{fontWeight: '600', margin: 0}}>
                            **{completed} of {total}** hours used
                        </p>
                        <p style={{color: BASE_COLORS.greenAccent, fontWeight: '800'}}>{percent}%</p>
                    </div>
                </div>

                {/* Assignment / Instructor Status Card */}
                <div style={s.portalCard}>
                    <h2 style={{margin: '0 0 1rem'}}>My Instructor</h2>
                    {course.assigned_instructor_id ? (
                        <div>
                            <p style={{fontSize: '1.1rem', fontWeight: '700', color: BASE_COLORS.gold, marginBottom: '0.5rem'}}>Instructor Assigned!</p>
                            <p style={{color: BASE_COLORS.white, marginBottom: '1rem'}}>
                                Your instructor is **{course.instructor_first_name || 'Assigned'}**.
                            </p>
                            
                            {course.instructor_phone && (
                                <a 
                                    href={`tel:${course.instructor_phone}`} 
                                    style={{
                                        ...s.portalActionBtn, 
                                        backgroundColor: BASE_COLORS.greenAccent, 
                                        color: BASE_COLORS.darkBlue,
                                        textDecoration: 'none',
                                        marginBottom: '10px'
                                    }}
                                >
                                    <i className="ri-phone-fill"></i> CALL {course.instructor_phone}
                                </a>
                            )}
                            
                            <p style={{color: BASE_COLORS.lightGray, fontSize: '0.9rem'}}>
                                Your instructor will contact you shortly to schedule your first lesson at **{course.postcode}**.
                            </p>
                        </div>
                    ) : (
                        <div>
                            <p style={{fontSize: '1.1rem', fontWeight: '700', color: BASE_COLORS.lightGray, marginBottom: '0.5rem'}}>
                                <i className="ri-loader-4-line ri-spin"></i> Finding Instructor...
                            </p>
                            <p style={{fontSize: '0.9rem', color: BASE_COLORS.lightGray}}>
                                We are currently matching you with an instructor in the **{course.postcode}** area.
                            </p>
                        </div>
                    )}
                </div>

                {/* Lesson History & Notes Card */}
                <div style={s.portalCard}>
                    <h2 style={{margin: '0 0 1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem'}}>Lesson History</h2>
                    <div style={{maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem'}}>
                        {course.notes && course.notes.length > 0 ? (
                            course.notes.slice().reverse().map((note, idx) => (
                                <div key={idx} style={s.noteItem}>
                                    <p style={{fontSize: '0.8rem', color: BASE_COLORS.gold, fontWeight: '700', margin: '0 0 0.4rem'}}>
                                        {new Date(note.timestamp).toLocaleDateString()} at {new Date(note.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </p>
                                    <p style={{margin: 0, fontSize: '0.95rem', lineHeight: '1.4'}}>{note.content}</p>
                                </div>
                            ))
                        ) : (
                            <p style={{color: BASE_COLORS.lightGray, textAlign: 'center', padding: '2rem 0'}}>
                                No lesson notes yet. Your instructor will add feedback here after your lessons!
                            </p>
                        )}
                    </div>
                </div>

                {/* Order Information */}
                <div style={{...s.portalCard, border: `1px solid #334155`}}>
                    <h2 style={{margin: '0 0 1rem'}}>Order Summary</h2>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem'}}>
                        <span style={{color: BASE_COLORS.lightGray}}>Order Number</span>
                        <span style={{fontWeight: '700'}}>#{course.order_id}</span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem'}}>
                        <span style={{color: BASE_COLORS.lightGray}}>Purchase Date</span>
                        <span>{new Date(course.created_at).toLocaleDateString()}</span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between'}}>
                        <span style={{color: BASE_COLORS.lightGray}}>Payment Status</span>
                        <span style={{color: BASE_COLORS.greenAccent, fontWeight: '700'}}>PAID</span>
                    </div>
                    
                    <button 
                        style={{...s.portalActionBtn, backgroundColor: '#334155', color: BASE_COLORS.white, marginTop: '1.5rem'}}
                        onClick={() => window.print()}
                    >
                        <i className="ri-printer-line"></i> PRINT RECEIPT
                    </button>
                </div>

                {/* Quick Actions (Refresh Button) */}
                <div style={{ marginTop: '0.5rem' }}>
                    <button 
                        style={{ ...s.portalActionBtn, backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue }}
                        onClick={fetchStudentData}
                    >
                        <i className="ri-refresh-line"></i> REFRESH DASHBOARD
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StudentPortal;