// ========================================
// 1. Import Dependencies
// ========================================

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';


// Import Database Configuration
import { db } from './config/db.js';


// Import API Routes
import api from './routes/api.js';


// ========================================
// 2. Validate JWT Secret
// ========================================

if (
    (process.env.JWT_SECRET || '').length < 32 ||
    process.env.JWT_SECRET.startsWith('replace-')
) {
    throw new Error('Set a secure JWT_SECRET in .env');
}


// ========================================
// 3. Initialize Express Application
// ========================================

const app = express();


// ========================================
// 4. Configure Middleware
// ========================================

// Enable Cross-Origin Resource Sharing
app.use(
    cors({
        origin:
            process.env.FRONTEND_ORIGIN ||
            'http://localhost:5173'
    })
);


// Parse Incoming JSON Requests
app.use(
    express.json({
        limit: '100kb'
    })
);


// ========================================
// 5. Health Check Endpoint
// ========================================

app.get('/api/health', (request, response) => {

    response.json({
        ok: true
    });

});


// ========================================
// 6. Register API Routes
// ========================================

app.use('/api', api);


// ========================================
// 7. Global Error Handling Middleware
// ========================================

app.use((error, request, response, next) => {

    console.error(error);

    const isDuplicateEntry =
        error.code === 'ER_DUP_ENTRY';

    const statusCode =
        isDuplicateEntry ? 409 : 500;

    const errorMessage =
        isDuplicateEntry
            ? 'Already exists'
            : 'Server error';

    response.status(statusCode).json({
        error: errorMessage
    });

});


// ========================================
// 8. Verify MySQL Database Connection
// ========================================

await db.query('SELECT 1');


// ========================================
// 9. Create Default Admin Account
// ========================================

const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;

if (
    adminEmail &&
    adminPassword &&
    !adminPassword.startsWith('replace-') &&
    adminPassword.length >= 12
) {

    // Encrypt Admin Password
    const hashedPassword = await bcrypt.hash(
        adminPassword,
        12
    );


    // Insert Admin Account into Database
    await db.query(

        `INSERT IGNORE INTO users
        (name, email, password, role)
        VALUES ('Administrator', ?, ?, 'admin')`,

        [
            adminEmail.toLowerCase(),
            hashedPassword
        ]

    );

}


// ========================================
// 10. Start Backend Server
// ========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log('====================================');
    console.log('StayEase API running');
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`API: http://localhost:${PORT}/api`);
    console.log('====================================');

});