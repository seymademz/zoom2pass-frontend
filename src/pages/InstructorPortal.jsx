import React, { useState, useEffect, useCallback } from 'react';

// ==========================================================
// 0. API CONFIGURATION
// ==========================================================
// All frontend API calls must use this full URL.
const API_BASE_URL = 'https://driving-course-backend.onrender.com'; 

// ==========================================================
// 1. CONSTANTS AND STYLES (Mobile-first responsiveness included)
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
        padding: '1rem 0.5rem', // Adjusted for mobile padding
        color: BASE_COLORS.white,
        fontFamily: 'Inter, sans-serif'
    },
    portalHeader: {
        display: 'flex',
        flexWrap: 'wrap', // Allow elements to wrap on smaller screens
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1.5rem', 
        padding: '0.5rem 0.5rem 1rem 0.5rem',
        borderBottom: `1px solid #334155`,
    },
    portalWelcome: {
        fontSize: '1.4rem', // Smaller font for mobile
        fontWeight: '800',
        color: BASE_COLORS.gold,
        margin: '0 0 0.5rem 0', 
        flexBasis: '100%', // Take full width on mobile
    },
    portalLogoutBtn: {
        background: 'none',
        border: `1px solid ${BASE_COLORS.lightGray}`,
        color: BASE_COLORS.lightGray,
        padding: '0.4rem 0.8rem', 
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: '600',
        transition: 'all 0.2s',
        fontSize: '0.9rem', 
    },
    portalGrid: {
        display: 'grid',
        gap: '1rem', // Reduced gap for mobile
        gridTemplateColumns: '1fr', // **MOBILE-FIRST: Single column layout**
        padding: '0 0.5rem', // Inner padding
    },
    portalCard: {
        backgroundColor: BASE_COLORS.darkBlue,
        padding: '1rem', // Reduced padding for mobile
        borderRadius: '8px',
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.4)',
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
        width: '100%'
    },
    detailItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.75rem 0',
        borderBottom: '1px dashed #334155',
        fontSize: '0.95rem'
    },
    detailLabel: {
        color: BASE_COLORS.lightGray,
        fontWeight: '500',
        flexBasis: '40%',
    },
    detailValue: {
        color: BASE_COLORS.white,
        fontWeight: '700',
        textAlign: 'right',
        flexBasis: '60%',
        wordBreak: 'break-word',
    },
    authInput: { // Reused for textarea
        padding: '10px',
        borderRadius: '4px',
        border: `1px solid ${BASE_COLORS.lightGray}`,
        backgroundColor: BASE_COLORS.darkBlue,
        color: BASE_COLORS.white,
        width: '100%',
        boxSizing: 'border-box',
    },
    metricBox: { // New style for individual metric tiles
        backgroundColor: BASE_COLORS.blackBg,
        padding: '0.75rem',
        borderRadius: '6px',
        flexGrow: 1, // Allow flex items to grow/shrink
        textAlign: 'center',
        border: `1px solid ${BASE_COLORS.darkBlue}`, // Add subtle border for definition
        boxShadow: `0 0 5px ${BASE_COLORS.blackBg}`,
    }
};

// --- INSTRUCTOR DATA PLACEHOLDER (Use a realistic ID for API testing) ---
const INSTRUCTOR_DATA = {
    id: 1, // ID MUST MATCH the instructor ID in the PostgreSQL database
    hoursMap: {
        '10 Hour Course': 10,
        '20 Hour Course': 20,
        '30 Hour Course': 30,
        '40 Hour Course': 40,
    }
};

// --- BOROUGH TO POSTCODE LOOKUP (North & East London) ---
const BOROUGH_LOOKUP = [
    // --- NORTH LONDON ---
    { name: 'Barnet', districts: ['EN4', 'EN5', 'HA8', 'N2', 'N3', 'N10', 'N11', 'N12', 'N14', 'N20', 'NW2', 'NW4', 'NW7', 'NW9', 'NW11'] },
    { name: 'Camden', districts: ['NW1', 'NW3', 'NW5', 'WC1', 'WC2'] },
    { name: 'Enfield', districts: ['EN1', 'EN2', 'EN3', 'N9', 'N11', 'N13', 'N14', 'N18', 'N21'] },
    { name: 'Hackney', districts: ['E2', 'E5', 'E8', 'E9', 'N1', 'N16'] },
    { name: 'Haringey', districts: ['N4', 'N6', 'N8', 'N10', 'N15', 'N17', 'N22'] },
    { name: 'Islington', districts: ['EC1', 'N1', 'N5', 'N7', 'N19'] },

    // --- EAST LONDON ---
    { name: 'Barking & Dagenham', districts: ['IG11', 'RM6', 'RM7', 'RM8', 'RM9', 'RM10'] },
    { name: 'Havering', districts: ['RM1', 'RM2', 'RM3', 'RM5', 'RM7', 'RM11', 'RM12', 'RM13', 'RM14'] },
    { name: 'Newham', districts: ['E6', 'E7', 'E12', 'E13', 'E15', 'E16'] },
    { name: 'Redbridge', districts: ['E11', 'IG1', 'IG2', 'IG3', 'IG4', 'IG5', 'IG6', 'IG8'] },
    { name: 'Tower Hamlets', districts: ['E1', 'E2', 'E3', 'E14'] },
    { name: 'Waltham Forest', districts: ['E4', 'E10', 'E11', 'E17'] },
];

const boroughsToDistricts = (selectedBoroughs) => {
    const districts = new Set();
    selectedBoroughs.forEach(boroughName => {
        const borough = BOROUGH_LOOKUP.find(b => b.name === boroughName);
        if (borough) {
            borough.districts.forEach(d => districts.add(d));
        }
    });
    return Array.from(districts);
};

