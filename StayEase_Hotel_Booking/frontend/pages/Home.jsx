import React, { useEffect, useState } from 'react';

import { api } from '../src/api';
import Form from '../components/Form';

export default function Home({ user, run }) {

    // State Management
    const [rooms, setRooms] = useState([]);
    const [query, setQuery] = useState('');
    const [selectedRoom, setSelectedRoom] = useState(null);


    // Load Hotels and Available Rooms
    const load = () => {

        return run(async () => {

            const data = await api(
                '/hotels?q=' + encodeURIComponent(query)
            );

            setRooms(data);

        });
    };


    // Load Hotels on Component Mount
    useEffect(() => {

        load();

    }, []);


    // Handle Room Reservation
    const handleBooking = (bookingData) => {

        return run(async () => {

            const response = await api(
                '/bookings',
                'POST',
                {
                    ...bookingData,
                    room_id: selectedRoom.room_id
                }
            );

            setSelectedRoom(null);

            return 'Booking confirmed #' + response.id;

        });
    };


    return (
        <>

            {/* Hero Section */}

            <section className="hero">

                <small>
                    STAY BETTER • TRAVEL MORE
                </small>

                <h1>
                    Find your next perfect stay.
                </h1>

                <p>
                    Discover comfortable rooms and book with confidence.
                </p>


                {/* Hotel Search Section */}

                <div className="search">

                    <input
                        type="text"
                        placeholder="Search city or hotel"
                        value={query}
                        onChange={(event) =>
                            setQuery(event.target.value)
                        }
                    />

                    <button
                        type="button"
                        onClick={load}
                    >
                        Search hotels
                    </button>

                </div>

            </section>


            {/* Hotel Listing Section */}

            <h2>Explore stays</h2>

            <div className="cards">

                {rooms.map((room) => (

                    <article key={room.room_id}>


                        {/* Hotel Image */}

                        {room.image ? (

                            <img
                                src={room.image}
                                alt={room.name}
                            />

                        ) : (

                            <div className="placeholder">

                                ✦ StayEase

                            </div>

                        )}


                        {/* Hotel Name */}

                        <h2>
                            {room.name}
                        </h2>


                        {/* Hotel and Room Information */}

                        <p>

                            {room.city}
                            {' · '}
                            {room.room_name}
                            {' · '}
                            {room.capacity} guests

                        </p>


                        {/* Hotel Description */}

                        <p>
                            {room.description}
                        </p>


                        {/* Room Price */}

                        <strong>
                            ₹{room.price} / night
                        </strong>


                        {/* Reserve Room Button */}

                        <button
                            type="button"
                            onClick={() => setSelectedRoom(room)}
                        >

                            Reserve room

                        </button>

                    </article>

                ))}

            </div>


            {/* No Hotels Available Message */}

            {rooms.length === 0 && (

                <p>

                    No approved rooms yet. Owners can add
                    hotels and rooms for admin approval.

                </p>

            )}


            {/* Room Reservation Section */}

            {selectedRoom && (

                <section className="panel">

                    <h2>
                        Reserve {selectedRoom.name}
                    </h2>


                    {/* Customer Authentication Check */}

                    {user?.role === 'customer' ? (

                        <Form

                            label="Confirm booking"

                            fields={[

                                [
                                    'check_in',
                                    'Check-in',
                                    'date'
                                ],

                                [
                                    'check_out',
                                    'Check-out',
                                    'date'
                                ],

                                [
                                    'guests',
                                    'Guests',
                                    'number'
                                ],

                                [
                                    'payment',
                                    'Payment',
                                    'text',

                                    [
                                        [
                                            'pay_at_hotel',
                                            'Pay at hotel'
                                        ],

                                        [
                                            'demo_paid',
                                            'Simulated payment (no charge)'
                                        ]
                                    ]
                                ]

                            ]}

                            submit={handleBooking}

                        />

                    ) : (

                        <p>

                            Sign in as a customer to reserve.

                        </p>

                    )}


                    {/* Close Reservation Form */}

                    <button
                        type="button"
                        className="secondary"
                        onClick={() => setSelectedRoom(null)}
                    >

                        Close

                    </button>

                </section>

            )}

        </>
    );
}