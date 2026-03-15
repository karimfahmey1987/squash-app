import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock Firebase auth
jest.mock('firebase/auth', () => {
  const mockAuth = { currentUser: null };
  return {
    getAuth: () => mockAuth,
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

  test('renders only the login button (no sign up toggle)', () => {
    render(<AuthPage />);
    const loginButtons = screen.getAllByRole('button', { name: /log in/i });
    expect(loginButtons.length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('button', { name: /sign up/i })).toBeNull();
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

  test('does not show a confirm password field', () => {
    render(<AuthPage />);
    const passwordFields = screen.getAllByPlaceholderText('••••••••');
    expect(passwordFields.length).toBe(1);
  });

  test('switches to phone auth and shows phone input', () => {
    render(<AuthPage />);
    const phoneTab = screen.getByRole('button', { name: /phone/i });
    fireEvent.click(phoneTab);
    expect(screen.getByPlaceholderText('+1234567890')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send verification code/i })).toBeInTheDocument();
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
    expect(screen.queryByText('إنشاء حساب')).toBeNull();
  });
});
