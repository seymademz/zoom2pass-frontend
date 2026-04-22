// 1. GLOBAL MOCK DATABASE (MUST be exported as a mutable array)
export let CUSTOMER_ROLE_DB = []; 

// 2. SHOPIFY API CONFIGURATION
export const SHOPIFY_DOMAIN = "zoom2pass.myshopify.com";
export const API_VERSION = "2023-01";
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_DOMAIN}/api/${API_VERSION}/graphql.json`;
export const STOREFRONT_ACCESS_TOKEN = "1b40f1d82e126d124bae9f36629e4ab7";

// 3. PRICE CONSTANTS
export const PRACTICAL_FEE = 150.00;
export const THEORY_FEE = 50.00;

// 4. MOCK PORTAL DATA
export const MOCK_STUDENT = {
    name: "Sarah P.",
    lessonsCompleted: 12,
    totalLessons: 20,
    theoryPassed: true,
    testDate: "October 28, 2025",
    nextLesson: {
      date: "Mon, Sep 30",
      time: "10:00 AM",
      instructor: "Mr. David L.",
      location: "High Street Test Centre",
    },
    balanceDue: "£450.00"
};

export const MOCK_INSTRUCTOR = {
    name: "David L.",
    students: 14,
    hoursThisWeek: 22,
    unsubmittedFeedback: 3,
    recentPayments: "£850.00"
};

// 5. TESTIMONIALS (Place your full testimonial data here)
export const testimonials = [
    // ... (Your testimonial objects here)
    { id: 1, stars: 5, quote: "Passed first time! Couldn't have done it without Zoom2Pass's fast-track test service.", author: "A. Patel" },
    { id: 2, stars: 5, quote: "Excellent instructor matching service. Highly recommend!", author: "B. Smith" },
    // ... (rest of the testimonial data)
];