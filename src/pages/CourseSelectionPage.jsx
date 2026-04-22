import React, { useState } from 'react';

// ==========================================================
// 1. LOCAL STYLES AND CONSTANTS
// ==========================================================

const PRACTICAL_FEE = 150.00;
const THEORY_FEE = 50.00;

const BASE_COLORS = {
    darkBlue: '#131A28',
    blackBg: '#1A2333',
    gold: '#FDC800',
    white: '#FFFFFF',
    lightGray: '#B0BEC5',
    redSale: '#FF4D4F',
};

const courseStyles = {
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
    portalCard: {
        backgroundColor: BASE_COLORS.darkBlue,
        padding: '1.5rem',
        borderRadius: '8px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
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
    }
};

// ==========================================================
// 2. HELPER COMPONENTS
// ==========================================================

const ProductCard = ({ product, transmission, includePractical, includeTheory }) => {
    // Re-use local styles and colors
    const s = courseStyles; 

    // Base price number (using a helper function to sanitize)
    const priceSanitize = (priceStr) => parseFloat(priceStr?.replace('£', '') || 0);

    let priceNum = priceSanitize(product.price);
    let compareNum = priceSanitize(product.compareAtPrice);

    // Apply Fees
    if (includePractical) {
        priceNum += PRACTICAL_FEE;
        compareNum = compareNum ? compareNum + PRACTICAL_FEE : null;
    }
    if (includeTheory) {
        priceNum += THEORY_FEE;
        compareNum = compareNum ? compareNum + THEORY_FEE : null;
    }

    const finalPrice = `£${priceNum.toFixed(2)}`;
    const finalCompareAtPrice = compareNum ? `£${compareNum.toFixed(2)}` : null;
    const savings = finalCompareAtPrice ? (priceSanitize(finalCompareAtPrice) - priceSanitize(finalPrice)).toFixed(2) : null;
    const isSale = !!finalCompareAtPrice;
    
    const courseType = product.title.toLowerCase().includes('automatic') ? 'Automatic' : 'Manual';
    let cleanTitle = product.title.replace(/ - (Automatic|Manual)/i, '').trim();
    if (!cleanTitle) { 
        cleanTitle = product.title;
    }

    return (
        <div className="product-card-final" style={{ backgroundColor: s.portalCard.backgroundColor }}>
            {isSale && savings > 0 && (<div className="save-badge-final">Save £{savings}</div>)}
            <div className="product-icon-final" style={{color: BASE_COLORS.gold}}><i className="ri-road-map-line"></i></div>
            <div className="product-text-content-final">
                <h3 className="product-title-final">{cleanTitle}</h3>
                <p className="product-subtitle-final">
                    {courseType.toUpperCase()} COURSE 
                    {(includePractical || includeTheory) && 
                        <span style={{color: BASE_COLORS.lightGray, marginLeft: '5px', fontSize: '0.85em'}}>
                            (+ Test Fees)
                        </span>
                    }
                </p>
            </div>
            <div className="product-price-final" style={{color: BASE_COLORS.white}}><span>{finalPrice}</span></div>
            <div className="product-prices-bottom-final">
                {finalCompareAtPrice && (
                    <div>
                        <span className="price-strike-final" style={{color: BASE_COLORS.redSale}}>{finalCompareAtPrice}</span>
                        <span className="discount-badge-final">SALE</span>
                    </div>
                )}
            </div>
            <button className="book-now-btn-final" style={{backgroundColor: BASE_COLORS.gold, color: BASE_COLORS.darkBlue}}>BOOK NOW</button>
        </div>
    );
};

