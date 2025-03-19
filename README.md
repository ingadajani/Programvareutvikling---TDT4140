# Filmder

Welcome to the Filmder project. This repository is part of our group assignment for building Filmder, a movie discovery platform. Throughout development we have used SCRUM techniques, in combination with frequent conversations with the Product Owner to shape the development of the application.

## Getting Started

To run the project, follow these steps:

### 1. Clone the Repository

```sh
git clone https://gitlab.stud.idi.ntnu.no/tdt4140-2025/filmder/gruppe-33/filmder
cd Filmder/filmder
```

### 2. Install Dependencies

Run the following command to install the required Node modules:

```sh
npm install
```

### 3. Start the Development Server

Run the Vite development server with:

```sh
npm start
```

Then open your browser and go to:

```
http://localhost:5173/
```

If port 5173 is occupied, Vite will automatically use another port.

### 4. Testing

Run the Vitest Unit tests with:

```sh
npm run test
```

or

```sh
npm run test:coverage
```

test:coverage gives a test coverage report.

## Project Structure

```
filmder/
│── src/
│   ├── components/       # UI components
│   ├── hooks/            # Custom React hooks
│   ├── pages/            # Page components
│   ├── firebase/         # Firebase configuration
│   ├── App.jsx           # Main app file
│   ├── main.jsx          # Entry point
│── public/               # Static assets
│── package.json          # Project dependencies
│── vite.config.js        # Vite configuration
```

## Features

- Movie discovery based on user preferences
- Movie search through genres
- Swipe interface for easy movie finding.
- Firebase authentication and Firestore database
