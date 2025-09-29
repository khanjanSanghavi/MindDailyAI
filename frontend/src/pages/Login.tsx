import React from 'react';
import AuthLayout from '@/components/auth/AuthLayout';
import LoginForm from '@/components/auth/LoginForm';

const Login = () => {
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Continue your mindful journey with MindDaily"
      footerText="Don't have an account?"
      footerLink="/register"
      footerLinkText="Sign up here"
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default Login;