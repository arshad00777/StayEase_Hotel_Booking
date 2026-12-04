import React from 'react';

export default function Form({ fields, submit, label }) {

    // Handle form submission
    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const data = Object.fromEntries(formData);

        submit(data);
    };

    return (
        <form onSubmit={handleSubmit}>

            {fields.map(([name, title, type = 'text', options]) => (

                <label key={name}>

                    {title}

                    {options ? (

                        // Dropdown field
                        <select name={name}>

                            {options.map(([value, text]) => (

                                <option key={value} value={value}>
                                    {text}
                                </option>

                            ))}

                        </select>

                    ) : (

                        // Input field
                        <input
                            name={name}
                            type={type}
                            required={
                                name !== 'image' &&
                                name !== 'description'
                            }
                            min={type === 'number' ? 1 : undefined}
                        />

                    )}

                </label>

            ))}

            {/* Submit Button */}
            <button type="submit">
                {label}
            </button>

        </form>
    );
}
 