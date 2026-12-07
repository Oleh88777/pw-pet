import { test, expect } from '@playwright/test';
import { ApiAuth } from '../api-pages/auth/authApi';
import { createAutoCzUser } from '../test-data/testUser';
import { loginResponse, RegisterUserResponse} from "../ts-types/types";


test.describe('POST /users/register', () => {
    test('creates a new user', async ({ request }) => {
        const api = new ApiAuth(request);
        const user = createAutoCzUser();

        const res = await api.registerUser(user);

        expect(res.status()).toBe(201);
        expect(res.headers()['content-type']).toContain('application/json');
        const body: RegisterUserResponse = await res.json();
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
        expect(login.status()).toBe(200);
        const respBody: loginResponse = await login.json();
        const accessToken = respBody.access_token;
        expect(typeof accessToken).toBe('string');
        expect(accessToken.length).not.toBe(0);
    });
});
