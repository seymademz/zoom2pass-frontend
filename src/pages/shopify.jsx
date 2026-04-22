// ==========================================================
// SHOPIFY API CONFIGURATION (Moved from App.jsx)
// ==========================================================
export const SHOPIFY_DOMAIN = "zoom2pass.myshopify.com";
const API_VERSION = "2023-01";
const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_DOMAIN}/api/${API_VERSION}/graphql.json`;

// --- UNIFIED TOKEN ---
const STOREFRONT_ACCESS_TOKEN = "1b40f1d82e126d124bae9f36629e4ab7"; 

// ==========================================================
// SHOPIFY API SERVICE FUNCTIONS
// ==========================================================

// --- General Shopify Fetcher for Storefront API (Frontend Use) ---
export const shopifyFetch = async (query, variables = {}) => {
    // Implement exponential backoff for API calls
    for (let i = 0; i < 3; i++) { // Retry up to 3 times
        try {
            const response = await fetch(SHOPIFY_STOREFRONT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Shopify-Storefront-Access-Token': STOREFRONT_ACCESS_TOKEN, 
                },
                body: JSON.stringify({ query, variables }),
            });

            if (!response.ok) {
                if (response.status === 429 && i < 2) { // 429 Too Many Requests, retry
                    await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
                    continue;
                }
                throw new Error(`Shopify network error: ${response.statusText}`);
            }

            const jsonResponse = await response.json();
            
            if (jsonResponse.errors) {
                 throw new Error(`GraphQL Error: ${jsonResponse.errors.map(e => e.message).join(' | ')}`);
            }

            return jsonResponse;

        } catch (error) {
            if (i === 2) throw error; // Re-throw the error on the final attempt
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
    }
};


// ==========================================================
// --- PRODUCT FETCHING LOGIC (For Homepage) ---
// ==========================================================

const HOMEPAGE_PRODUCT_QUERY = `#graphql
    query ProductsFetch {
        products(first: 10, sortKey: CREATED_AT) {
            edges {
                node {
                    id
                    title
                    handle
                    hours: metafield(namespace: "custom", key: "lesson_hours") { value }
                    variants(first: 5) {
                        edges {
                            node {
                                id
                                title
                                price { amount currencyCode }
                                compareAtPrice { amount currencyCode }
                            }
                        }
                    }
                }
            }
        }
    }
`;

export const fetchShopifyProducts = async () => {
    const data = await shopifyFetch(HOMEPAGE_PRODUCT_QUERY);

    const rawProducts = data.data?.products?.edges || [];

    const apiProducts = rawProducts
        .map(edge => {
            const product = edge.node;
            // Find the lowest price variant to display on the homepage card (or just the first one)
            const defaultVariant = product.variants?.edges?.[0]?.node || {};
            const priceAmount = parseFloat(defaultVariant.price?.amount || '0.00').toFixed(2);

            if (priceAmount === '0.00') {
                return null;
            }
            
            const compareAmount = defaultVariant.compareAtPrice?.amount
                ? parseFloat(defaultVariant.compareAtPrice.amount).toFixed(2)
                : null;

            return {
                id: product.id, // Full GID
                title: product.title,
                handle: product.handle,
                hours: product.hours?.value,
                price: `£${priceAmount}`,
                compareAtPrice: compareAmount ? `£${compareAmount}` : null,
            };
        })
        .filter(p => p !== null);

    return apiProducts;
};

// ==========================================================
// --- PRODUCT DETAIL FETCHING LOGIC (For ProductDetailPage) ---
// ==========================================================

// Query to fetch a single product by its GID
const PRODUCT_DETAIL_QUERY = `#graphql
  query ProductDetail($id: ID!) {
    product(id: $id) {
        id
        title
        descriptionHtml
        hours: metafield(namespace: "custom", key: "lesson_hours") { value }
        variants(first: 5) {
            edges {
                node {
                    id
                    title
                    price { amount currencyCode }
                    compareAtPrice { amount currencyCode }
                    selectedOptions {
                        name
                        value
                    }
                }
            }
        }
    }
  }
