import { test, expect } from '@playwright/test';
import { ApiAuth } from '../api-pages/auth/authApi';
import { createAutoCzUser } from '../test-data/testUser';

test.describe('POST /users/register', () => {
    test('creates a new user', async ({ request }) => {
        const api = new ApiAuth(request);
        const user = createAutoCzUser();

        const res = await api.registerUser(user);

        expect(res.status()).toBe(201);
        expect(res.headers()['content-type']).toContain('application/json');
        const body = await res.json();
        expect(body.email).toBe(user.emailAddress);
        expect(body).toHaveProperty('id');
        expect(body).not.toHaveProperty('password');
    });

    test('rejects duplicate email', async ({ request }) => {
        const api = new ApiAuth(request);
        const user = createAutoCzUser();

        const first = await api.registerUser(user);
        expect(first.status()).toBe(201);

        const duplicate = await api.registerUser(user);
    
        
        expect(duplicate.status()).toBe(409);
    });
});

test.describe('POST /users/login', () => {
    test('Successful Login', async ({ request }) => {
        const api = new ApiAuth(request);
        const newUser = createAutoCzUser();

        const registerUser = await api.registerUser(newUser);
        expect(registerUser.status()).toBe(201);
        const body = await registerUser.json();
        expect(body).not.toHaveProperty('password');

        const userEmail = newUser.emailAddress;
        const userPassword = newUser.password;

        const login = await api.loginUser(userEmail, userPassword);
        const response = await login.json();
        expect(login.status()).toBe(200);
        const accession = response.access_token;
        expect(typeof accession).toBe('string');
        expect(accession.length).not.toBe('');
    });
});