const districtsToBoroughs = (savedDistricts) => {
    const selectedBoroughNames = [];
    BOROUGH_LOOKUP.forEach(borough => {
        // Check if ALL postcode districts for this borough are covered
        const allCovered = borough.districts.every(d => savedDistricts.includes(d));
        if (allCovered) {
            selectedBoroughNames.push(borough.name);
        }
    });
    return selectedBoroughNames;
};


// ==========================================================
// 2. DATA HOOKS (Includes corrected hour extraction)
// ==========================================================

// Hook to fetch assigned courses and calculate metrics
const useAssignedCourses = (instructorId) => {
    const [courses, setCourses] = useState([]);
    const [metrics, setMetrics] = useState({ activeStudents: 0, totalHours: 0, feedbackDue: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCourses = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const url = `${API_BASE_URL}/api/assignments/assigned/${instructorId}`;
            const response = await fetch(url);
            const data = await response.json();
            
            if (response.ok) {
                setCourses(data);
                
                // --- Calculate Dynamic Metrics ---
                const activeStudents = new Set(data.map(c => c.customer_name)).size;
                let totalHours = 0;
                
                // FIX: Robust regex to capture number followed by variations of 'hour'/'hours'/'horus'
                const hoursRegex = /(\d+)\s*(hour|hor)?s?/i;

                data.forEach(course => {
                    const match = course.course_title.match(hoursRegex);
                    const hours = match ? parseInt(match[1], 10) : 0;
                    totalHours += hours;
                });

                setMetrics({ 
                    activeStudents: activeStudents, 
                    totalHours: totalHours, 
                    feedbackDue: 3 
                });
            } else {
                 setError(data.message || "Failed to fetch assigned courses.");
            }
        } catch (err) {
            setError("Network error fetching assigned courses. Ensure backend is live.");
        } finally {
            setIsLoading(false);
        }
    }, [instructorId]);

    useEffect(() => {
        fetchCourses();
        // Set up polling to refresh assigned courses every 60 seconds
        const interval = setInterval(fetchCourses, 60000); 
        return () => clearInterval(interval);
    }, [fetchCourses]);

    return { courses, metrics, isLoading, error, fetchCourses };
};

// NEW Hook to fetch instructor schedule events
const useInstructorSchedule = (instructorId) => {
    const [scheduleEvents, setScheduleEvents] = useState([]);
    const [isScheduleLoading, setIsScheduleLoading] = useState(true);

    const fetchEvents = useCallback(async () => {
        setIsScheduleLoading(true);
        try {
            const url = `${API_BASE_URL}/api/instructor/${instructorId}/schedule`;
            const response = await fetch(url);
            const data = await response.json();
            if (response.ok) {
                // Ensure events are sorted to show upcoming first
                const sortedEvents = (data.schedule_events || []).sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
                setScheduleEvents(sortedEvents);
            }
        } catch (err) {
            // Log the error but don't break the UI
            console.error("Error fetching schedule events:", err); 
        } finally {
            setIsScheduleLoading(false);
        }
    }, [instructorId]);

    useEffect(() => {
        fetchEvents();
        // Poll for schedule updates every 5 minutes (300000 ms)
        const interval = setInterval(fetchEvents, 300000); 
        return () => clearInterval(interval);
    }, [fetchEvents]);

    return { scheduleEvents, isScheduleLoading, fetchEvents };
};


// ==========================================================
// 3. HELPER COMPONENTS FOR ASSIGNMENT LOGIC
// ==========================================================

// --- 3.1 Service Area Manager ---
const ServiceAreaManager = ({ instructorId, BASE_COLORS, portalStyles, setInstructorAreas }) => {
    const s = portalStyles;
    const [selectedBoroughs, setSelectedBoroughs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Fetch existing saved areas from API
    useEffect(() => {
        const fetchAreas = async () => {
            const url = `${API_BASE_URL}/api/instructor/${instructorId}/areas`;
            try {
                const response = await fetch(url);
                const data = await response.json();
                if (response.ok) {
                    const savedDistricts = data.service_areas || [];
                    const savedBoroughNames = districtsToBoroughs(savedDistricts);
                    setSelectedBoroughs(savedBoroughNames);
                    setInstructorAreas(savedDistricts);
                    setMessage('');
                } else {
                    setMessage(data.message || "Failed to load areas.");
                }
            } catch {
                setMessage("Network error fetching areas. Check API URL.");
            }
        };
        fetchAreas();
    }, [instructorId, setInstructorAreas]);

    // Handle saving/updating areas
    const handleSave = async () => {
        setLoading(true);
        setMessage('');
        const areaDistricts = boroughsToDistricts(selectedBoroughs);

        try {
            const url = `${API_BASE_URL}/api/instructor/${instructorId}/areas`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ service_areas: areaDistricts }),
            });
            const data = await response.json();

            if (response.ok) {
                setMessage("✅ Service areas updated successfully!");
                setInstructorAreas(areaDistricts);
            } else {
                setMessage(data.message || "Failed to save areas.");
            }
        } catch {
            setMessage("Network error saving areas.");
        } finally {
            setLoading(false);
        }
    };

    const toggleBorough = (boroughName) => {
        setSelectedBoroughs(prev =>
            prev.includes(boroughName)
                ? prev.filter(b => b !== boroughName)
                : [...prev, boroughName]
        );
    };

    return (
        <div style={s.portalCard}>
            <h2 style={{ color: BASE_COLORS.white, margin: '0 0 0.5rem' }}>Service Area Selection</h2>
            <p style={{ color: BASE_COLORS.lightGray, fontSize: '0.9rem', marginBottom: '1rem' }}>
                Tick all boroughs you are currently covering.
            </p>

            {/* Checkbox Grid - Optimized for mobile: uses auto-fit but with a smaller minmax size */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
                gap: '0.75rem',
                marginBottom: '1.5rem',
                maxHeight: '300px',
                overflowY: 'auto',
                paddingRight: '0.5rem'
            }}>
                {BOROUGH_LOOKUP.map(borough => (
                    <label
                        key={borough.name}
                        style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            backgroundColor: BASE_COLORS.blackBg,
                            border: `1px solid ${BASE_COLORS.lightGray}`,
                            borderRadius: '6px',
                            padding: '0.6rem 0.8rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <input
                            type="checkbox"
                            checked={selectedBoroughs.includes(borough.name)}
                            onChange={() => toggleBorough(borough.name)}
                            style={{
                                marginRight: '0.6rem',
                                marginTop: '0.2rem',
                                accentColor: BASE_COLORS.gold,
                                cursor: 'pointer'
                            }}
                            disabled={loading}
                        />
                        <div>
                            <strong style={{ color: BASE_COLORS.white }}>{borough.name}</strong>
                            <div style={{ color: BASE_COLORS.lightGray, fontSize: '0.8rem', marginTop: '0.2rem' }}>
                                {borough.districts.join(', ')}
                            </div>
                        </div>
                    </label>
                ))}
            </div>

            <button
                style={{ ...s.portalActionBtn, backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue }}
                onClick={handleSave}
                disabled={loading}
            >
                {loading ? 'SAVING...' : 'SAVE SELECTED AREAS'}
            </button>

            {/* Status Message */}
            {message && (
                <p
                    style={{
                        marginTop: '1rem',
                        color: message.includes('error') ? BASE_COLORS.redSale : BASE_COLORS.greenAccent,
                        fontSize: '0.9rem', 
                    }}
                >
                    {message}
                </p>
            )}
        </div>
    );
};


