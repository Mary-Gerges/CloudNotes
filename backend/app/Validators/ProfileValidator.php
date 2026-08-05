<?php

declare(strict_types=1);

namespace App\Validators;

use App\Helpers\Sanitizer;

final class ProfileValidator extends Validator
{
    public function validateProfile(array $data): array
    {
        $this->required($data['name'] ?? null, 'name');

        $name = Sanitizer::text($data['name'] ?? '');
        if (mb_strlen($name) < 2 || mb_strlen($name) > 120) {
            $this->fail('name', 'Name must be between 2 and 120 characters.');
        }

        $bio = $data['bio'] ?? null;
        if ($bio !== null && mb_strlen(Sanitizer::text($bio)) > 500) {
            $this->fail('bio', 'Bio cannot exceed 500 characters.');
        }

        $this->assertValid('Unable to update profile.');

        return [
            'name' => $name,
            'bio'  => $bio !== null && trim($bio) !== '' ? $bio : null,
        ];
    }

    public function validatePassword(array $data): array
    {
        $this->required($data['current_password'] ?? null, 'current_password');
        $this->required($data['new_password'] ?? null, 'new_password');

        if (!$this->password((string) ($data['new_password'] ?? ''), 'new_password')) {
            $this->fail('new_password', 'Password must be at least 8 characters and contain letters and numbers.');
        }
        if (($data['new_password'] ?? null) !== ($data['new_password_confirmation'] ?? null)) {
            $this->fail('new_password_confirmation', 'Password confirmation does not match.');
        }

        $this->assertValid('Unable to change password.');

        return [
            'current_password' => (string) $data['current_password'],
            'new_password'     => (string) $data['new_password'],
        ];
    }

    public function validateShare(array $data): array
    {
        $this->required($data['email'] ?? null, 'email');
        $email = Sanitizer::email($data['email'] ?? '');

        if (!$this->email($email)) {
            $this->fail('email', 'A valid email address is required.');
        }

        $permission = $data['permission'] ?? 'view';
        if (!in_array($permission, ['view', 'edit'], true)) {
            $this->fail('permission', 'Permission must be view or edit.');
        }

        $this->assertValid('Unable to share note.');

        return [
            'email'      => $email,
            'permission' => $permission,
        ];
    }
}