// --- USP SECTION FOR COURSE SELECTION PAGE ---
const CourseSelectionUSPSection = () => {
    const metrics = [
        { title: "Avg. time to find test", value: "3-7 days", icon: "ri-time-line", color: BASE_COLORS.gold },
        { title: "Avg. time to allocate instructor", value: "2-4 weeks", icon: "ri-user-line", color: BASE_COLORS.lightGray }, 
        { title: "Pass rate", value: "48% higher", icon: "ri-file-text-line", color: BASE_COLORS.gold, note: "than the national avg." },
    ];
    
    const s = courseStyles;

    return (
        <div style={{ padding: '2rem 1rem', maxWidth: '1000px', margin: '3rem auto' }}>
            <div style={{
                height: '5px',
                background: BASE_COLORS.gold,
                marginBottom: '2rem',
                borderRadius: '5px',
            }}></div>
            <div style={{ display: 'flex', justifyContent: 'space-around', gap: '1rem', backgroundColor: courseStyles.portalCard.backgroundColor, padding: '2rem', borderRadius: '10px', boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)' }}>
                {metrics.map((metric, index) => (
                    <div key={index} style={{ textAlign: 'center', flex: 1, padding: '0 1rem' }}>
                        <p style={{ color: BASE_COLORS.lightGray, fontWeight: '600', fontSize: '0.9rem', margin: 0 }}>{metric.title}</p>
                        <i className={metric.icon} style={{ fontSize: '2rem', color: metric.color, margin: '0.5rem 0' }}></i>
                        <h3 style={{ color: metric.color, fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>{metric.value}</h3>
                        {metric.note && <p style={{ color: BASE_COLORS.lightGray, fontSize: '0.75rem', margin: '0' }}>{metric.note}</p>}
                    </div>
                ))}
            </div>
        </div>
    );
};


// ==========================================================
// 3. MAIN COMPONENT
// ==========================================================

const CourseSelectionPage = ({ products }) => {
    const [transmission, setTransmission] = useState('manual');
    const [includePractical, setIncludePractical] = useState(true); 
    const [includeTheory, setIncludeTheory] = useState(true);

    const s = courseStyles;

    // Filter products based on selected transmission
    const filteredProducts = products.filter(p => 
        p.title.toLowerCase().includes(transmission.toLowerCase())
    );

    // Helper to render the custom fee toggle
    const FeeToggle = ({ label, checked, onChange }) => (
        <label style={s.feeToggleLabel}>
            <span style={{fontWeight: '600'}}>
                <i className={`ri-${label.toLowerCase().includes('practical') ? 'steering-2-line' : 'book-open-line'}`} style={{marginRight: '8px', color: BASE_COLORS.gold}}></i>
                {label}
            </span>
            <input 
                type="checkbox" 
                checked={checked}
                onChange={onChange}
                style={{
                    ...s.feeToggleCheckbox,
                    ...(checked ? s.feeToggleChecked : {})
                }}
            />
        </label>
    );

    return (
        <div style={s.courseSelectionContainer}>
            <h1 style={s.courseSelectionTitle}>
                <span style={{color: BASE_COLORS.gold}}>1.</span> Choose Your Transmission
            </h1>

            {/* Transmission Toggle UI */}
            <div style={s.toggleContainer}>
                <button
                    style={{ 
                        ...s.toggleButton, 
                        ...(transmission === 'manual' ? s.toggleActive : {}) 
                    }}
                    onClick={() => setTransmission('manual')}
                >
                    <i className="ri-drives-line" style={{marginRight: '8px'}}></i>
                    MANUAL
                </button>
                <button
                    style={{ 
                        ...s.toggleButton, 
                        ...(transmission === 'automatic' ? s.toggleActive : {}) 
                    }}
                    onClick={() => setTransmission('automatic')}
                >
                    <i className="ri-speed-up-line" style={{marginRight: '8px'}}></i>
                    AUTOMATIC
                </button>
            </div>
            
            {/* Practical and Theory Toggles */}
            <h1 style={{...s.courseSelectionTitle, fontSize: '1.5rem', marginBottom: '1.5rem'}}>
                <span style={{color: BASE_COLORS.gold}}>2.</span> Add Official DVSA Fees
            </h1>
            <div style={s.feeToggleBox}>
                <FeeToggle 
                    label={`Practical Test Fee (+£${PRACTICAL_FEE.toFixed(2)})`}
                    checked={includePractical}
                    onChange={() => setIncludePractical(!includePractical)}
                />
                <FeeToggle 
                    label={`Theory Test Fee (+£${THEORY_FEE.toFixed(2)})`}
                    checked={includeTheory}
                    onChange={() => setIncludeTheory(!includeTheory)}
                />
            </div>

            {/* USP SECTION */}
            <CourseSelectionUSPSection />


            <h2 className="best-sellers-title-final" style={{textAlign: 'center', marginBottom: '1.5rem', marginTop: '2rem'}}>
                Recommended {transmission} Courses
            </h2>

            {filteredProducts.length === 0 ? (
                <p style={{textAlign: 'center', color: BASE_COLORS.redSale, fontWeight: '700'}}>
                    {products.length === 0 
                        ? "Loading courses..." 
                        : `No ${transmission} courses found. Please check your Shopify API access.`
                    }
                </p>
            ) : (
                <div className="product-card-container-final">
                    {filteredProducts.map(product => (
                        <ProductCard 
                            key={product.id} 
                            product={product} 
                            transmission={transmission} 
                            includePractical={includePractical}
                            includeTheory={includeTheory}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default CourseSelectionPage;