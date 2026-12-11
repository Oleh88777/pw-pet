import {test, expect, APIResponse} from '@playwright/test';
import { ApiAuth } from '../api-pages/auth/authApi';
import { createAutoCzUser } from '../test-data/testUser';
import {loginResponse, UserResponse, UserData} from "../ts-types/types";


test.describe('POST /users/register', () => {
    test('creates a new user', async ({ request }) => {
        const api = new ApiAuth(request);
        const user = createAutoCzUser();

        const res = await test.step('Register new user', async () => {
            return await api.registerUser(user);
        });

        await test.step('Verify response status and headers', async () => {
            expect(res.status()).toBe(201);
            expect(res.headers()['content-type']).toContain('application/json');
        });

        await test.step('Verify response body', async () => {
            const body: UserResponse = await res.json();
            expect(body.email).toBe(user.emailAddress);
            expect(body).toHaveProperty('id');
            expect(body).not.toHaveProperty('password');
        });
    });

    test('rejects duplicate email', async ({ request }) => {
        const api = new ApiAuth(request);
        const user = createAutoCzUser();

        await test.step('Register user for the first time', async () => {
            const first = await api.registerUser(user);
            expect(first.status()).toBe(201);
        });

        await test.step('Register the same user again and expect 409', async () => {
            const duplicate = await api.registerUser(user);
            expect(duplicate.status()).toBe(409);
        });
    });
});

test.describe('POST /users/login', () => {
    test('Successful Login', async ({ request }) => {
        const api = new ApiAuth(request);
        const newUser: UserData = createAutoCzUser();

        await test.step('Register new user', async () => {
            const registerUser = await api.registerUser(newUser);
            expect(registerUser.status()).toBe(201);
            const body = await registerUser.json();
            expect(body).not.toHaveProperty('password');
        });

        const accessToken = await test.step('Login with registered user', async () => {
            const login: APIResponse = await api.loginUser(newUser.emailAddress, newUser.password);
            expect(login.status()).toBe(200);
            const respBody: loginResponse = await login.json();
            return respBody.access_token;
        });

        await test.step('Verify access token', async () => {
            expect(typeof accessToken).toBe('string');
            expect(accessToken.length).not.toBe(0);
        });
    });
});

test.describe('Get user/me', () => {
    test('Login and get user by users token', async ({ request }) => {
        const api = new ApiAuth(request);
        const newUser = createAutoCzUser();

        const registeredUser = await test.step('Register new user', async () => {
            const registerUser: APIResponse = await api.registerUser(newUser);
            expect(registerUser.status()).toBe(201);
            const body: UserResponse = await registerUser.json();
            return body;
        });

        const token = await test.step('Login and get token', async () => {
            const login = await api.loginUser(newUser.emailAddress, newUser.password);
            expect(login.status()).toBe(200);
            const respBody: loginResponse = await login.json();
            return respBody.access_token;
        });

        await test.step('Get current user by token', async () => {
            const getUser: APIResponse = await api.getMy(token);
            expect(getUser.status()).toBe(200);

            const me: UserResponse = await getUser.json();
            expect(me.id).toBe(registeredUser.id);
            expect(me.email).toBe(newUser.emailAddress);
            expect(me.first_name).toBe(newUser.firstName);
            expect(me).not.toHaveProperty('password');
        });
    });
});
