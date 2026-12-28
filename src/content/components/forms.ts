import type { Component } from './schema'

export const forms: Component[] = [
  {
    id: 'login-form',
    title: 'Login form',
    category: 'forms',
    summary: 'An address, a password and one clear button.',
    keywords: 'sign in password email account authentication',
    start: '.form',
    html: `<form class="form">
  <h1 class="title">Welcome back</h1>
  <div class="field">
    <label class="label" for="email">Email</label>
    <input class="input" id="email" type="email" autocomplete="off" placeholder="you@example.com">
  </div>
  <div class="field">
    <label class="label" for="password">Password</label>
    <input class="input" id="password" type="password" autocomplete="off">
  </div>
  <div class="row">
    <label class="stay"><input class="check" type="checkbox"> Stay signed in</label>
    <a class="help" href="#">Forgot it?</a>
  </div>
  <button class="send" type="button">Sign in</button>
</form>`,
    css: `.form {
  display: grid;
  gap: 18px;
  max-width: 360px;
  margin: 0 auto;
  padding: 28px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 14px;
}

.title {
  margin: 0;
  font-size: 24px;
  line-height: 1.2;
}

.field {
  display: grid;
  gap: 6px;
}

.label {
  font-size: 15px;
  font-weight: 600;
}

.input {
  width: 100%;
  padding: 10px 12px;
  background-color: #ffffff;
  border: 1px solid #7d899a;
  border-radius: 8px;
}

.input::placeholder {
  color: #667284;
}

.row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 16px;
  font-size: 15px;
}

.stay {
  display: flex;
  align-items: center;
  gap: 8px;
}

.check {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: #1f5f4a;
}

.help {
  color: #1f5f4a;
  text-underline-offset: 3px;
}

.send {
  padding: 12px;
  border: 0;
  border-radius: 8px;
  background-color: #1f5f4a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.send:hover {
  background-color: #174837;
}`,
  },
  {
    id: 'sign-up-form',
    title: 'Sign-up form with validation',
    category: 'forms',
    summary: 'Fields that say what is wrong after someone has filled them in.',
    keywords: 'registration register error message invalid required validation states',
    start: '.field',
    html: `<form class="form">
  <h1 class="title">Create an account</h1>
  <div class="field">
    <label class="label" for="name">Name</label>
    <input class="input" id="name" required autocomplete="off" aria-describedby="name-error">
    <p class="error" id="name-error">Tell us what to call you.</p>
  </div>
  <div class="field">
    <label class="label" for="mail">Email</label>
    <input class="input" id="mail" type="email" required autocomplete="off" value="ines@" aria-describedby="mail-error">
    <p class="error" id="mail-error">An address has a name, an @ and a place.</p>
  </div>
  <div class="field">
    <label class="label" for="secret">Password</label>
    <input class="input" id="secret" type="password" required minlength="12" autocomplete="off" aria-describedby="secret-hint secret-error">
    <p class="hint" id="secret-hint">At least 12 characters.</p>
    <p class="error" id="secret-error">This one is too short.</p>
  </div>
  <button class="send" type="submit">Create account</button>
</form>`,
    css: `.form {
  display: grid;
  gap: 18px;
  max-width: 400px;
  padding: 28px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 14px;
}

.title {
  margin: 0;
  font-size: 24px;
  line-height: 1.2;
}

.field {
  display: grid;
  gap: 6px;
}

.label {
  font-size: 15px;
  font-weight: 600;
}

.input {
  width: 100%;
  padding: 10px 12px;
  background-color: #ffffff;
  border: 1px solid #7d899a;
  border-radius: 8px;
}

.input:user-valid {
  border-color: #1f5f4a;
}

.input:user-invalid {
  border-color: #b3261e;
  background-color: #fdf3f2;
}

.hint {
  margin: 0;
  color: #55606f;
  font-size: 14px;
}

.error {
  display: none;
  margin: 0;
  color: #b3261e;
  font-size: 14px;
  font-weight: 600;
}

.field:has(:user-invalid) .error {
  display: block;
}

.send {
  padding: 12px;
  border: 0;
  border-radius: 8px;
  background-color: #1f5f4a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.send:hover {
  background-color: #174837;
}`,
    limit:
      'Nothing is sent from here. To see an error, choose “Click to use”, type in a field and leave it.',
  },
  {
    id: 'search-field',
    title: 'Search field',
    category: 'forms',
    summary: 'A search with suggestions that appear when it is in use.',
    keywords: 'search input suggestions autocomplete combobox',
    start: '.search',
    html: `<search class="search">
  <div class="box">
    <svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path class="glass" d="M9 3a6 6 0 1 0 0 12A6 6 0 0 0 9 3m4.5 10.5L18 18"/></svg>
    <input class="input" type="search" aria-label="Search the shop" placeholder="Search jackets, repairs, sizes">
    <button class="go" type="button">Search</button>
  </div>
  <div class="tips">
    <h2 class="heading">People look for</h2>
    <a class="tip" href="#">Rain jacket</a>
    <a class="tip" href="#">Replace a zip</a>
    <a class="tip" href="#">Size guide</a>
  </div>
</search>`,
    css: `.search {
  display: block;
  position: relative;
  max-width: 480px;
  min-height: 230px;
}

.box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 6px 6px 14px;
  background-color: #ffffff;
  border: 1px solid #7d899a;
  border-radius: 12px;
}

.box:focus-within {
  border-color: #1f5f4a;
  box-shadow: 0 0 0 3px #cfe3da;
}

.icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
}

.glass {
  fill: none;
  stroke: #55606f;
  stroke-width: 2;
  stroke-linecap: round;
}

.input {
  flex-grow: 1;
  min-width: 0;
  padding: 8px 0;
  border: 0;
  outline: 0;
  background-color: transparent;
}

.input::placeholder {
  color: #667284;
}

.go {
  padding: 9px 16px;
  border: 0;
  border-radius: 8px;
  background-color: #1f5f4a;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.tips {
  display: none;
  margin-top: 8px;
  padding: 8px;
  background-color: #ffffff;
  border: 1px solid #d5dbe4;
  border-radius: 12px;
  box-shadow: 0 12px 28px rgb(28 36 48 / 0.14);
}

.search:focus-within .tips {
  display: grid;
}

.heading {
  margin: 0;
  padding: 6px 10px;
  color: #55606f;
  font-size: 14px;
  font-weight: 600;
}

.tip {
  padding: 8px 10px;
  border-radius: 8px;
  color: #1c2430;
  text-decoration: none;
}

.tip:hover {
  background-color: #eef2f7;
}`,
    limit:
      'Choose “Click to use” and click into the field to see the suggestions. They do not follow what you type, because that needs JavaScript.',
  },
]
