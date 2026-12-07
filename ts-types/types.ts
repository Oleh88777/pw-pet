
/* Here is located data as user types
Userdata mostly user in the API requests related to the login, registration, billing details.
 */

export interface UserData {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    country: string;
    postalCode: string;
    houseNumber: string;
    street: string;
    city: string;
    state: string;
    phone: string;
    emailAddress: string;
    password: string;
    invalidPassword?: string;
}

/* Billing details */

export interface BillingAddress {
    country: string;
    postalCode: string;
    houseNumber: string;
    street: string;
    city: string;
    state: string;
}

export interface RegisterUserResponse {
    first_name: string;
    last_name: string;
    address: {
        street: string;
        house_number: string;
        city: string;
        state: string;
        country: string;
        postal_code: string;
    };
    phone: string;
    dob: string;
    email: string;
    id: string;
    provider: string;
    totp_enabled: boolean;
    enabled: boolean;
    failed_login_attempts: number;
    created_at: string;
}

export interface loginResponse  {
    access_token: string,
    token_type: string,
    expires_in: number
}

export interface loginUnauthorized  {
    message: 'string'
}


/* Choose Payment Type */
export type PaymentMethod = 'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';