// --- 3.2 Assignment Card (for Available Assignments) ---
const AssignmentCard = ({ assignment, instructorId, BASE_COLORS, portalStyles, onAssignmentAccepted }) => {
    const s = portalStyles;
    const [claiming, setClaiming] = useState(false);

    const handleAccept = async () => {
        setClaiming(true);
        try {
            const url = `${API_BASE_URL}/api/assignments/${assignment.id}/accept`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ instructorId: instructorId }),
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Use a custom message box instead of alert in a production system
                alert(`SUCCESS! Course for ${assignment.customer_name} is now in your schedule.`);
                onAssignmentAccepted(); // Trigger parent fetch to update metrics/schedule
            } else {
                alert(`Claim Failed: ${data.message || 'The job may have been claimed by another instructor.'}`);
                setClaiming(false);
            }
        } catch (err) {
            alert("Network error: Could not claim assignment.");
            setClaiming(false);
        }
    };

    return (
        <div style={{backgroundColor: BASE_COLORS.blackBg, padding: '1rem', borderRadius: '4px'}}>
            <p style={{fontWeight: '700', color: BASE_COLORS.white, margin: '0 0 0.5rem', fontSize: '0.95rem'}}>{assignment.course_title}</p>
            <p style={{color: BASE_COLORS.gold, margin: '0 0 0.5rem', fontSize: '0.9rem'}}>Postcode: **{assignment.postcode}**</p>
            <p style={{color: BASE_COLORS.lightGray, fontSize: '0.8rem', margin: '0 0 1rem'}}>
                Customer: {assignment.customer_name} (Order ID: {assignment.order_id})
            </p>
            <button 
                style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.greenAccent, color: BASE_COLORS.darkBlue}}
                onClick={handleAccept}
                disabled={claiming}
            >
                {claiming ? <i className="ri-loader-4-line ri-spin"></i> : <i className="ri-check-line"></i>}
                {claiming ? 'CLAIMING...' : 'ACCEPT COURSE'}
            </button>
        </div>
    );
};

// --- 3.3 Available Assignments List ---
const AvailableAssignments = ({ instructorId, BASE_COLORS, portalStyles, instructorAreas, onAssignmentAccepted }) => {
    const s = portalStyles;
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchAssignments = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const url = `${API_BASE_URL}/api/assignments/available/${instructorId}`;
            const response = await fetch(url);
            const data = await response.json();
            
            if (response.ok) {
                setAssignments(data);
            } else {
                setError(data.message || 'Failed to fetch available assignments.');
            }
        } catch (err) {
            setError('Network error fetching assignments. Ensure backend is running.');
        } finally {
            setLoading(false);
        }
    }, [instructorId]);

    useEffect(() => {
        if (instructorAreas && instructorAreas.length > 0) {
            fetchAssignments();
        } else if (instructorAreas !== null && assignments.length > 0) {
            setAssignments([]); 
        }

        // Poll for new assignments every 30 seconds
        const interval = setInterval(fetchAssignments, 30000); 
        return () => clearInterval(interval);

    }, [instructorId, instructorAreas, fetchAssignments, assignments.length]);
    
    // Handler passed to AssignmentCard to trigger parent fetch
    const handleAssignmentAccepted = () => {
        onAssignmentAccepted();
    };

    if (instructorAreas === null || loading) {
        return <div style={s.portalCard}><p style={{color: BASE_COLORS.lightGray}}>{loading ? 'Loading areas and courses...' : 'Initializing...'}</p></div>;
    }

    if (error) {
        return <div style={{...s.portalCard, color: BASE_COLORS.redSale}}><p>{error}</p></div>
    }

    if (instructorAreas.length === 0) {
        return <div style={s.portalCard}><p style={{color: BASE_COLORS.lightGray}}>Define your **Service Areas** below by selecting boroughs to see available courses.</p></div>;
    }
    
    return (
        <div style={s.portalCard}>
            <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem'}}>New Assignments ({assignments.length})</h2>
            <div style={{display: 'grid', gap: '1rem'}}>
                {assignments.length > 0 ? (
                    assignments.map(a => (
                        <AssignmentCard 
                            key={a.id} 
                            assignment={a} 
                            instructorId={instructorId} 
                            BASE_COLORS={BASE_COLORS} 
                            portalStyles={s}
                            onAssignmentAccepted={handleAssignmentAccepted}
                        />
                    ))
                ) : (
                    <p style={{color: BASE_COLORS.lightGray}}>No unassigned courses match your area at this time. Check back soon!</p>
                )}
            </div>
        </div>
    );
};

