/**
 * SoftMax - Authentication Middleware
 * JWT-based authentication
 */

const jwt = require('jsonwebtoken');
const config = require('../config/config');

/**
 * Verify JWT token from request header
 */
function authMiddleware(req, res, next) {
    try {
        // Get token from header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Erişim reddedildi. Token bulunamadı.'
            });
        }

        // Verify token
        jwt.verify(token, config.jwt.secret, (err, decoded) => {
            if (err) {
                return res.status(403).json({
                    success: false,
                    message: 'Geçersiz veya süresi dolmuş token.'
                });
            }

            // Attach user info to request
            req.user = decoded;
            next();
        });
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Kimlik doğrulama hatası.'
        });
    }
}

module.exports = authMiddleware;
