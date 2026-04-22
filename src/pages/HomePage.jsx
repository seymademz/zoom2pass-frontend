import React, { useState, useEffect, useRef } from 'react';
import car from '../assets/zoom2pass-car.png'; 

// ==========================================================
// GLOBAL COLORS & STYLES (Fixes ReferenceError)
// ==========================================================
const BASE_COLORS = {
    darkBlue: '#131A28',
    blackBg: '#1A2333',
    gold: '#FDC800',
    white: '#FFFFFF',
    lightGray: '#B0BEC5',
    redSale: '#FF4D4F',
    grayText: '#778899',
    aiBg: '#334155', 
};

const chatStyles = {
    bubble: {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        backgroundColor: BASE_COLORS.gold,
        color: BASE_COLORS.darkBlue,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
        zIndex: 1000,
        transition: 'transform 0.2s',
    },
    chatWindow: {
        position: 'fixed',
        bottom: '90px',
        right: '20px',
        width: '350px',
        height: '500px',
        backgroundColor: BASE_COLORS.darkBlue,
        borderRadius: '10px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        overflow: 'hidden',
        border: `1px solid ${BASE_COLORS.aiBg}`,
    },
    header: {
        backgroundColor: BASE_COLORS.gold,
        color: BASE_COLORS.darkBlue,
        padding: '12px 15px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontWeight: 'bold',
        fontSize: '1.1rem',
    },
    messagesContainer: {
        flexGrow: 1,
        padding: '10px',
        overflowY: 'auto',
        backgroundColor: BASE_COLORS.blackBg,
    },
    inputArea: {
        padding: '10px',
        borderTop: `1px solid ${BASE_COLORS.aiBg}`,
        display: 'flex',
        backgroundColor: BASE_COLORS.darkBlue,
    },
    messageUser: {
        background: BASE_COLORS.gold,
        color: BASE_COLORS.darkBlue,
        padding: '8px 12px',
        borderRadius: '15px 15px 0 15px',
        maxWidth: '80%',
        alignSelf: 'flex-end',
        margin: '5px 0',
        lineHeight: 1.4,
    },
    messageAI: {
        background: BASE_COLORS.aiBg,
        color: BASE_COLORS.white,
        padding: '8px 12px',
        borderRadius: '15px 15px 15px 0',
        maxWidth: '80%',
        alignSelf: 'flex-start',
        margin: '5px 0',
        lineHeight: 1.4,
    },
    chatInput: {
        flexGrow: 1,
        padding: '10px',
        borderRadius: '4px',
        border: 'none',
        backgroundColor: BASE_COLORS.aiBg,
        color: BASE_COLORS.white,
        marginRight: '8px',
    },
    sendButton: {
        background: BASE_COLORS.gold,
        color: BASE_COLORS.darkBlue,
        border: 'none',
        borderRadius: '4px',
        padding: '0 15px',
        cursor: 'pointer',
        fontWeight: 'bold',
    }
};

// ==========================================================
// 1. LOCAL DATA (Unchanged)
// ==========================================================

// Testimonial Data
const testimonials = [
    { id: 1, stars: 5, quote: "Booked an intensive course and passed first time! The instructor was fantastic and the fast-track test was a lifesaver.", author: "A. Khan, London" },
    { id: 2, stars: 5, quote: "Excellent service. The portal made managing my lessons so easy, and the fast-track test service is the real deal.", author: "J. Smith, Manchester" },
    { id: 3, stars: 4, quote: "Very professional instructors. I felt safe and confident from day one. Highly recommend the automatic course.", author: "S. Patel, Birmingham" },
    { id: 4, stars: 5, quote: "Passed in just two weeks! The course structure is excellent for quick learning and the support team is great.", author: "L. Williams, Bristol" },
    { id: 5, stars: 5, quote: "The best driving school I've used. The payments were straightforward and I appreciate the no-quibble money-back guarantee.", author: "C. Jones, Leeds" },
    { id: 6, stars: 4, quote: "Good value for money compared to others. My instructor was patient and clearly an expert.", author: "M. Brown, Glasgow" },
    { id: 7, stars: 5, quote: "Found a test slot three months earlier than the DVSA site offered. Worth every penny for the fast-track.", author: "R. Sharma, Edinburgh" },
    { id: 8, stars: 5, quote: "The student portal is intuitive and made booking lessons around my work schedule simple.", author: "E. Taylor, Liverpool" },
    { id: 9, stars: 4, quote: "I was nervous to start, but my instructor quickly built my confidence. Thank you Zoom2Pass!", author: "D. Davies, Sheffield" },
];


