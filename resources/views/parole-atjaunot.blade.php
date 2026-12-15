<!DOCTYPE html>
<html lang="lv" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Jauna parole – Physix</title>
  <link rel="icon" type="image/svg+xml" href="/logo.svg">
  @vite('src/style.css')
</head>
<body>
  <main class="view" style="max-width:480px;margin:40px auto">
    <div class="page-head"><h1>🔐 Jauna parole</h1></div>
    <form class="card" method="POST" action="{{ route('password.update') }}">
      @csrf
      <input type="hidden" name="token" value="{{ $token }}">
      <label class="f">E-pasts<input type="email" name="email" value="{{ old('email', $epasts) }}" required autocomplete="email"></label>
      <label class="f">Jaunā parole<input type="password" name="password" required autocomplete="new-password"></label>
      <label class="f">Atkārto paroli<input type="password" name="password_confirmation" required autocomplete="new-password"></label>
      @if ($errors->any())
        <p class="no">{{ $errors->first() }}</p>
      @endif
      <button class="btn primary mt">Saglabāt</button>
    </form>
  </main>
</body>
</html>
