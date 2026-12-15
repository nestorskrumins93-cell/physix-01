<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

// premium NAV fillable: to drīkst mainīt tikai serveris (administrators vai maksājumu webhook)
#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token', 'stripe_klients'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'premium' => 'boolean',
            'premium_lidz' => 'immutable_datetime',
        ];
    }

    public function progress(): HasOne
    {
        return $this->hasOne(Progress::class);
    }

    // Stripe abonements vai termiņš bez beigām ir aktīvs; citādi — līdz premium_lidz
    public function irPro(): bool
    {
        return $this->premium && ($this->stripe_klients || ! $this->premium_lidz || $this->premium_lidz->isFuture());
    }

    // pagarina no esošā termiņa, ja Pro vēl aktīvs, citādi no šodienas
    public function pieskirtPro(int $menesi): void
    {
        $no = $this->irPro() && $this->premium_lidz ? $this->premium_lidz : CarbonImmutable::now();
        $this->forceFill(['premium' => true, 'premium_lidz' => $no->addMonthsNoOverflow($menesi)])->save();
    }

    public function nonemtPro(): void
    {
        $this->forceFill(['premium' => false, 'premium_lidz' => null])->save();
    }

    // administrators tikai ar apstiprinātu e-pastu, lai to nevar "noķert", reģistrējoties pirmais
    public function irAdmins(): bool
    {
        return $this->hasVerifiedEmail() && in_array(strtolower($this->email), config('physix.admini'), true);
    }

    public function proStatuss(): array
    {
        $aktivs = $this->irPro();

        return ['premium' => $aktivs, 'expiresAt' => $aktivs ? $this->premium_lidz?->toIso8601String() : null];
    }
}