// --- 3.4 Dynamic Schedule Item (Clickable) ---
const ScheduleItem = ({ course, BASE_COLORS, onSelectStudent }) => {
    // Determine a mock time based on order creation time
    const time = new Date(course.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const customerNameParts = course.customer_name.split(' ');
    const shortName = customerNameParts[0];
    
    return (
        <li 
            style={{
                listStyle: 'none', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                padding: '0.75rem 0', 
                borderBottom: '1px solid #334155',
                fontSize: '0.9rem',
                cursor: 'pointer', // Make it look clickable
                transition: 'background-color 0.1s',
            }}
            onClick={() => onSelectStudent(course)}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = BASE_COLORS.blackBg}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
            <span style={{fontWeight: '700', color: BASE_COLORS.gold, flexBasis: '25%'}}>{time}</span>
            <span style={{flexGrow: 1, marginRight: '1rem'}}>{shortName} - *{course.course_title}*</span>
            <i className="ri-arrow-right-s-line" style={{color: BASE_COLORS.lightGray}}></i>
        </li>
    );
};

// --- 3.5 Upcoming Schedule Display (NEW) ---
const UpcomingSchedule = ({ events, BASE_COLORS, portalStyles, isScheduleLoading }) => {
    const s = portalStyles;
    
    // Filter to only show future events
    const upcoming = events.filter(event => new Date(event.dateTime) > new Date());
    const nextThreeEvents = upcoming.slice(0, 3);

    return (
        <div style={{...s.portalCard, marginTop: '1rem'}}>
            <h2 style={{ color: BASE_COLORS.white, margin: '0 0 1rem' }}>My Availability</h2>
            {isScheduleLoading ? (
                <p style={{ color: BASE_COLORS.lightGray, textAlign: 'center' }}>Loading schedule...</p>
            ) : nextThreeEvents.length === 0 ? (
                <p style={{ color: BASE_COLORS.lightGray }}>No upcoming availability slots added. Add one via "Check My Calendar".</p>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {nextThreeEvents.map(event => (
                        <li 
                            key={event.id}
                            style={{
                                ...s.detailItem, 
                                padding: '0.5rem 0', 
                                borderBottom: '1px solid #334155',
                                // Keep this item's font small as it is a summary
                                fontSize: '0.9rem', 
                            }}
                        >
                            <div style={{color: BASE_COLORS.gold, fontWeight: '700', fontSize: '0.9rem', flexBasis: '35%'}}>
                                {new Date(event.dateTime).toLocaleDateString()}
                                <div style={{color: BASE_COLORS.lightGray, fontWeight: '400', fontSize: '0.8rem'}}>
                                    {new Date(event.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                            <div style={{flexBasis: '65%', color: BASE_COLORS.white, wordBreak: 'break-word', fontSize: '0.9rem'}}>
                                {event.title}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {upcoming.length > nextThreeEvents.length && (
                <p style={{color: BASE_COLORS.lightGray, marginTop: '1rem', fontSize: '0.8rem'}}>
                    And {upcoming.length - nextThreeEvents.length} more events...
                </p>
            )}
        </div>
    );
};


// ==========================================================
// 4. STUDENT DETAIL VIEW (Now production ready for notes editing and progress updates)
// ==========================================================
const StudentDetailView = ({ course, BASE_COLORS, portalStyles, onBack, fetchAssignedCourses }) => {
    const s = portalStyles;
    const [isEditing, setIsEditing] = useState(false);
    
    // Robust extraction of hours from course title
    const hoursRegex = /(\d+)\s*(hour|hor)?s?/i;
    const hoursMatch = course.course_title.match(hoursRegex);
    const initialTotalHours = hoursMatch ? parseInt(hoursMatch[1], 10) : 0;
    
    // The fixed, non-editable total hours for calculations
    const totalHours = initialTotalHours; 
    
    // Assuming `lessons_completed` is a field on the course object, default to 0
    // Use the value from the course object if it exists, otherwise 0
    const initialLessonsCompleted = course.lessons_completed ? parseInt(course.lessons_completed, 10) : 0; 
    
    // Editable States
    // This state holds the NEW note content to be appended on save
    const [currentNoteText, setCurrentNoteText] = useState(''); 
    
    const [lessonsCompleted, setLessonsCompleted] = useState(initialLessonsCompleted); 

    const [saveStatus, setSaveStatus] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    
    // Calculated Progress
    const progress = totalHours > 0 ? Math.min(Math.floor((lessonsCompleted / totalHours) * 100), 100) : 0; 

    // Static data extraction
    const studentData = {
        fullName: course.customer_name || 'N/A',
        phone: course.customer_phone || 'N/A',
        email: course.customer_email || 'N/A',
        postcode: course.postcode || 'N/A',
        courseTitle: course.course_title || 'N/A',
        orderId: course.order_id || 'N/A',
        assignedAt: new Date(course.created_at).toLocaleDateString() || 'N/A',
    };
    
    // Resets the state when canceling or on initial load
    const resetState = useCallback(() => {
        setCurrentNoteText(''); // Clear the new note input
        setLessonsCompleted(initialLessonsCompleted);
        setIsEditing(false);
        setSaveStatus('');
    }, [initialLessonsCompleted]);


    // Handler for saving both notes and progress
    const handleSaveChanges = async () => {
        if (isSaving) return;
        setIsSaving(true);
        setSaveStatus('');
        
        const noteToSubmit = currentNoteText.trim();
        
        // Basic validation for lessons completed
        if (isNaN(lessonsCompleted) || lessonsCompleted < 0 || lessonsCompleted > totalHours) {
            setSaveStatus("Error: Lessons completed must be a valid number between 0 and total hours. ❌");
            setIsSaving(false);
            return;
        }

        // Check if anything changed before submitting to API
        if (lessonsCompleted === initialLessonsCompleted && noteToSubmit === "") {
             setSaveStatus("Nothing to save. Make changes or add a note. ⚠️");
             setIsEditing(false);
             setIsSaving(false);
             return;
        }

        try {
            // This is the PUT endpoint defined in server.js 3.6
            const url = `${API_BASE_URL}/api/assignments/${course.id}/update_progress`; 
            const response = await fetch(url, {
                method: 'PUT', 
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    // Send only the NEW text for the backend to append
                    notes: noteToSubmit, 
                    lessonsCompleted: lessonsCompleted,
                }),
            });

            if (response.ok) {
                setSaveStatus("Student record saved successfully! ✅");
                setIsEditing(false);
                setCurrentNoteText(''); // Clear text box after successful save
                
                // Fetch courses to update the list, which pulls the new notes array and lessons_completed
                if (fetchAssignedCourses) {
                    fetchAssignedCourses(); 
                }
            } else {
                const data = await response.json();
                setSaveStatus(`Error saving record: ${data.message || 'Server error.'} ❌`);
            }
        } catch (error) {
            // This catches the 'Network error: Could not connect to the API.'
            setSaveStatus("Network error: Could not connect to the API. ❌");
        } finally {
            setIsSaving(false);
            setTimeout(() => setSaveStatus(''), 5000); // Clear status after 5 seconds
        }
    };


    return (
        <div style={s.portalCard}>
            <button 
                style={{...s.portalActionBtn, width: 'auto', padding: '0.5rem 1rem', backgroundColor: BASE_COLORS.darkBlue, color: BASE_COLORS.lightGray, border: `1px solid ${BASE_COLORS.lightGray}`, marginBottom: '1.5rem'}}
                onClick={onBack}
            >
                <i className="ri-arrow-left-line"></i> Back to Dashboard
            </button>
            
            <h1 style={{color: BASE_COLORS.gold, margin: '0 0 0.5rem', fontSize: '1.8rem'}}>
                {studentData.fullName}
            </h1>
            <p style={{color: BASE_COLORS.lightGray, margin: '0 0 1.5rem', fontSize: '1.1rem'}}>
                Assigned Course: **{studentData.courseTitle}**
            </p>
            
            {/* Status Message Display */}
            {saveStatus && (
                <div style={{ padding: '10px', backgroundColor: saveStatus.includes('Error') ? 'rgba(255, 77, 79, 0.2)' : saveStatus.includes('⚠️') ? 'rgba(253, 200, 0, 0.2)' : 'rgba(0, 177, 64, 0.2)', borderRadius: '4px', marginBottom: '1rem' }}>
                    <p style={{ color: saveStatus.includes('Error') ? BASE_COLORS.redSale : saveStatus.includes('⚠️') ? BASE_COLORS.gold : BASE_COLORS.greenAccent, margin: 0 }}>
                        {saveStatus}
                    </p>
                </div>
            )}


            <div style={{...s.portalCard, backgroundColor: BASE_COLORS.blackBg, marginBottom: '1.5rem'}}>
                <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem'}}>Contact Information</h2>
                <div style={s.detailItem}>
                    <span style={s.detailLabel}>Phone</span>
                    <span style={s.detailValue}>
                        <a href={`tel:${studentData.phone}`} style={{color: BASE_COLORS.greenAccent, textDecoration: 'none'}}>{studentData.phone}</a>
                    </span>
                </div>
                <div style={s.detailItem}>
                    <span style={s.detailLabel}>Email</span>
                    <span style={s.detailValue}>
                        <a href={`mailto:${studentData.email}`} style={{color: BASE_COLORS.greenAccent, textDecoration: 'none'}}>{studentData.email}</a>
                    </span>
                </div>
                <div style={s.detailItem}>
                    <span style={s.detailLabel}>Pickup Postcode</span>
                    <span style={s.detailValue}>{studentData.postcode}</span>
                </div>
            </div>

            <div style={{...s.portalCard, backgroundColor: BASE_COLORS.blackBg, marginBottom: '1.5rem'}}>
                {/* FIX: Removed trailing parentheses after the paddingBottom style property, which caused the compile error */}
                <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem'}}>Lesson Progress</h2>
                
                {/* Total Hours Purchased (NON-EDITABLE) */}
                <div style={s.detailItem}>
                    <span style={s.detailLabel}>Total Hours Purchased</span>
                    {/* Always display static totalHours derived from course title */}
                    <span style={s.detailValue}>{totalHours} Hours</span>
                </div>
                
                {/* Editable Lessons Completed */}
                <div style={s.detailItem}>
                    <span style={s.detailLabel}>Lessons Completed</span>
                    {isEditing ? (
                         <input
                            type="number"
                            min="0"
                            max={totalHours}
                            style={{...s.authInput, width: '60%', textAlign: 'right', padding: '5px'}}
                            value={lessonsCompleted}
                            onChange={(e) => setLessonsCompleted(parseInt(e.target.value, 10) || 0)}
                        />
                    ) : (
                        <span style={s.detailValue}>{lessonsCompleted}</span>
                    )}
                </div>
                
                {/* Progress Bar (Display Only) */}
                <div style={{...s.detailItem, borderBottom: 'none'}}>
                    <span style={s.detailLabel}>Progress</span>
                    <span style={{...s.detailValue, color: BASE_COLORS.gold}}>{progress}%</span>
                </div>
                <div style={{ height: '8px', width: '100%', backgroundColor: '#334155', borderRadius: '4px', overflow: 'hidden', marginTop: '0.5rem' }}>
                    <div style={{ height: '100%', width: `${progress}%`, backgroundColor: BASE_COLORS.gold }}></div>
                </div>
            </div>

            <div style={{...s.portalCard, backgroundColor: BASE_COLORS.blackBg}}>
                <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem'}}>Lesson History / Notes</h2>
                
                {/* Display Notes History (JSONB Array) */}
                <div style={{maxHeight: '200px', overflowY: 'auto', paddingRight: '0.5rem', marginBottom: '1rem'}}>
                    {(course.notes && Array.isArray(course.notes) && course.notes.length > 0) ? (
                        course.notes.slice().reverse().map((note, index) => ( // Reverse to show latest first
                            <div key={index} style={{borderBottom: '1px dotted #334155', padding: '0.5rem 0'}}>
                                <p style={{fontWeight: '700', color: BASE_COLORS.lightGray, margin: '0 0 0.25rem', fontSize: '0.85rem'}}>
                                    {new Date(note.timestamp).toLocaleString()}
                                </p>
                                <p style={{color: BASE_COLORS.white, margin: 0, fontSize: '0.9rem'}}>{note.content}</p>
                            </div>
                        ))
                    ) : (
                         <p style={{color: BASE_COLORS.lightGray, margin: 0}}>No history found.</p>
                    )}
                </div>
                
                {/* New Note Input (Visible in Editing Mode) */}
                {isEditing && (
                     <textarea
                        style={{...s.authInput, minHeight: '100px', marginBottom: '1rem', marginTop: '1rem'}}
                        value={currentNoteText}
                        onChange={(e) => setCurrentNoteText(e.target.value)}
                        placeholder="Add a NEW lesson note here. It will be timestamped and appended to the history."
                    />
                )}

                {isEditing ? (
                    <div style={{display: 'flex', gap: '0.5rem'}}>
                        <button 
                            style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.greenAccent, color: BASE_COLORS.darkBlue}}
                            onClick={handleSaveChanges}
                            disabled={isSaving}
                        >
                            {isSaving ? <i className="ri-loader-4-line ri-spin"></i> : <i className="ri-save-line"></i>}
                            {isSaving ? 'SAVING CHANGES...' : 'SAVE CHANGES'}
                        </button>
                        <button 
                            style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.redSale, color: BASE_COLORS.white}}
                            onClick={resetState}
                            disabled={isSaving}
                        >
                            <i className="ri-close-line"></i> CANCEL
                        </button>
                    </div>
                ) : (
                    <button 
                        style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue, marginTop: '1rem'}}
                        onClick={() => {
                            setIsEditing(true);
                            setSaveStatus('');
                            // Ensure initial states are correct before editing
                            setLessonsCompleted(initialLessonsCompleted); 
                        }}
                    >
                        <i className="ri-edit-line"></i> EDIT STUDENT RECORD
                    </button>
                )}
            </div>
        </div>
    );
};

