import logo from './logo.svg';
import './App.css';
import React from 'react';

function UsernameInput() {
  return (
    <label>
      Username:
      <input type="text" name="username" />
    </label>
  );
}

function PasswordInput() {
  return (
    <label>
      Password:
      <input type="password" name="password" />
    </label>
  );
}

function LoginButton() {
  return (
    <input type="submit" value="Log in" />
  );
}

function Login() {
  return (
    <div>
      <UsernameInput />
      <PasswordInput />
      <LoginButton />
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Filmder</h1>
        <p>Login:</p>
        <form>
          <Login />
        </form>
      </header>
    </div>
  );
}

export default App;
