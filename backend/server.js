// server.js - Node.js Express Server
// This runs on http://localhost:3001

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
// We require the common fetch module used in Node environments
const fetch = require('node-fetch'); 

const app = express();
const PORT = 3001;

// --- CRITICAL CONFIGURATION ---
const SHOPIFY_DOMAIN = "zoom2pass.myshopify.com";
// Switched to a slightly older, generally more stable Admin API version for custom apps
const API_VERSION = "2023-07"; 
// 🛑 WARNING: This token is EXPOSED when running the server. ONLY use for secure local testing.
const ADMIN_API_ACCESS_TOKEN = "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"; 
const SHOPIFY_ADMIN_URL = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/graphql.json`;

// --- MIDDLEWARE ---
// 1. CORS: Allows your React app (running on ports 5173 or 3000) to communicate with this server (port 3001).
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] })); 
// 2. Body Parser: Parses incoming JSON request bodies.
app.use(bodyParser.json());

// --- ADMIN API FETCH UTILITY ---
const adminFetch = async (query, variables = {}) => {
    // ⚠️ WARNING: This code runs on your server and uses the Admin API Key.
    const response = await fetch(SHOPIFY_ADMIN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Access-Token': ADMIN_API_ACCESS_TOKEN, // Protected Token is used here
        },
        body: JSON.stringify({ query, variables }),
    });

    // Check the raw HTTP response status
    if (!response.ok) {
        const errorBody = await response.text();
        console.error(`\n--- SHOPIFY ADMIN API ERROR ---`);
        console.error(`Status: ${response.status} ${response.statusText}`);
        console.error(`URL: ${SHOPIFY_ADMIN_URL}`);
        console.error(`Response Body:`, errorBody.substring(0, 500) + '...');
        console.error(`-------------------------------\n`);
        
        throw new Error(`Admin API rejected the request (${response.status}). Check server console for body.`);
    }

    const jsonResponse = await response.json();
    
    if (jsonResponse.errors) {
        console.error("Admin GraphQL Error:", jsonResponse.errors);
        throw new Error(`Admin GraphQL Error: ${jsonResponse.errors.map(e => e.message).join(' | ')}`);
    }

    return jsonResponse;
};

// --- TAGGING LOGIC ENDPOINT (POST /api/tag-customer) ---
app.post('/api/tag-customer', async (req, res) => {
    const { email, tags } = req.body;
    
    if (!email || !tags || tags.length === 0) {
        return res.status(400).json({ error: "Missing email or tags for tagging operation." });
    }

    try {
        console.log(`[Admin Tagging] Starting process for: ${email}`);

        // 1. Find the customer's Admin GID (Global ID)
        const findQuery = `{
            customers(first: 1, query: "email:${email}") {
                edges {
                    node {
                        id
                    }
                }
            }
        }`;
        
        const findResponse = await adminFetch(findQuery);
        const customerId = findResponse.data.customers.edges[0]?.node.id;

        if (!customerId) {
            return res.status(404).json({ error: "Customer created but Admin ID lookup failed (ID not found). This may happen if the customer record is not yet propagated in Shopify." });
        }

        // 2. Apply the Tags using the Admin GraphQL API Mutation
        const tagMutation = `
            mutation tagsAdd($id: ID!, $tags: [String!]!) {
                tagsAdd(id: $id, tags: $tags) {
                    node {
                        ... on Customer {
                            tags
                        }
                    }
                    userErrors {
                        field
                        message
                    }
                }
            }
        `;
        
        const tagVariables = {
            id: customerId, 
            tags: tags      // e.g., ["student"]
        };

        const tagResponse = await adminFetch(tagMutation, tagVariables);

        if (tagResponse.data.tagsAdd.userErrors.length > 0) {
            console.error("Tagging mutation failed:", tagResponse.data.tagsAdd.userErrors);
            return res.status(500).json({ error: `Tagging failed on Shopify: ${tagResponse.data.tagsAdd.userErrors.map(e => e.message).join(', ')}` });
        }

        console.log(`[Admin Tagging] Successfully tagged customer ${email} with: ${tags}`);
        return res.status(200).json({ success: true, tags: tagResponse.data.tagsAdd.node.tags });

    } catch (e) {
        console.error("Server-side tagging error (Caught):", e.message);
        return res.status(500).json({ success: false, error: "Server-side error during tagging. Check server console." });
    }
});

// --- SERVER START ---
app.listen(PORT, () => {
    console.log(`\n\n✅ Node Tagging Server running securely at http://localhost:${PORT}`);
    console.log(`   (This server holds the Admin Token for tagging operations)`);
    console.log(`\n   --- RUN YOUR REACT APP NOW (e.g., npm start) ---`);
});
