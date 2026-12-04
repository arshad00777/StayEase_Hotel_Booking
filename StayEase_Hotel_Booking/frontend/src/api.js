export async function api(path, method = 'GET', body) {

    // Backend API Base URL
    const API_BASE_URL =
        import.meta.env.VITE_API_URL ||
        'http://localhost:5000/api';


    // Get Authentication Token
    const token = sessionStorage.getItem('token') || '';


    // Send API Request
    const response = await fetch(API_BASE_URL + path, {

        method: method,

        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token
        },

        // Include Request Body if Available
        ...(body
            ? {
                body: JSON.stringify(body)
            }
            : {}
        )

    });


    // Convert Response into JSON
    const data = await response.json();


    // Handle API Errors
    if (!response.ok) {

        throw new Error(
            data.error || 'Request failed'
        );

    }


    // Return API Response
    return data;

}
