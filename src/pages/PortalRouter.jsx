import React from 'react';
import StudentPortal from './StudentPortal.jsx';
import InstructorPortal from './InstructorPortal.jsx';

// --- Main Portal Router ---
const PortalRouter = ({ user, navigateToHome, enforcedRole }) => {
    if (!user) {
        setTimeout(navigateToHome, 0); 
        return null;
    }

    const isInstructor = (enforcedRole === 'instructor');
    
    // Note: StudentPortal and InstructorPortal now contain their own styles/colors
    const commonProps = { user, navigateToHome };

    return isInstructor ? (
        <InstructorPortal {...commonProps} />
    ) : (
        <StudentPortal {...commonProps} />
    );
}

export default PortalRouter;