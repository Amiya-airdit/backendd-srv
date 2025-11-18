module.exports = async (req, res, next) => {
    console.log("first line");
    const cds = require("@sap/cds");
    const passport = require('passport')
    const BearerStrategy = require('passport-azure-ad').BearerStrategy;
    //const { PublicClientApplication } = require('@azure/msal-node');
    const express = require('express');
    const xsenv = require('@sap/xsenv');
    const xssec = require('@sap/xssec');
    const jwt = require('jsonwebtoken');
    const axios = require('axios');
    const jwksClient = require('jwks-rsa');
    const jwksUri ='https://a8emy1lrr.accounts.cloud.sap/oauth2/certs';
    const { ConfidentialClientApplication } = require('@azure/msal-node');
    // xsenv.loadEnv();
    const app = express();

    // const services = xsenv.getServices({ uaa: { tag: 'xsuaa' } });
    // console.log("after getting service");
    const userType = req.headers['usertype'];
    const authHeader = req.headers['authorization'];
   if (!authHeader) {
        console.log("Authorization header missing");
        return res.status(403).json({ message: 'No authorization header provided' });
    }
    const token = authHeader.split(' ')[1];
    console.log(token, '---MicrosoftToken')
    console.log("before security context");
    console.log("user type" + userType);
    if (userType === 'ext') {
        // // xssec.createSecurityContext(token, services.uaa, (err, securityContext) => {
        // //     console.log("after security context");
        // //     if (err) {
        // //         console.log("getting into error")
        // //         return res.status(401).send('Invalid token');
        // //     } else {
        // //         console.log("Success")
        // //         console.log("nnnnnnnnnnnnnn" + securityContext.getEmail());
        //         req.user = new cds.User({
        //             id: 'amiya@airditsoftware.com',
        //             roles: [],
        //             attr: {

        //             }
        //         });
        // //         // req.securityContext = securityContext;
        // //         // return res.status(200).send('Token Validated');
        // //         console.log(req.user.id);

        // //     }
        //     next();
        // // });
        //----------------------------------previous code was for xsuaa
        // Cloud Identity Service credentials
        const cloudIdentityServiceCredentials = {
                clientid:"c66562f4-7f9e-4953-8f39-a30a4f3c057e",
                clientsecret:"q[ZXPRCqlCq57RKg2yZKfGn2yQg@oLc?-fX",
                url:"https://a8emy1lrr.accounts.cloud.sap",
                authorization_endpoint:"https://a8emy1lrr.accounts.cloud.sap/oauth2/authorize",
                zone_uuid:"bde1bda5-290a-4aea-9c2e-01247db8d673"
            };
           
 
            if (!token) {
                return res.status(403).json({ message: 'No token provided' });
            }
         
            try {
                // Decode the token header to get the `kid`
                const decodedHeader = jwt.decode(token, { complete: true });
                const kid = decodedHeader.header.kid;
         
                // Fetch JWKS from the Identity Service
                const response = await axios.get(jwksUri);
         
                // Find the matching key using `kid`
                const signingKey = response.data.keys.find(key => key.kid === kid);
         
                if (!signingKey) {
                    return res.status(401).json({ message: 'Invalid token - Key ID mismatch' });
                }
         
                // Extract the public key from the `x5c` field and format it
                const cert = signingKey.x5c[0];
                const publicKey = `-----BEGIN CERTIFICATE-----\n${cert}\n-----END CERTIFICATE-----`;
         
                // Verify the token using the public key
                jwt.verify(token, publicKey, { algorithms: ['RS256'] }, (err, decodedToken) => {
                    if (err) {
                        return res.status(401).json({ message: 'Invalid token', error: err.message });
                    }
         
                    // Token is valid, proceed to the next middleware
                    // req.user = decodedToken.email;
                    req.user = new cds.User({
                        id: decodedToken.email,
                        roles: [],
                        attr: {
            
                        }
                    });
                    console.log('---------------------decoded token',decodedToken);
                    next();
                });
            } catch (error) {
                return res.status(500).json({ message: 'Failed to authenticate token', error: error.message });
            }
            
    } else if (userType === 'int') {
        console.log(userType,'------------------------userType')
        const msalConfig = {
            // auth: {
            //     clientId: '258a8717-eee4-4d3e-a9fa-5b92c56b398c',
            //     authority: 'https://login.microsoftonline.com/35db81e3-52bb-42a9-9d79-0a40236ee492',
            //     clientSecret: 'gDN8Q~w4alYVGJBuPb5CfUwYoUlhZXrNnEMLzbzh',
            // }
            //for development
              auth: {
                clientId: '840f1663-ff03-484d-94db-473c2fa56eaa',
                authority: 'https://login.microsoftonline.com/2a159305-8036-4b31-80c6-d9c8078cd1b4',
                clientSecret: 'hn18Q~VOKmDhpHFcwkLHbSUcNhQyVd~Q3kKwKao3',
            }
            //for quality
        };
        // const tokenRequest = {
        //     scopes: ["api://258a8717-eee4-4d3e-a9fa-5b92c56b398c/Test"],
        //     oboAssertion: token
        // };
        //for development
        const tokenRequest = {
            scopes: ["api://840f1663-ff03-484d-94db-473c2fa56eaa/QAM"],
            oboAssertion: token
        };
        //for quality
        const cca = new ConfidentialClientApplication(msalConfig);
        try {
            console.log("a..................." + token);
            const response = await cca.acquireTokenOnBehalfOf(tokenRequest);
            console.log("Token is valid:", response);//->>>>>>>>>>>
            // return response;
            const decoded = jwt.decode(token);
            console.log(decoded,'----------------------------------');
        req.user = new cds.User({
            id: decoded.unique_name,
            roles: [],
            attr: {

            }
        });
            console.log(req.user.id,"+++++++++++++++++++++++++");
        next();
        } catch (error) {
            console.error("Token validation failed:", error);
            return null;
        }

    }

    // req.user = new cds.User({
    //                 id: 'amiya@airditsoftware.com',
    //                 roles: [],
    //                 attr: {

    //                 }
    //             });
    //             console.log(req.user.id,"+++++++++++++++++++++++++");
    //             next();


    ///////////////microsoft start //////////////////////////////////////
    // const azureAdConfig = {
    //     identityMetadata: 'https://login.microsoftonline.com/35db81e3-52bb-42a9-9d79-0a40236ee492/v2.0/.well-known/openid-configuration',
    //     clientID: '258a8717-eee4-4d3e-a9fa-5b92c56b398c',
    //     audience:'258a8717-eee4-4d3e-a9fa-5b92c56b398c',
    //     validateIssuer: false,
    //     issuer: 'https://login.microsoftonline.com/35db81e3-52bb-42a9-9d79-0a40236ee492/v2.0',
    //     loggingLevel: 'info',
    //     passReqToCallback: false
    //   };

    // // // Initialize passport with Azure AD Bearer Strategy
    // console.log('Passport.use-----')

    // app.use(passport.initialize());

    // passport.use(new BearerStrategy(azureAdConfig,
    //     (token, done) => {
    //         // Perform any additional checks here if needed
    //         console.log('Bearer startegy instantiated -----');
    //         done(null, token);
    //     }));

    // // // Define a middleware function to validate the access token
    // console.log('Passport.authenticate-----')
    // passport.authenticate('oauth-bearer', { session: false }, (err, user, info) => {
    //     if (err) {
    //         console.log("Auth error---"+err.message);
    //         return res.status(401).json({ error: 'Unauthorized' });
    //     }
    //     if (!user) {
    //         return res.status(401).json({ error: 'Unauthorized' });
    //     }
    //     // Attach user info to the request object
    //     console.log('Toekn authorizeddddddddddddddd')
    //    req.user = user;
    //              req.user = new cds.User({
    //             id: 'Amiya@airditsoftware1111.com',
    //             roles: [],
    //             attr: {

    //             }
    //           })
    //     next();
    // })(req, res, next);

    //////////////microsoft end //////////////////////////////////////////






    //next();
};

// Define a middleware function to validate the access token

