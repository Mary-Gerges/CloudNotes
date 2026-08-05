<?php

declare(strict_types=1);

namespace App\Validators;

use App\Helpers\Sanitizer;

final class AuthValidator extends Validator
{
    public function validateRegister(array $data): array
    {
        $this->required($data['name'] ?? null, 'name');
        $this->required($data['email'] ?? null, 'email');
        $this->required($data['password'] ?? null, 'password');

        $name = Sanitizer::text($data['name'] ?? '', 120);
        $email = Sanitizer::email($data['email'] ?? '');

        if (mb_strlen($name) < 2) {
            $this->fail('name', 'Name must be at least 2 characters.');
        }
        if (!$this->email($email)) {
            $this->fail('email', 'A valid email address is required.');
        }
        if (!$this->password((string) ($data['password'] ?? ''))) {
            $this->fail('password', 'Password must be at least 8 characters and contain letters and numbers.');
        }
        if (($data['password'] ?? null) !== ($data['password_confirmation'] ?? null)) {
            $this->fail('password_confirmation', 'Password confirmation does not match.');
        }

        $this->assertValid('Registration failed.');

        return [
            'name'     => $name,
            'email'    => $email,
            'password' => (string) $data['password'],
        ];
    }

    public function validateLogin(array $data): array
    {
        $this->required($data['email'] ?? null, 'email');
        $this->required($data['password'] ?? null, 'password');

        $email = Sanitizer::email($data['email'] ?? '');
        if (!$this->email($email)) {
            $this->fail('email', 'A valid email address is required.');
        }

        $this->assertValid('Login failed.');

        return [
            'email'    => $email,
            'password' => (string) ($data['password'] ?? ''),
        ];
    }

    public function validateForgotPassword(array $data): array
    {
        $this->required($data['email'] ?? null, 'email');
        $email = Sanitizer::email($data['email'] ?? '');

        if (!$this->email($email)) {
            $this->fail('email', 'A valid email address is required.');
        }

        $this->assertValid('Password reset request failed.');

        return ['email' => $email];
    }

    public function validateResetPassword(array $data): array
    {
        $this->required($data['email'] ?? null, 'email');
        $this->required($data['token'] ?? null, 'token');
        $this->required($data['password'] ?? null, 'password');

        $email = Sanitizer::email($data['email'] ?? '');

        if (!$this->email($email)) {
            $this->fail('email', 'A valid email address is required.');
        }
        if (!$this->password((string) ($data['password'] ?? ''))) {
            $this->fail('password', 'Password must be at least 8 characters and contain letters and numbers.');
        }
        if (($data['password'] ?? null) !== ($data['password_confirmation'] ?? null)) {
            $this->fail('password_confirmation', 'Password confirmation does not match.');
        }

        $this->assertValid('Password reset failed.');

        return [
            'email'    => $email,
            'token'    => Sanitizer::text($data['token'] ?? ''),
            'password' => (string) $data['password'],
        ];
    }

    public function validateRefresh(array $data): array
    {
        $this->required($data['refresh_token'] ?? null, 'refresh_token');
        $this->assertValid('Refresh failed.');
        return ['refresh_token' => Sanitizer::text($data['refresh_token'] ?? '')];
    }
}
