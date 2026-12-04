// ========================================
// 1. Import Dependencies
// ========================================

import jwt from 'jsonwebtoken';


// ========================================
// 2. Authentication Middleware
// ========================================

export const auth = (...roles) => {

    return (req, res, next) => {

        try {

            // Extract Authorization Token
            const token = (req.headers.authorization || '')
                .replace(/^Bearer /, '');


            // Verify JWT Token
            req.user = jwt.verify(
                token,
                process.env.JWT_SECRET
            );


            // ========================================
            // 3. Role-Based Access Control
            // ========================================

            if (
                roles.length &&
                !roles.includes(req.user.role)
            ) {

                return res.status(403).json({
                    error: 'Access denied'
                });

            }


            // Continue to the Next Middleware
            next();

        } catch {

            // ========================================
            // 4. Authentication Error Handling
            // ========================================

            return res.status(401).json({
                error: 'Please sign in'
            });

        }

    };

};