// ==========================================================
// 5. SCHEDULE MANAGER VIEW (NEW)
// ==========================================================
const ScheduleManager = ({ instructorId, BASE_COLORS, portalStyles, onBack }) => {
    const s = portalStyles;
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState('');
    const [newEvent, setNewEvent] = useState({ date: '', time: '', title: '' });

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        setStatus('');
        try {
            const url = `${API_BASE_URL}/api/instructor/${instructorId}/schedule`;
            // This endpoint is defined in server.js as 3.7
            const response = await fetch(url);
            const data = await response.json();
            if (response.ok) {
                // Events come as an array of JSON objects
                setEvents(data.schedule_events || []);
            } else {
                setStatus(data.message || 'Failed to load schedule. ❌');
            }
        } catch {
            setStatus('Network error loading schedule. ❌');
        } finally {
            setLoading(false);
        }
    }, [instructorId]);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const handleAddEvent = async (e) => {
        e.preventDefault();
        if (!newEvent.date || !newEvent.time || !newEvent.title) {
            setStatus('Please fill in all event fields. ⚠️');
            return;
        }

        const newEventData = {
            id: Date.now(), // Simple unique ID
            dateTime: new Date(`${newEvent.date}T${newEvent.time}:00`).toISOString(),
            title: newEvent.title,
            type: 'Availability' 
        };
        
        setLoading(true);
        setStatus('');

        try {
            const url = `${API_BASE_URL}/api/instructor/${instructorId}/schedule`;
            // This endpoint is defined in server.js as 3.8
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEventData),
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Update local state with the new array from the server
                setEvents(data.schedule_events || []); 
                setStatus('✅ New event added successfully!');
                setNewEvent({ date: '', time: '', title: '' }); // Clear form
            } else {
                setStatus(data.message || 'Failed to save event. ❌');
            }
        } catch {
            setStatus('Network error saving event. ❌');
        } finally {
            setLoading(false);
            setTimeout(() => setStatus(''), 5000);
        }
    };
    
    // Sort events by date/time (Upcoming events first)
    const sortedEvents = events.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

    return (
        <div style={s.portalCard}>
            <button 
                style={{...s.portalActionBtn, width: 'auto', padding: '0.5rem 1rem', backgroundColor: BASE_COLORS.darkBlue, color: BASE_COLORS.lightGray, border: `1px solid ${BASE_COLORS.lightGray}`, marginBottom: '1.5rem'}}
                onClick={onBack}
            >
                <i className="ri-arrow-left-line"></i> Back to Dashboard
            </button>
            
            <h1 style={{color: BASE_COLORS.gold, margin: '0 0 1.5rem', fontSize: '1.8rem'}}>
                Manage My Schedule
            </h1>

            {status && (
                <div style={{ padding: '10px', backgroundColor: status.includes('❌') ? 'rgba(255, 77, 79, 0.2)' : status.includes('⚠️') ? 'rgba(253, 200, 0, 0.2)' : 'rgba(0, 177, 64, 0.2)', borderRadius: '4px', marginBottom: '1rem' }}>
                    <p style={{ color: status.includes('❌') ? BASE_COLORS.redSale : status.includes('⚠️') ? BASE_COLORS.gold : BASE_COLORS.greenAccent, margin: 0 }}>{status}</p>
                </div>
            )}

            {/* 1. Add New Event Form */}
            <div style={{...s.portalCard, backgroundColor: BASE_COLORS.blackBg, marginBottom: '1.5rem'}}>
                <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem'}}>Add New Availability / Block Out</h2>
                
                <form onSubmit={handleAddEvent} style={{display: 'flex', flexDirection: 'column', gap: '0.75rem'}}>
                    <input 
                        type="text"
                        style={s.authInput}
                        placeholder="Event Title (e.g., Morning Blocked, Available for lessons)"
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                        disabled={loading}
                        required
                    />
                    <div style={{display: 'flex', gap: '0.75rem'}}>
                        <input 
                            type="date"
                            style={s.authInput}
                            value={newEvent.date}
                            onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                            disabled={loading}
                            required
                        />
                        <input 
                            type="time"
                            style={s.authInput}
                            value={newEvent.time}
                            onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                            disabled={loading}
                            required
                        />
                    </div>
                    
                    <button 
                        type="submit"
                        style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.greenAccent, color: BASE_COLORS.darkBlue, marginTop: '0.5rem'}}
                        disabled={loading}
                    >
                        {loading ? <i className="ri-loader-4-line ri-spin"></i> : <i className="ri-add-line"></i>}
                        {loading ? 'Adding...' : 'ADD SCHEDULE ENTRY'}
                    </button>
                </form>
            </div>
            
            {/* 2. List of Existing Events */}
            <div style={{...s.portalCard, backgroundColor: BASE_COLORS.blackBg}}>
                 <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem'}}>Upcoming Events ({sortedEvents.length})</h2>
                 
                 <div style={{maxHeight: '400px', overflowY: 'auto'}}>
                    {loading && sortedEvents.length === 0 ? (
                        <p style={{color: BASE_COLORS.lightGray, textAlign: 'center'}}>Loading events...</p>
                    ) : sortedEvents.length === 0 ? (
                        <p style={{color: BASE_COLORS.lightGray, textAlign: 'center'}}>No scheduled events found. Add your first entry above.</p>
                    ) : (
                        <ul style={{listStyle: 'none', padding: 0}}>
                            {sortedEvents.map(event => (
                                <li 
                                    key={event.id}
                                    style={{
                                        ...s.detailItem, 
                                        padding: '0.5rem 0', 
                                        alignItems: 'flex-start',
                                        // Highlight past events
                                        opacity: new Date(event.dateTime) < new Date() ? 0.6 : 1,
                                    }}
                                >
                                    <div style={{flexBasis: '35%', color: BASE_COLORS.gold, fontWeight: '700', fontSize: '0.9rem'}}>
                                        {new Date(event.dateTime).toLocaleDateString()}
                                        <div style={{color: BASE_COLORS.lightGray, fontWeight: '400', fontSize: '0.8rem'}}>
                                            {new Date(event.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                    <div style={{flexBasis: '65%', color: BASE_COLORS.white, wordBreak: 'break-word'}}>
                                        {event.title}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                 </div>
            </div>
        </div>
    );
};


// ==========================================================
// 6. MAIN COMPONENT (InstructorPortal)
// ==========================================================

const InstructorPortal = ({ user, navigateToHome }) => {
    const instructorId = INSTRUCTOR_DATA.id; 
    const [instructorAreas, setInstructorAreas] = useState(null); 
    const [selectedStudent, setSelectedStudent] = useState(null); // State to hold the selected course object
    const [isCalendarView, setIsCalendarView] = useState(false); // NEW State for Calendar View
    const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 900);

    const { courses, metrics, isLoading, error, fetchCourses } = useAssignedCourses(instructorId);
    const { scheduleEvents, isScheduleLoading } = useInstructorSchedule(instructorId); // NEW: Fetch schedule events
    
    const s = portalStyles;

    useEffect(() => {
        const handleResize = () => {
            setIsDesktop(window.innerWidth >= 900);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    
    const handleSelectStudent = (course) => {
        setSelectedStudent(course);
    };

    const handleBackToDashboard = () => {
        setSelectedStudent(null);
        setIsCalendarView(false); // Also reset calendar view
        fetchCourses(); // Ensure dashboard refreshes after returning from detail view
    };


    if (isLoading || isScheduleLoading) { // Combined loading state
        return <div style={{...s.portalContainer, textAlign: 'center'}}><h1 style={{color: BASE_COLORS.gold}}>Loading Instructor Dashboard...</h1></div>;
    }

    if (error) {
         return <div style={{...s.portalContainer, textAlign: 'center'}}>
             <h1 style={{color: BASE_COLORS.redSale}}>Dashboard Error</h1>
             <p style={{color: BASE_COLORS.white, fontSize: '1.2rem'}}>Could not load data: {error}</p>
             <p style={{color: BASE_COLORS.lightGray}}>Please ensure the Node.js server is running.</p>
         </div>;
    }

    // --- Render specific view based on state ---
    if (selectedStudent) {
        return (
            <div className="portal-container" style={s.portalContainer}>
                <StudentDetailView 
                    course={selectedStudent} 
                    BASE_COLORS={BASE_COLORS} 
                    portalStyles={s} 
                    onBack={handleBackToDashboard}
                    fetchAssignedCourses={fetchCourses} 
                />
            </div>
        );
    }
    
    if (isCalendarView) {
        return (
            <div className="portal-container" style={s.portalContainer}>
                <ScheduleManager 
                    instructorId={instructorId} 
                    BASE_COLORS={BASE_COLORS} 
                    portalStyles={s} 
                    onBack={handleBackToDashboard}
                />
            </div>
        );
    }

    
    // --- Dashboard View ---
    const nextLesson = courses.length > 0 ? courses[0].customer_name.split(' ')[0] : 'No one';
    
    // Layout Check: Ensures 1.5fr / 1fr order (Settings/Assignments THEN Metrics/Schedule) on desktop.
    const gridStyle = {
        ...s.portalGrid, 
        gridTemplateColumns: isDesktop ? '1.5fr 1fr' : '1fr' 
    };

    // Dashboard Content Structure
    const dashboardContent = (
        <>
            {/* LEFT COLUMN: Assignments & Settings (1.5fr on desktop) */}
            <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                {/* 1. Available Assignments List (Moved to the top of the left column) */}
                <AvailableAssignments 
                    instructorId={instructorId}
                    BASE_COLORS={BASE_COLORS}
                    portalStyles={s}
                    instructorAreas={instructorAreas} 
                    onAssignmentAccepted={fetchCourses} 
                />

                {/* 2. Service Area Manager (Moved below assignments) */}
                <ServiceAreaManager 
                    instructorId={instructorId}
                    BASE_COLORS={BASE_COLORS}
                    portalStyles={s}
                    setInstructorAreas={setInstructorAreas} 
                />
            </div>

            {/* RIGHT COLUMN (Metrics/Schedule) (1fr on desktop) */}
            <div>
                
                {/* Metrics Card (DYNAMIC) - ENHANCED STYLING APPLIED */}
                <div style={s.portalCard}>
                    <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem'}}>Key Metrics</h2>
                    <div style={{display: 'flex', gap: '0.75rem', flexWrap: 'wrap'}}> 
                        
                        {/* Active Students */}
                        <div style={{...s.metricBox, flexBasis: isDesktop ? 'calc(50% - 0.4rem)' : 'calc(50% - 0.4rem)', minWidth: '120px'}}>
                            <i className="ri-user-star-line" style={{fontSize: '1.5rem', color: BASE_COLORS.gold, marginBottom: '0.25rem'}}></i>
                            <p style={{margin: 0, fontSize: '0.8rem', color: BASE_COLORS.lightGray, fontWeight: '500'}}>Active Students</p>
                            <p style={{fontSize: '1.4rem', fontWeight: '800', color: BASE_COLORS.white, marginTop: '0.2rem'}}>{metrics.activeStudents}</p>
                        </div>
                        
                        {/* Total Hours Assigned */}
                        <div style={{...s.metricBox, flexBasis: isDesktop ? 'calc(50% - 0.4rem)' : 'calc(50% - 0.4rem)', minWidth: '120px'}}>
                            <i className="ri-time-line" style={{fontSize: '1.5rem', color: BASE_COLORS.gold, marginBottom: '0.25rem'}}></i>
                            <p style={{margin: 0, fontSize: '0.8rem', color: BASE_COLORS.lightGray, fontWeight: '500'}}>Total Hours</p>
                            <p style={{fontSize: '1.4rem', fontWeight: '800', color: BASE_COLORS.white, marginTop: '0.2rem'}}>{metrics.totalHours} Hrs</p>
                        </div>

                        {/* Feedback Due - Forced Full Width for visual emphasis/separation */}
                        <div style={{...s.metricBox, width: '100%', flexBasis: '100%', marginTop: '0.5rem', border: `1px solid ${metrics.feedbackDue > 0 ? BASE_COLORS.redSale : BASE_COLORS.greenAccent}`}}>
                            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'}}>
                                <i className="ri-alert-line" style={{color: metrics.feedbackDue > 0 ? BASE_COLORS.redSale : BASE_COLORS.greenAccent, fontSize: '1.2rem'}}></i>
                                <p style={{margin: 0, fontSize: '1rem', fontWeight: '600', color: BASE_COLORS.white}}>
                                    **{metrics.feedbackDue}** Feedback Forms Due
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
                
                {/* Upcoming Schedule Card (NEWLY ADDED) */}
                <UpcomingSchedule 
                    events={scheduleEvents}
                    BASE_COLORS={BASE_COLORS}
                    portalStyles={s}
                    isScheduleLoading={isScheduleLoading}
                />
                
                {/* Recently Assigned Students (DYNAMIC) */}
                <div style={{...s.portalCard, marginTop: '1rem'}}>
                    <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem'}}>My Students ({courses.length})</h2>
                    <p style={{fontSize: '1rem', fontWeight: '600', color: BASE_COLORS.lightGray}}>Next Lesson: {nextLesson}</p>
                    <ul style={{listStyle: 'none', padding: 0, marginBottom: '1rem'}}>
                        {courses.slice(0, 4).map(course => (
                            <ScheduleItem 
                                key={course.id} 
                                course={course} 
                                BASE_COLORS={BASE_COLORS} 
                                onSelectStudent={handleSelectStudent}
                            />
                        ))}
                        {courses.length === 0 && (
                            <p style={{padding: '0.75rem 0', color: BASE_COLORS.lightGray}}>No students assigned yet. Claim an assignment!</p>
                        )}
                    </ul>
                    <button 
                        style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue}}
                        onClick={() => courses.length > 0 ? handleSelectStudent(courses[0]) : null} // Mock action for full list view
                    >
                        View Full Student List
                    </button>
                </div>
                
                {/* Actions and Alerts Card (DYNAMIC) */}
                <div style={{...s.portalCard, marginTop: '1rem'}}>
                    <h2 style={{color: BASE_COLORS.white, margin: '0 0 1rem'}}>Quick Actions</h2>
                    
                    <button 
                        style={{...s.portalActionBtn, backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue, marginBottom: '0.5rem'}}
                        onClick={() => setIsCalendarView(true)} // Toggle Calendar View
                    >
                        <i className="ri-calendar-line"></i> Check My Calendar
                    </button>
                    <button style={{...s.portalActionBtn, backgroundColor: '#334155', color: BASE_COLORS.white}}>
                        <i className="ri-edit-line"></i> Update Availability
                    </button>
                </div>
            </div>
        </>
    );

    return (
        <div className="portal-container instructor-portal" style={s.portalContainer}>
            <header style={s.portalHeader}>
                <h1 style={s.portalWelcome}>Instructor: {user.firstName || 'Seyma'} {user.lastName || 'Demir'}</h1>
                <button style={s.portalLogoutBtn} onClick={navigateToHome}>
                    <i className="ri-logout-box-line"></i> Logout
                </button>
            </header>

            <div className="portal-grid instructor-grid" style={gridStyle}>
                {dashboardContent}
            </div>
        </div>
    );
};

export default InstructorPortal;
