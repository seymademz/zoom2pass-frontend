// ==========================================================
// 1. LOCAL MOCK DATABASE AND VALIDATION SERVICES
// ==========================================================

// --- GLOBAL MOCK DATABASE STRUCTURE (Persistent via Local Storage) ---
let CUSTOMER_ROLE_DB = []; 

const loadDbFromLocalStorage = () => {
    try {
        const storedData = localStorage.getItem('customerRoleDb');
        if (storedData) {
            CUSTOMER_ROLE_DB = JSON.parse(storedData);
        }
    } catch (e) {
        console.error("Error loading mock DB from local storage:", e);
    }
};

const saveDbToLocalStorage = () => {
    try {
        localStorage.setItem('customerRoleDb', JSON.stringify(CUSTOMER_ROLE_DB));
    } catch (e) {
        console.error("Error saving mock DB to local storage:", e);
    }
};

// Initialize the database structure immediately when the script runs
loadDbFromLocalStorage();

export const dbCreateUser = ({ email, firstName, lastName, role }) => {
    const existing = CUSTOMER_ROLE_DB.find(c => c.email === email);
    if (existing) {
        return { success: false, error: 'User already exists in local DB.' };
    }
    const newUser = { email, firstName, lastName, role };
    CUSTOMER_ROLE_DB.push(newUser);
    saveDbToLocalStorage(); // Persist changes to Local Storage
    return { success: true, user: newUser };
};

export const dbGetRoleByEmail = (email) => {
    const user = CUSTOMER_ROLE_DB.find(c => c.email === email);
    return user ? user.role : null;
};
// --- END GLOBAL MOCK DATABASE ---

// --- MOCK BACKEND (Simulates validation) ---
export const MOCK_BACKEND_VALIDATION = (role, input) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (role === 'student' && input.referenceNumber !== 'Z2P-VALID-REF') {
                reject({ message: "Invalid course reference number. Please check your email." });
            } else if (role === 'instructor' && input.adiNumber !== 'ADI123456') {
                reject({ message: "DVSA ADI number validation failed. Contact administrator." });
            } else {
                resolve({ tags: [role] });
            }
        }, 1000); 
    });
};