// ==========================================================
// 2. HELPER COMPONENTS
// ==========================================================

// --- NEW COMPONENT: PRODUCT CARD INSIDE CHAT ---
const ChatProductCard = ({ product, navigateToProduct }) => {
    // Ensure product data is valid before parsing
    if (!product || !product.price) return null;
    
    const priceNum = parseFloat(product.price.replace('£', ''));
    const compareNum = product.compareAtPrice ? parseFloat(product.compareAtPrice.replace('£', '')) : null;
    const savings = compareNum ? (compareNum - priceNum).toFixed(2) : null;
    
    const handleBookNow = (e) => {
        e.preventDefault();
        navigateToProduct(product.id); 
    };

    const cardStyle = {
        background: BASE_COLORS.aiBg,
        borderRadius: '8px',
        padding: '10px',
        margin: '5px 0',
        color: BASE_COLORS.white,
        border: `1px solid ${BASE_COLORS.gold}`,
        maxWidth: '100%',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
    };

    const titleStyle = {
        color: BASE_COLORS.white,
        fontSize: '1rem',
        marginBottom: '4px',
        fontWeight: 'bold',
    };
    
    const priceStyle = {
        fontSize: '1.2rem',
        fontWeight: 'bold',
        color: BASE_COLORS.gold,
        margin: '5px 0 8px',
    };

    const btnStyle = {
        width: '100%',
        padding: '8px',
        backgroundColor: BASE_COLORS.gold,
        color: BASE_COLORS.darkBlue,
        fontWeight: 'bold',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    };

    return (
        <div style={cardStyle}>
            <h4 style={titleStyle}>{product.title}</h4>
            <p style={{fontSize: '0.8rem', color: BASE_COLORS.lightGray}}>{product.subtitle || 'Intensive Driving Course'}</p>
            {savings && (<p style={{fontSize: '0.8rem', color: BASE_COLORS.redSale}}>Save £{savings}</p>)}
            <p style={priceStyle}>{product.price}</p>
            <button style={btnStyle} onClick={handleBookNow}>
                Book Now <i className="ri-arrow-right-line"></i>
            </button>
        </div>
    );
};
// --- END NEW COMPONENT ---


const HomePageProductCard = ({ product, navigateToProduct, BASE_COLORS }) => {
    const priceNum = parseFloat(product.price.replace('£', ''));
    const compareNum = product.compareAtPrice ? parseFloat(product.compareAtPrice.replace('£', '')) : null;
    const savings = compareNum ? (compareNum - priceNum).toFixed(2) : null;
    
    const handleBookNow = (e) => {
        e.preventDefault();
        navigateToProduct(product.id); 
    };

    return (
      <div className="product-card-final" style={{backgroundColor: BASE_COLORS.darkBlue}}>
        {savings && (<div className="save-badge-final">Save £{savings}</div>)}
        <div className="product-icon-final" style={{color: BASE_COLORS.gold}}><i className="ri-road-map-line"></i></div>
        <div className="product-text-content-final">
          <h3 className="product-title-final" style={{color: BASE_COLORS.white}}>{product.title}</h3>
          <p className="product-subtitle-final" style={{color: BASE_COLORS.lightGray}}>10 HOUR COURSE</p>
        </div>
        <div className="product-price-final" style={{color: BASE_COLORS.white}}><span>{product.price}</span></div>
        <div className="product-prices-bottom-final">
          {product.compareAtPrice && (
            <div>
              <span className="price-strike-final" style={{color: BASE_COLORS.redSale}}>{product.compareAtPrice}</span>
              <span className="discount-badge-final" style={{backgroundColor: BASE_COLORS.redSale}}>SALE</span>
            </div>
          )}
        </div>
        <button 
            className="book-now-btn-final" 
            style={{backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue}}
            onClick={handleBookNow} 
        >
            BOOK NOW
        </button>
      </div>
    );
};

