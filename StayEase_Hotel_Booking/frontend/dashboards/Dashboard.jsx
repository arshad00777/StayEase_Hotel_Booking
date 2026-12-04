import React, { useEffect, useState } from 'react';

import { api } from '../src/api';
import Form from '../components/Form';

export default function Dashboard({ user, run }) {

    // State Management
    const [bookings, setBookings] = useState([]);
    const [hotels, setHotels] = useState([]);
    const [users, setUsers] = useState([]);

    // Load Dashboard Data
    const load = async () => {

        setBookings(await api('/bookings'));

        if (user.role !== 'customer') {
            setHotels(await api('/manage/hotels'));
        }

        if (user.role === 'admin') {
            setUsers(await api('/manage/users'));
        }
    };

    // Load Data on Component Mount
    useEffect(() => {
        run(load);
    }, []);

    // Handle API Actions
    const action = (path, method, body) => {

        return run(async () => {

            await api(path, method, body);

            await load();

            return 'Updated successfully';
        });
    };

    // Calculate Total Booking Value
    const totalBookingValue = bookings
        .filter((booking) => booking.status !== 'cancelled')
        .reduce(
            (total, booking) => total + Number(booking.total),
            0
        );

    // Print Booking Receipt
    const printReceipt = (booking) => {

        const printWindow = window.open('', '_blank');

        if (!printWindow) {
            return;
        }

        const receipt = printWindow.document.createElement('pre');

        receipt.textContent = `
StayEase Booking Receipt

Booking ID: #${booking.id}
Hotel: ${booking.hotel}
Room: ${booking.room}

Check-in: ${booking.check_in}
Check-out: ${booking.check_out}

Total Amount: INR ${booking.total}
Payment: ${booking.payment}
Status: ${booking.status}
        `;

        printWindow.document.body.append(receipt);

        printWindow.print();
    };

    return (
        <>

            {/* Dashboard Heading */}

            <h1>{user.role} dashboard</h1>


            {/* Dashboard Statistics */}

            <div className="cards stats">

                <article>
                    <small>Total bookings</small>

                    <h2>{bookings.length}</h2>
                </article>

                <article>
                    <small>Non-cancelled booking value</small>

                    <h2>
                        ₹{totalBookingValue.toLocaleString('en-IN')}
                    </h2>
                </article>

            </div>


            {/* Hotel Owner Dashboard */}

            {user.role === 'owner' && (

                <div className="cards">

                    {/* Add New Hotel */}

                    <article>

                        <h2>Add Hotel</h2>

                        <Form
                            label="Submit for approval"

                            fields={[
                                ['name', 'Hotel name'],
                                ['city', 'City'],
                                ['description', 'Description'],
                                ['image', 'Image URL', 'url']
                            ]}

                            submit={(body) =>
                                action(
                                    '/manage/hotels',
                                    'POST',
                                    body
                                )
                            }
                        />

                    </article>


                    {/* Add New Room */}

                    <article>

                        <h2>Add Room</h2>

                        <Form
                            label="Add room"

                            fields={[
                                [
                                    'hotel_id',
                                    'Hotel',
                                    'text',
                                    hotels.map((hotel) => [
                                        hotel.id,
                                        hotel.name
                                    ])
                                ],
                                ['name', 'Room type'],
                                ['price', 'Nightly price', 'number'],
                                ['capacity', 'Guest capacity', 'number'],
                                ['stock', 'Number of rooms', 'number']
                            ]}

                            submit={(body) =>
                                action(
                                    '/manage/rooms',
                                    'POST',
                                    body
                                )
                            }
                        />

                    </article>

                </div>

            )}


            {/* Hotel Management Section */}

            {user.role !== 'customer' && (

                <section className="panel">

                    <h2>Hotels</h2>

                    {hotels.map((hotel) => (

                        <p key={hotel.id}>

                            {hotel.name}
                            {' · '}
                            {hotel.city}
                            {' · '}
                            {hotel.approved ? 'Approved' : 'Pending'}


                            {/* Admin Hotel Approval */}

                            {user.role === 'admin' && (

                                <button
                                    onClick={() =>
                                        action(
                                            `/manage/hotels/${hotel.id}/approve`,
                                            'PATCH',
                                            {
                                                approved: !hotel.approved
                                            }
                                        )
                                    }
                                >

                                    {hotel.approved
                                        ? 'Unpublish'
                                        : 'Approve'}

                                </button>

                            )}

                        </p>

                    ))}

                </section>

            )}


            {/* Reservation Management Section */}

            <section className="panel">

                <h2>Reservations</h2>

                {bookings.map((booking) => (

                    <article
                        key={booking.id}
                        className="booking"
                    >

                        {/* Booking Information */}

                        <strong>
                            #{booking.id}
                            {' · '}
                            {booking.hotel}
                            {' / '}
                            {booking.room}
                        </strong>

                        <p>
                            {booking.check_in}
                            {' → '}
                            {booking.check_out}
                            {' · '}
                            {booking.customer}
                            {' · '}
                            ₹{booking.total}
                        </p>

                        <p>
                            {booking.status}
                            {' · '}
                            {booking.payment}
                        </p>


                        {/* Customer Booking Cancellation */}

                        {user.role === 'customer' &&
                            booking.status === 'confirmed' && (

                                <button
                                    onClick={() =>
                                        action(
                                            `/bookings/${booking.id}/cancel`,
                                            'PATCH',
                                            {}
                                        )
                                    }
                                >

                                    Cancel

                                </button>

                            )}


                        {/* Hotel Owner Check-in and Check-out */}

                        {user.role === 'owner' &&
                            ['confirmed', 'checked_in'].includes(
                                booking.status
                            ) && (

                                <button
                                    onClick={() =>
                                        action(
                                            `/bookings/${booking.id}/status`,
                                            'PATCH',
                                            {
                                                status:
                                                    booking.status === 'confirmed'
                                                        ? 'checked_in'
                                                        : 'completed'
                                            }
                                        )
                                    }
                                >

                                    {booking.status === 'confirmed'
                                        ? 'Check in'
                                        : 'Check out'}

                                </button>

                            )}


                        {/* Customer Receipt Download */}

                        {user.role === 'customer' && (

                            <button
                                className="secondary"
                                onClick={() => printReceipt(booking)}
                            >

                                Print receipt / PDF

                            </button>

                        )}

                    </article>

                ))}


                {/* Empty Booking Message */}

                {bookings.length === 0 && (

                    <p>No bookings yet.</p>

                )}

            </section>


            {/* Admin User Management */}

            {user.role === 'admin' && (

                <section className="panel">

                    <h2>Users</h2>

                    {users.map((registeredUser) => (

                        <p key={registeredUser.id}>

                            {registeredUser.name}
                            {' · '}
                            {registeredUser.email}
                            {' · '}
                            {registeredUser.role}

                        </p>

                    ))}

                </section>

            )}

        </>
    );
}
