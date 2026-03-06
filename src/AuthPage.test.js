import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock Firebase auth
jest.mock('firebase/auth', () => {
  const mockAuth = { currentUser: null };
  return {
    getAuth: () => mockAuth,
    createUserWithEmailAndPassword: jest.fn(),
    signInWithEmailAndPassword: jest.fn(),
    signInWithPopup: jest.fn(),
    GoogleAuthProvider: jest.fn(),
    FacebookAuthProvider: jest.fn(),
    signInWithPhoneNumber: jest.fn(),
    RecaptchaVerifier: jest.fn(),
  };
});

// Must import after mocks are set up
import AuthPage from './AuthPage';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithPhoneNumber,
} from 'firebase/auth';

describe('AuthPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders login page by default with email and password fields', () => {
    render(<AuthPage />);
    expect(screen.getByText('Elite OS')).toBeInTheDocument();
    expect(screen.getByText(/welcome to/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('name@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
  });

  test('renders login and signup toggle buttons', () => {
    render(<AuthPage />);
    const loginButtons = screen.getAllByRole('button', { name: /log in/i });
    const signupButtons = screen.getAllByRole('button', { name: /sign up/i });
    expect(loginButtons.length).toBeGreaterThanOrEqual(1);
    expect(signupButtons.length).toBeGreaterThanOrEqual(1);
  });

  test('renders Google and Facebook social auth buttons', () => {
    render(<AuthPage />);
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue with facebook/i })).toBeInTheDocument();
  });

  test('renders email and phone method tabs', () => {
    render(<AuthPage />);
    expect(screen.getByRole('button', { name: /email/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /phone/i })).toBeInTheDocument();
  });

  test('switches to signup mode and shows confirm password field', () => {
    render(<AuthPage />);
    const signupButtons = screen.getAllByRole('button', { name: /sign up/i });
    fireEvent.click(signupButtons[0]);
    const passwordFields = screen.getAllByPlaceholderText('••••••••');
    expect(passwordFields.length).toBe(2);
  });

  test('switches to phone auth and shows phone input', () => {
    render(<AuthPage />);
    const phoneTab = screen.getByRole('button', { name: /phone/i });
    fireEvent.click(phoneTab);
    expect(screen.getByPlaceholderText('+1234567890')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send verification code/i })).toBeInTheDocument();
  });

  test('shows error for weak password on signup', async () => {
    render(<AuthPage />);
    // Switch to signup
    const signupButtons = screen.getAllByRole('button', { name: /sign up/i });
    fireEvent.click(signupButtons[0]);

    const emailInput = screen.getByPlaceholderText('name@example.com');
    const passwordFields = screen.getAllByPlaceholderText('••••••••');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordFields[0], { target: { value: '123' } });
    fireEvent.change(passwordFields[1], { target: { value: '123' } });

    const submitButtons = screen.getAllByRole('button', { name: /sign up/i });
    const submitBtn = submitButtons.find(btn => btn.getAttribute('type') === 'submit');
    fireEvent.click(submitBtn);

    expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument();
  });

  test('shows error for password mismatch on signup', async () => {
    render(<AuthPage />);
    const signupButtons = screen.getAllByRole('button', { name: /sign up/i });
    fireEvent.click(signupButtons[0]);

    const emailInput = screen.getByPlaceholderText('name@example.com');
    const passwordFields = screen.getAllByPlaceholderText('••••••••');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordFields[0], { target: { value: 'password123' } });
    fireEvent.change(passwordFields[1], { target: { value: 'differentpass' } });

    const submitButtons = screen.getAllByRole('button', { name: /sign up/i });
    const submitBtn = submitButtons.find(btn => btn.getAttribute('type') === 'submit');
    fireEvent.click(submitBtn);

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });

  test('shows error for invalid phone number', () => {
    render(<AuthPage />);
    const phoneTab = screen.getByRole('button', { name: /phone/i });
    fireEvent.click(phoneTab);

    const phoneInput = screen.getByPlaceholderText('+1234567890');
    fireEvent.change(phoneInput, { target: { value: 'invalid' } });

    const sendBtn = screen.getByRole('button', { name: /send verification code/i });
    fireEvent.click(sendBtn);

    expect(screen.getByText(/please enter a valid phone number/i)).toBeInTheDocument();
  });

  test('calls signInWithEmailAndPassword on login submit', async () => {
    signInWithEmailAndPassword.mockResolvedValue({ user: { uid: '123' } });
    render(<AuthPage />);

    const emailInput = screen.getByPlaceholderText('name@example.com');
    const passwordInput = screen.getByPlaceholderText('••••••••');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });

    const submitButtons = screen.getAllByRole('button', { name: /log in/i });
    const submitBtn = submitButtons.find(btn => btn.getAttribute('type') === 'submit');
    fireEvent.click(submitBtn);

    expect(signInWithEmailAndPassword).toHaveBeenCalled();
  });

  test('calls createUserWithEmailAndPassword on signup submit', async () => {
    createUserWithEmailAndPassword.mockResolvedValue({ user: { uid: '123' } });
    render(<AuthPage />);

    // Switch to signup
    const signupButtons = screen.getAllByRole('button', { name: /sign up/i });
    fireEvent.click(signupButtons[0]);

    const emailInput = screen.getByPlaceholderText('name@example.com');
    const passwordFields = screen.getAllByPlaceholderText('••••••••');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordFields[0], { target: { value: 'password123' } });
    fireEvent.change(passwordFields[1], { target: { value: 'password123' } });

    const submitBtns = screen.getAllByRole('button', { name: /sign up/i });
    const submitBtn = submitBtns.find(btn => btn.getAttribute('type') === 'submit');
    fireEvent.click(submitBtn);

    expect(createUserWithEmailAndPassword).toHaveBeenCalled();
  });

  test('calls signInWithPopup when Google button is clicked', () => {
    signInWithPopup.mockResolvedValue({ user: { uid: '123' } });
    render(<AuthPage />);

    const googleBtn = screen.getByRole('button', { name: /continue with google/i });
    fireEvent.click(googleBtn);

    expect(signInWithPopup).toHaveBeenCalled();
  });

  test('calls signInWithPopup when Facebook button is clicked', () => {
    signInWithPopup.mockResolvedValue({ user: { uid: '123' } });
    render(<AuthPage />);

    const fbBtn = screen.getByRole('button', { name: /continue with facebook/i });
    fireEvent.click(fbBtn);

    expect(signInWithPopup).toHaveBeenCalled();
  });

  test('renders in Arabic when lang is ar', () => {
    render(<AuthPage lang="ar" />);
    expect(screen.getByText('إليت أو إس')).toBeInTheDocument();
    expect(screen.getByText('مرحبًا بك في')).toBeInTheDocument();
    const loginButtons = screen.getAllByText('تسجيل الدخول');
    expect(loginButtons.length).toBeGreaterThanOrEqual(1);
    const signupButtons = screen.getAllByText('إنشاء حساب');
    expect(signupButtons.length).toBeGreaterThanOrEqual(1);
  });

  test('toggles between login and signup using bottom link', () => {
    render(<AuthPage />);
    expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();

    // Click the "Sign Up" link at the bottom (inside the paragraph)
    const signupLink = screen.getByText(/don't have an account/i).closest('p').querySelector('button');
    fireEvent.click(signupLink);

    // After switching to signup mode, the bottom text should change
    expect(screen.getByText(/already have an account/i)).toBeInTheDocument();
  });
});