const TestimonialCard = ({ testimonial, BASE_COLORS }) => (
    <div className="testimonial-card">
      <div className="star-rating" style={{color: BASE_COLORS.gold}}>
        {Array.from({ length: testimonial.stars }, (_, i) => (<i key={i} className="ri-star-fill"></i>))}
      </div>
      <p className="testimonial-quote">{testimonial.quote}</p>
      <p className="testimonial-author">{testimonial.author}</p>
    </div>
);

const USPSection = ({ BASE_COLORS, portalStyles }) => {
    const USPs = [
        { icon: "ri-speed-up-line", title: "Fast-Track Tests", description: "Access canceled test slots instantly to beat the queue." },
        { icon: "ri-user-star-line", title: "Approved Instructors", description: "Search and book lessons directly with DVSA-approved local experts." },
        { icon: "ri-money-pound-box-line", title: "Guaranteed Savings", description: "Flexible packages with money-back guarantee for peace of mind." },
        { icon: "ri-calendar-check-line", title: "Easy Booking", description: "Manage all your lessons, tests, and payments in one portal." },
    ];
    
    const s = portalStyles;

    return (
        <section style={{ padding: '3rem 1rem', backgroundColor: BASE_COLORS.blackBg }}>
            <h2 style={{ ...s.courseSelectionTitle, fontSize: '1.8rem', textAlign: 'center', marginBottom: '2rem', borderBottom: 'none' }}>
                Why Choose <span style={{ color: BASE_COLORS.gold }}>Zoom2Pass</span>?
            </h2>
            <div style={{ ...s.portalGrid, gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', maxWidth: '1200px', margin: '0 auto' }}>
                {USPs.map((usp, index) => (
                    <div key={index} style={{ ...s.portalCard, display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                        <i className={usp.icon} style={{ fontSize: '2rem', color: BASE_COLORS.gold, flexShrink: 0 }}></i>
                        <div>
                            <h3 style={{ color: BASE_COLORS.white, fontSize: '1.2rem', margin: '0 0 0.5rem' }}>{usp.title}</h3>
                            <p style={{ color: BASE_COLORS.lightGray, fontSize: '0.9rem', margin: 0 }}>{usp.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

const Footer = () => {
    // Styling relies on global CSS classes
    return (
      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-section footer-contact-info">
            <h3 className="footer-logo">Zoom2Pass</h3>
            <p className="footer-tagline">Your Fast Track to Passing!</p>
            <p className="footer-detail">
              <i className="ri-phone-line"></i> Call Us: <a href="tel:03331234949" className="footer-link">0333 123 4949</a>
            </p>
            <p className="footer-detail">
              <i className="ri-mail-line"></i> Email: <a href="mailto:info@zoom2pass.com" className="footer-link">info@zoom2pass.com</a>
            </p>
            <div className="footer-social">
              <a href="#" aria-label="Facebook"><i className="ri-facebook-fill"></i></a>
              <a href="#" aria-label="Instagram"><i className="ri-instagram-line"></i></a>
              <a href="#" aria-label="Twitter"><i className="ri-twitter-fill"></i></a>
            </div>
          </div>

          <div className="footer-section footer-links">
            <h4>Courses</h4>
            <ul>
              <li><a href="#" className="footer-link">Beginner Courses</a></li>
              <li><a href="#" className="footer-link">Intensive Courses</a></li>
              <li><a href="#" className="footer-link">Refresher Lessons</a></li>
              <li><a href="#" className="footer-link">Find Instructors</a></li>
              <li><a href="#" className="footer-link">Gift Vouchers</a></li>
            </ul>
          </div>

          <div className="footer-section footer-links">
            <h4>Help & Info</h4>
            <ul>
              <li><a href="#" className="footer-link">About Us</a></li>
              <li><a href="#" className="footer-link">Money-Back Guarantee</a></li>
              <li><a href="#" className="footer-link">FAQ</a></li>
              <li><a href="#" className="footer-link">Testimonials</a></li>
              <li><a href="#" className="footer-link">Blog</a></li>
            </ul>
          </div>

          <div className="footer-section footer-links">
            <h4>Legal</h4>
            <ul>
              <li><a href="#" className="footer-link">Terms & Conditions</a></li>
              <li><a href="#" className="footer-link">Privacy Policy</a></li>
              <li><a href="#" className="footer-link">Cancellation Policy</a></li>
              <li><a href="#" className="footer-link">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-payment">
            <span>Secure Payments:</span>
            <div className="payment-icons">
              <i className="ri-mastercard-fill" title="Mastercard"></i>
              <i className="ri-visa-fill" title="Visa"></i>
              <i className="ri-paypal-fill" title="PayPal"></i>
              <span className="payment-text" title="Klarna">Klarna</span>
              <i className="ri-bank-card-fill" title="American Express"></i>
            </div>
          </div>
          <p className="footer-copyright">
            &copy; {new Date().getFullYear()} Zoom2Pass Driving School. All rights reserved.
          </p>
        </div>
      </footer>
    );
};


// ==========================================================
// 3. CHAT ASSISTANT COMPONENT (FRONTEND API LOGIC)
// ==========================================================

const INITIAL_MESSAGE = {
    role: 'model',
    parts: [{ 
        text: "Hi! I'm your Zoom2Pass Course Assistant. Tell me about your driving experience (beginner, 10 hours, etc.) and I'll recommend the best course for you!" 
    }]
};

// System instruction logic 
const SYSTEM_INSTRUCTION = `
    You are AI MatchBuy, a friendly and helpful driving course assistant for Zoom2Pass.
    Your primary goal is to help the user find the most suitable driving course from our offerings.
    In your first response only, immediately suggest checking out the best sellers by including the trigger phrase: [SUGGEST:BEST_SELLERS] 
    in your response. Do not use this phrase in subsequent responses.
    Based on the user's experience (beginner, intermediate, passed theory/not, etc.), availability, and test date needs, recommend one of the available intensive courses.
    Keep your responses concise and gently guide them toward the booking process. Your suggestions should relate to intensive courses.
`;

// Gemini API Configuration (Directly in Frontend - TEMPORARY/DANGEROUS)
const GEMINI_API_KEY = "AIzaSyBiuDmwG_h2mah8rPuuYgx8nybr70FmRkA";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";


const ChatAssistant = ({ products, navigateToProduct }) => { 
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([INITIAL_MESSAGE]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    // Helper function to format the product data for the AI context
    const formatProductData = (products) => {
        if (!products || products.length === 0) return "No course data is currently available.";
        return products.map(p => 
            `Course: ${p.title} | Price: ${p.price} | Description Snippet: ${p.subtitle} (Product ID: ${p.id})`
        ).join('; ');
    };

    const handleSend = async () => {
        if (input.trim() === '' || loading) return;

        const userMessage = { role: 'user', parts: [{ text: input.trim() }] };
        let newHistory = [...messages, userMessage];
        
        let messagesToSend = newHistory;
        
        // Logic to add product data and system instruction to the FIRST message
        const isFirstUserMessage = newHistory.length === 2 && newHistory[1].role === 'user';
        
        if (isFirstUserMessage) {
            messagesToSend = JSON.parse(JSON.stringify(newHistory));
            const originalText = messagesToSend[1].parts[0].text;
            
            const productContext = formatProductData(products);
            
            // Prepend system instruction PLUS product data to the actual user message
            messagesToSend[1].parts[0].text = 
                SYSTEM_INSTRUCTION + 
                `\n\n--- COURSE DATA ---\n${productContext}\n--- END DATA ---\n\n` +
                `User Query: ${originalText}`;
        }

        setMessages(newHistory);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch(GEMINI_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Goog-Api-Key': GEMINI_API_KEY, 
                },
                body: JSON.stringify({ contents: messagesToSend.slice(1) }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Gemini HTTP Error:", response.status, errorText);
                throw new Error("HTTP connection failed. Status: " + response.status);
            }

            const data = await response.json();
            
            if (data.error) {
                console.error("Gemini API Error:", data.error.message);
                throw new Error(data.error.message);
            }
            
            const aiResponseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't generate a valid response.";
            const aiResponse = { role: 'model', parts: [{ text: aiResponseText }] };
            
            setMessages(prev => [...prev, aiResponse]);

        } catch (e) {
            console.error("Gemini Chat failed:", e);
            const errorMsg = { 
                role: 'model', 
                parts: [{ 
                    text: `Sorry, I can't connect to the Course Assistant right now. (Error: ${e.message || 'Unknown'})` 
                }] 
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };
    
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };
    
    // --- MESSAGE RENDERING LOGIC ---
    const renderMessageContent = (msg) => {
        const text = msg.parts[0].text;
        
        if (msg.role === 'model' && text.includes('[SUGGEST:BEST_SELLERS]')) {
            // 1. Separate the text from the trigger phrase
            const [preText, postText] = text.split('[SUGGEST:BEST_SELLERS]');
            
            // 2. Render the product cards after the initial AI message
            return (
                <>
                    {preText && <p style={{margin: '0 0 10px'}}>{preText.trim()}</p>}
                    <div style={{display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', alignItems: 'center'}}>
                        <p style={{fontSize: '0.9rem', color: BASE_COLORS.lightGray, width: '100%', textAlign: 'center'}}>Recommended Courses:</p>
                        {products.slice(0, 3).map(product => ( // Show top 3 products
                            <ChatProductCard 
                                key={product.id} 
                                product={product} 
                                navigateToProduct={navigateToProduct}
                            />
                        ))}
                    </div>
                    {postText && <p style={{margin: '10px 0 0'}}>{postText.trim()}</p>}
                </>
            );
        }
        
        // Default text rendering
        return <>{text}</>;
    };

    return (
        <>
            {/* Floating Chat Bubble */}
            <div 
                style={chatStyles.bubble} 
                onClick={() => setIsOpen(true)}
                title="Chat with AI Course Assistant"
            >
                <i className="ri-message-3-line" style={{fontSize: '1.8rem'}}></i>
            </div>

            {/* Chat Window */}
            {isOpen && (
                <div style={chatStyles.chatWindow}>
                    <div style={chatStyles.header}>
                        <span>Zoom2Pass Course Finder</span>
                        <i 
                            className="ri-close-line" 
                            onClick={() => setIsOpen(false)} 
                            style={{cursor: 'pointer', fontSize: '1.5rem'}}
                            title="Close Chat"
                        ></i>
                    </div>
                    
                    <div style={chatStyles.messagesContainer}>
                        {messages.map((msg, index) => (
                            <div 
                                key={index} 
                                style={{
                                    display: 'flex',
                                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    width: '100%',
                                }}
                            >
                                <div style={msg.role === 'user' ? chatStyles.messageUser : chatStyles.messageAI}>
                                    {renderMessageContent(msg)}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div style={{...chatStyles.messageAI, background: BASE_COLORS.aiBg, opacity: 0.8}}>
                                Typing...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    
                    <div style={chatStyles.inputArea}>
                        <input 
                            style={chatStyles.chatInput}
                            type="text" 
                            placeholder="Ask me about courses..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={loading}
                        />
                        <button 
                            style={chatStyles.sendButton} 
                            onClick={handleSend}
                            disabled={loading}
                        >
                            <i className="ri-send-plane-fill"></i>
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};


// ==========================================================
// 4. MAIN COMPONENT (INTEGRATING CHAT ASSISTANT)
// ==========================================================

const HomePage = ({ products, isLoading, error, navigateToCourseSelection, navigateToProduct, BASE_COLORS, portalStyles }) => {
    
    return (
        <>
            <section className="hero-section-final">
                <div className="hero-image-container-final">
                    <img src={car} alt="Zoom2Pass Car" className="hero-car-image-final" />
                    <div className="image-overlay"></div>
                </div>
                <div className="hero-content-overlay-final">
                    <h1 className="hero-heading-final">
                        Ready to drive? Select your course and get behind the wheel.
                    </h1>
                    <div className="search-bar-container-final">
                        <input type="text" placeholder="Enter postcode" className="postcode-input-final" />
                        <button 
                            className="find-course-btn-final"
                            onClick={navigateToCourseSelection}
                        >
                            FIND COURSE
                        </button>
                    </div>
                </div>
            </section>

            <section className="best-sellers-section-final">
                <div className="best-sellers-header-final">
                    <h2 className="best-sellers-title-final">Best Sellers</h2>
                    <div className="best-sellers-controls-final">
                        <a href="#" className="view-all-link-final">View all</a>
                        <i className="ri-arrow-right-s-line"></i>
                    </div>
                </div>
                {isLoading && <p style={{textAlign: 'center', color: BASE_COLORS.lightGray}}>Loading products...</p>}
                {error && <p className="text-red-500" style={{textAlign: 'center', color: BASE_COLORS.redSale}}>{error}</p>}
                {!isLoading && !error && (
                    <div className="product-card-container-final">
                        {products.map(product => (
                            <HomePageProductCard 
                                key={product.id} 
                                product={product} 
                                navigateToProduct={navigateToProduct}
                                BASE_COLORS={BASE_COLORS}
                            />
                        ))}
                    </div>
                )}
            </section>
            
            <USPSection BASE_COLORS={BASE_COLORS} portalStyles={portalStyles} />

            <section className="testimonials-section">
                <h2 className="testimonials-heading">HEAR IT FROM OUR CUSTOMERS</h2>
                <div className="testimonials-content">
                    <div className="desktop-testimonials">
                      <div className="testimonials-grid-first-two-rows">
                        {testimonials.slice(0, 6).map((testimonial) => (
                            <TestimonialCard key={testimonial.id} testimonial={testimonial} BASE_COLORS={BASE_COLORS} />
                        ))}
                      </div>
                      <div className="testimonials-grid-last-row">
                        {testimonials.slice(6, 9).map(testimonial => (
                          <TestimonialCard key={testimonial.id} testimonial={testimonial} BASE_COLORS={BASE_COLORS} />
                        ))}
                      </div>
                    </div>
                    <div className="testimonials-mobile-wrapper">
                         <div className="mobile-testimonials">
                            {testimonials.slice(0, testimonials.length).map(testimonial => (
                                <TestimonialCard key={testimonial.id} testimonial={testimonial} BASE_COLORS={BASE_COLORS} />
                            ))}
                        </div>
                        <div className="mobile-fade-bottom"></div>
                    </div>
                </div>
            </section>
            
            {/* --- AI CHAT ASSISTANT INTEGRATION --- */}
            <ChatAssistant products={products} navigateToProduct={navigateToProduct} />

            <Footer />
        </>
    );
};

export default HomePage;