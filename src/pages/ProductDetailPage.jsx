// ProductDetailPage.jsx (FULLY DYNAMIC & DIRECT CHECKOUT FIX)

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// Import services and constants from shopify.jsx
import { 
    fetchProductDetailByNumericalId, 
    SHOPIFY_DOMAIN 
} from './shopify.jsx'; 

// Placeholder image fallback
import genericCourseImage from '../assets/zoom2pass-car.png'; 

const ProductDetailPage = ({ products, BASE_COLORS, portalStyles }) => {
    const { productId } = useParams(); 
    const navigate = useNavigate();
    
    const [productDetail, setProductDetail] = useState(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(true);
    const [detailError, setDetailError] = useState(null);
    
    // Determine the current transmission based on product title
    const [currentTransmission, setCurrentTransmission] = useState('Manual');

    useEffect(() => {
        const loadProductDetail = async () => {
            if (!productId) return;
            setIsLoadingDetail(true);
            setDetailError(null);
            
            try {
                const data = await fetchProductDetailByNumericalId(productId);
                setProductDetail(data);
                
                // Detect if the loaded product is Automatic or Manual from title
                if (data.title.toLowerCase().includes('automatic')) {
                    setCurrentTransmission('Automatic');
                } else {
                    setCurrentTransmission('Manual');
                }
            } catch (err) {
                setDetailError(err.message || "Failed to load course details.");
            } finally {
                setIsLoadingDetail(false);
            }
        };

        loadProductDetail();
    }, [productId]);

    // --- LOGIC TO SWITCH PRODUCTS VIA TOGGLE ---
    const handleTransmissionSwitch = (targetType) => {
        if (targetType === currentTransmission) return;

        // Get the current hours (e.g., "10") from the current product title
        const hoursMatch = productDetail.title.match(/(\d+)/);
        const hours = hoursMatch ? hoursMatch[0] : null;

        if (!hours) return;

        // Search global list for matching hours + target transmission
        const targetProduct = products.find(p => 
            p.title.includes(hours) && 
            p.title.toLowerCase().includes(targetType.toLowerCase())
        );

        if (targetProduct) {
            const cleanId = targetProduct.id.split('/').pop();
            navigate(`/product/${cleanId}`);
        } else {
            alert(`The ${targetType} version of this ${hours}-hour course is not currently listed.`);
        }
    };

    if (isLoadingDetail) {
        return <div style={{ minHeight: '80vh', padding: '5rem 1rem', textAlign: 'center', color: BASE_COLORS.white, backgroundColor: BASE_COLORS.blackBg }}>
            <h1 style={{color: BASE_COLORS.gold}}>Loading Course Details...</h1>
        </div>;
    }

    if (detailError || !productDetail) {
        return <div style={{ minHeight: '80vh', padding: '5rem 1rem', textAlign: 'center', color: BASE_COLORS.redSale, backgroundColor: BASE_COLORS.blackBg }}>
            <h1 style={{color: BASE_COLORS.redSale}}>Error Loading Course</h1>
            <p style={{color: BASE_COLORS.lightGray}}>{detailError}</p>
        </div>;
    }
    
    // Shopify Pricing Logic
    const variantKey = Object.keys(productDetail.variants)[0];
    const currentVariant = productDetail.variants[variantKey];
    const price = currentVariant?.price;
    const comparePrice = currentVariant?.compareAtPrice;

    // Extract Hours for content
    const hoursMatch = productDetail.title.match(/(\d+)/);
    const dynamicHours = hoursMatch ? hoursMatch[0] : 'XX';
    
    const handleAddToCart = (e) => {
        e.preventDefault();
        const variantNumericalId = currentVariant.id.split('/').pop();
        
        const shopifyPassword = 'Seyma-123'; 
        
        window.location.href = `https://${SHOPIFY_DOMAIN}/cart/add?id=${variantNumericalId}&quantity=1&password=${shopifyPassword}&return_to=/checkout`;
    };

    const s = portalStyles;
    const containerStyle = { padding: '3rem 1rem', backgroundColor: BASE_COLORS.blackBg, minHeight: '90vh' };
    const sidebarStyle = { ...s.portalCard, position: 'sticky', top: '20px', padding: '2rem' };

    return (
        <div style={containerStyle}>
            <h1 style={{ ...s.courseSelectionTitle, textAlign: 'left', marginBottom: '1rem', borderBottom: 'none' }}>
                {productDetail.title}
            </h1>
            <p style={{ color: BASE_COLORS.lightGray, marginBottom: '2rem', fontSize: '1.1rem' }}>
                Fast-track your driving test with our intensive {dynamicHours}-hour {currentTransmission} course.
            </p>

            <div style={{ display: 'grid', gap: '2rem', maxWidth: '1200px', margin: '0 auto', gridTemplateColumns: window.innerWidth >= 768 ? '2fr 1fr' : '1fr' }}>
                
                {/* LEFT COLUMN: INFO */}
                <div>
                    <img 
                        src={productDetail.images?.[0] || genericCourseImage} 
                        alt={productDetail.title} 
                        style={{ width: '100%', maxHeight: '450px', objectFit: 'cover', borderRadius: '8px', marginBottom: '2rem' }}
                    />

                    <div style={{...s.portalCard, marginBottom: '2rem', backgroundColor: BASE_COLORS.darkBlue}}>
                        <h2 style={{ color: BASE_COLORS.gold, fontSize: '1.5rem', borderBottom: `1px solid #334155`, paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                            What's Included?
                        </h2>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ color: BASE_COLORS.white, marginBottom: '0.8rem' }}>
                                <i className="ri-check-line" style={{ color: BASE_COLORS.greenAccent, marginRight: '0.5rem' }}></i> 
                                <strong>{dynamicHours} Hours</strong> of 1-to-1 intensive {currentTransmission} tuition.
                            </li>
                            <li style={{ color: BASE_COLORS.white, marginBottom: '0.8rem' }}>
                                <i className="ri-check-line" style={{ color: BASE_COLORS.greenAccent, marginRight: '0.5rem' }}></i> 
                                <strong>Practical Driving Test Fee</strong> Included.
                            </li>
                            <li style={{ color: BASE_COLORS.white, marginBottom: '0.8rem' }}>
                                <i className="ri-check-line" style={{ color: BASE_COLORS.greenAccent, marginRight: '0.5rem' }}></i> 
                                <strong>Fast-Track Test</strong> Booking service included.
                            </li>
                        </ul>
                    </div>

                    <div style={{...s.portalCard, backgroundColor: BASE_COLORS.darkBlue}}>
                        <h2 style={{ color: BASE_COLORS.white, fontSize: '1.5rem', marginBottom: '1rem' }}>
                            Course suitability and structure
                        </h2>
                        <div 
                            style={{color: BASE_COLORS.lightGray, lineHeight: '1.6'}} 
                            dangerouslySetInnerHTML={{ __html: productDetail.description || "Description coming soon." }} 
                        />
                    </div>
                </div>

                {/* RIGHT COLUMN: BOOKING BOX */}
                <div>
                    <div style={sidebarStyle}>
                        <div style={{ borderBottom: `1px solid #334155`, paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                            <p style={{ color: BASE_COLORS.lightGray, margin: 0 }}>Total Investment ({currentTransmission}):</p>
                            {comparePrice && (
                                <p style={{ color: BASE_COLORS.redSale, textDecoration: 'line-through', fontSize: '1.2rem', margin: '0.25rem 0' }}>
                                    {comparePrice}
                                </p>
                            )}
                            <h2 style={{ color: BASE_COLORS.white, fontSize: '2.5rem', margin: 0 }}>
                                {price}
                            </h2>
                        </div>

                        {/* TOGGLE IN SIDEBAR */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', color: BASE_COLORS.white, marginBottom: '0.8rem', fontWeight: '600' }}>
                                Select Transmission:
                            </label>
                            <div style={{ ...s.toggleContainer, margin: '0', maxWidth: '100%' }}>
                                <button 
                                    style={{ ...s.toggleButton, ...(currentTransmission === 'Manual' ? s.toggleActive : {}) }}
                                    onClick={() => handleTransmissionSwitch('Manual')}
                                >
                                    Manual
                                </button>
                                <button 
                                    style={{ ...s.toggleButton, ...(currentTransmission === 'Automatic' ? s.toggleActive : {}) }}
                                    onClick={() => handleTransmissionSwitch('Automatic')}
                                >
                                    Automatic
                                </button>
                            </div>
                        </div>

                        <button style={{ ...s.authPrimaryButton, width: '100%', marginTop: '0.5rem' }} onClick={handleAddToCart}>
                            BOOK {currentTransmission.toUpperCase()} COURSE
                        </button>
                        
                        <p style={{ color: BASE_COLORS.lightGray, fontSize: '0.8rem', textAlign: 'center', marginTop: '1rem' }}>
                            Secured checkout via Shopify.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ProductDetailPage;