// ========================================
// 1. Import Database Configuration
// ========================================

import { db } from '../config/db.js';


// ========================================
// 2. Room Reservation Function
// ========================================

export async function reserve(user, b) {

    // Extract Booking Information
    const {
        room_id,
        check_in,
        check_out,
        guests
    } = b;


    // ========================================
    // 3. Validate Date Format
    // ========================================

    const valid = (date) => {

        return (
            typeof date === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            !isNaN(Date.parse(date)) &&
            new Date(date).toISOString().slice(0, 10) === date
        );

    };


    // ========================================
    // 4. Calculate Number of Nights
    // ========================================

    const nights = (
        Date.parse(check_out) -
        Date.parse(check_in)
    ) / 86400000;


    // ========================================
    // 5. Validate Booking Details
    // ========================================

    const today = new Date()
        .toISOString()
        .slice(0, 10);

    if (
        !valid(check_in) ||
        !valid(check_out) ||
        check_in < today ||
        nights < 1 ||
        nights > 365 ||
        !Number.isInteger(Number(guests)) ||
        Number(guests) < 1
    ) {

        throw new Error('Invalid dates or guests');

    }


    // ========================================
    // 6. Get Database Connection
    // ========================================

    const connection = await db.getConnection();


    try {

        // Start Database Transaction
        await connection.beginTransaction();


        // ========================================
        // 7. Fetch Room and Hotel Details
        // ========================================

        const [[room]] = await connection.query(

            `
            SELECT
                r.*,
                h.approved

            FROM rooms r

            JOIN hotels h
                ON h.id = r.hotel_id

            WHERE r.id = ?

            FOR UPDATE
            `,

            [room_id]

        );


        // ========================================
        // 8. Validate Room and Guest Capacity
        // ========================================

        if (
            !room ||
            !room.approved ||
            Number(guests) > room.capacity
        ) {

            throw new Error(
                'Room unavailable or guest limit exceeded'
            );

        }


        // ========================================
        // 9. Check Existing Reservations
        // ========================================

        const [[{ used }]] = await connection.query(

            `
            SELECT COUNT(*) AS used

            FROM bookings

            WHERE room_id = ?

            AND status IN (
                'confirmed',
                'checked_in'
            )

            AND check_in < ?

            AND check_out > ?
            `,

            [
                room_id,
                check_out,
                check_in
            ]

        );


        // ========================================
        // 10. Check Room Availability
        // ========================================

        if (used >= room.stock) {

            throw new Error(
                'Sold out for selected dates'
            );

        }


        // ========================================
        // 11. Calculate Total Booking Amount
        // ========================================

        const totalAmount =
            nights * Number(room.price);


        // ========================================
        // 12. Determine Payment Method
        // ========================================

        const paymentMethod =
            b.payment === 'demo_paid'
                ? 'demo_paid'
                : 'pay_at_hotel';


        // ========================================
        // 13. Insert Booking into Database
        // ========================================

        const [result] = await connection.query(

            `
            INSERT INTO bookings (
                user_id,
                room_id,
                check_in,
                check_out,
                guests,
                total,
                payment
            )

            VALUES (?, ?, ?, ?, ?, ?, ?)
            `,

            [
                user,
                room_id,
                check_in,
                check_out,
                guests,
                totalAmount,
                paymentMethod
            ]

        );


        // ========================================
        // 14. Commit Successful Transaction
        // ========================================

        await connection.commit();


        // Return Booking ID
        return {
            id: result.insertId
        };


    } catch (error) {

        // ========================================
        // 15. Rollback Failed Transaction
        // ========================================

        await connection.rollback();

        throw error;


    } finally {

        // ========================================
        // 16. Release Database Connection
        // ========================================

        connection.release();

    }

}