`;

/**
 * Reconstructs the full Shopify GID string from the numerical ID part.
 * @param {string} numericalId - The numerical ID from the URL (e.g., '10273748779344')
 * @returns {string} The full GID (e.g., 'gid://shopify/Product/10273748779344')
 */
export const reconstructProductGid = (numericalId) => {
    return `gid://shopify/Product/${numericalId}`;
};

/**
 * Fetches full product details, including all variants and their GIDs/prices.
 * @param {string} numericalId - The clean numerical ID from the URL.
 */
export const fetchProductDetailByNumericalId = async (numericalId) => {
    const gid = reconstructProductGid(numericalId);
    
    const data = await shopifyFetch(PRODUCT_DETAIL_QUERY, { id: gid });
    const product = data.data?.product;

    if (!product) {
        throw new Error(`Product with ID ${numericalId} not found.`);
    }

    // Process variants into a usable map (e.g., { 'Manual': { id: GID, price: 999 }, 'Automatic': ... })
    const variantMap = {};
    product.variants?.edges?.forEach(edge => {
        const variant = edge.node;
        // Assuming your variants use "Manual" or "Automatic" in the title or options
        const transmissionType = variant.title.includes('Automatic') ? 'Automatic' : 'Manual';
        
        variantMap[transmissionType] = {
            id: variant.id, // FULL Variant GID
            price: `£${parseFloat(variant.price.amount).toFixed(2)}`,
            compareAtPrice: variant.compareAtPrice ? `£${parseFloat(variant.compareAtPrice.amount).toFixed(2)}` : null,
        };
    });

    return {
        id: product.id,
        title: product.title,
        description: product.descriptionHtml,
        hours: product.hours?.value,
        variants: variantMap,
    };
};


// --- CUSTOMER SERVICE FUNCTIONS (UNMODIFIED) ---
export const createShopifyCustomer = async ({ email, password, firstName, lastName, phone }) => {
    const query = `
        mutation customerCreate($input: CustomerCreateInput!) {
            customerCreate(input: $input) {
                customer {
                    id
                    email
                }
                customerUserErrors {
                    field
                    message
                    code
                }
            }
        }
    `;

    const input = { email, password, firstName, lastName, phone, acceptsMarketing: true };
    
    const response = await shopifyFetch(query, { input }); 

    const customerCreate = response.data?.customerCreate;
    if (!customerCreate) {
        throw new Error("Shopify returned an unexpected response structure during customer creation.");
    }

    const errors = customerCreate.customerUserErrors;

    if (errors && errors.length > 0) {
        const primaryError = errors[0];
        if (primaryError.code === 'TAKEN') {
            throw new Error('This email address is already registered. Please log in.');
        }
        throw new Error(errors.map(err => err.message).join(', '));
    }

    return customerCreate.customer;
};


// --- CUSTOMER LOGIN / FETCH DETAILS ---
export const createShopifyCustomerAccessToken = async (email, password) => {
    const query = `
        mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
            customerAccessTokenCreate(input: $input) {
                customerAccessToken {
                    accessToken
                    expiresAt
                }
                customerUserErrors {
                    field
                    message
                    code
                }
            }
        }
    `;
    const input = { email, password };

    const response = await shopifyFetch(query, { input }); 
    
    const tokenCreate = response.data?.customerAccessTokenCreate;
    if (!tokenCreate) {
        throw new Error("Shopify returned an unexpected response structure during login.");
    }
    
    const errors = tokenCreate.customerUserErrors;

    if (errors && errors.length > 0) {
        const primaryError = errors[0];
        
        if (primaryError.code === 'UNIDENTIFIED_CUSTOMER') {
             throw new Error('Login failed. Please check your email and password, or confirm account activation.');
        }

        throw new Error(errors.map(err => err.message).join(', '));
    }

    return tokenCreate.customerAccessToken.accessToken;
};

export const getCustomerDetails = async (accessToken) => {
    const query = `
        query customer($customerAccessToken: String!) {
          customer(customerAccessToken: $customerAccessToken) {
            id
            firstName
            lastName
            email
            tags
            phone
          }
        }
    `;
    
    const response = await shopifyFetch(query, { customerAccessToken: accessToken });
    
    return response.data?.customer;
}
