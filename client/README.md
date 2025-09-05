# Finances App Client

This is a Next.js client for the Finances App, which helps track expenses and income.

## Getting Started

First, add package.json

```json
{
  "name": "finances-app-client",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "autoprefixer": "^10.4.16",
    "eslint": "^8.56.0",
    "eslint-config-next": "14.1.0",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.4.0"
  }
} 
```

Then, add next.config.js

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

module.exports = nextConfig; 
```

Then, add postcss.config.js

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

Then, add tailwind.config.js

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
} 
```

Then, add app/globals.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities; 
```

Then, install the dependencies:

```bash
npm install
# or
yarn install
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Backend

Setup a backend server that serves data (e.g. localhost:5555).

Mock account data to be served:

[
    {
        "id": "bec7ae534f1cb2a8",
        "name": "Account 1",
        "owner": [
            "Fin"
        ],
        "type": "TFSA",
        "dateOpened": "2025-07-06T04:00:00.000Z",
        "balances": [
            {
                "id": 48,
                "date": "2025-06-30T04:00:00.000Z",
                "balance": "193.00"
            },
            {
                "id": 12,
                "date": "2025-06-30T04:00:00.000Z",
                "balance": "91.00"
            },
            {
                "id": 11,
                "date": "2025-05-31T04:00:00.000Z",
                "balance": "168.00"
            },
            {
                "id": 47,
                "date": "2025-05-31T04:00:00.000Z",
                "balance": "221.00"
            },
            {
                "id": 10,
                "date": "2025-04-30T04:00:00.000Z",
                "balance": "249.00"
            },
            {
                "id": 46,
                "date": "2025-04-30T04:00:00.000Z",
                "balance": "305.00"
            },
            {
                "id": 9,
                "date": "2025-03-31T04:00:00.000Z",
                "balance": "193.00"
            },
            {
                "id": 45,
                "date": "2025-03-31T04:00:00.000Z",
                "balance": "434.00"
            },
            {
                "id": 8,
                "date": "2025-02-28T05:00:00.000Z",
                "balance": "71.00"
            },
            {
                "id": 44,
                "date": "2025-02-28T05:00:00.000Z",
                "balance": "288.00"
            },
            {
                "id": 43,
                "date": "2025-01-31T05:00:00.000Z",
                "balance": "168.00"
            },
            {
                "id": 7,
                "date": "2025-01-31T05:00:00.000Z",
                "balance": "389.00"
            },
            {
                "id": 42,
                "date": "2024-12-31T05:00:00.000Z",
                "balance": "18.00"
            },
            {
                "id": 6,
                "date": "2024-12-31T05:00:00.000Z",
                "balance": "457.00"
            },
            {
                "id": 41,
                "date": "2024-11-30T05:00:00.000Z",
                "balance": "475.00"
            },
            {
                "id": 5,
                "date": "2024-11-30T05:00:00.000Z",
                "balance": "132.00"
            },
            {
                "id": 40,
                "date": "2024-10-31T04:00:00.000Z",
                "balance": "284.00"
            },
            {
                "id": 4,
                "date": "2024-10-31T04:00:00.000Z",
                "balance": "234.00"
            },
            {
                "id": 3,
                "date": "2024-09-30T04:00:00.000Z",
                "balance": "13.00"
            },
            {
                "id": 39,
                "date": "2024-09-30T04:00:00.000Z",
                "balance": "149.00"
            },
            {
                "id": 2,
                "date": "2024-08-31T04:00:00.000Z",
                "balance": "277.00"
            },
            {
                "id": 38,
                "date": "2024-08-31T04:00:00.000Z",
                "balance": "487.00"
            },
            {
                "id": 1,
                "date": "2024-07-31T04:00:00.000Z",
                "balance": "458.00"
            },
            {
                "id": 37,
                "date": "2024-07-31T04:00:00.000Z",
                "balance": "429.00"
            }
        ]
    },
    {
        "id": "6dbb3b19a7063c33",
        "name": "Account 2",
        "owner": [
            "Som"
        ],
        "type": "RRSP",
        "dateOpened": "2025-07-04T04:00:00.000Z",
        "balances": [
            {
                "id": 24,
                "date": "2025-06-30T04:00:00.000Z",
                "balance": "406.00"
            },
            {
                "id": 23,
                "date": "2025-05-31T04:00:00.000Z",
                "balance": "468.00"
            },
            {
                "id": 22,
                "date": "2025-04-30T04:00:00.000Z",
                "balance": "310.00"
            },
            {
                "id": 21,
                "date": "2025-03-31T04:00:00.000Z",
                "balance": "27.00"
            },
            {
                "id": 20,
                "date": "2025-02-28T05:00:00.000Z",
                "balance": "443.00"
            },
            {
                "id": 19,
                "date": "2025-01-31T05:00:00.000Z",
                "balance": "62.00"
            },
            {
                "id": 18,
                "date": "2024-12-31T05:00:00.000Z",
                "balance": "290.00"
            },
            {
                "id": 17,
                "date": "2024-11-30T05:00:00.000Z",
                "balance": "462.00"
            },
            {
                "id": 16,
                "date": "2024-10-31T04:00:00.000Z",
                "balance": "173.00"
            },
            {
                "id": 15,
                "date": "2024-09-30T04:00:00.000Z",
                "balance": "134.00"
            },
            {
                "id": 14,
                "date": "2024-08-31T04:00:00.000Z",
                "balance": "500.00"
            },
            {
                "id": 13,
                "date": "2024-07-31T04:00:00.000Z",
                "balance": "455.00"
            }
        ]
    },
    {
        "id": "76f743640f1906e8",
        "name": "Account 3",
        "owner": [
            "Fin",
            "Som"
        ],
        "type": "RESP",
        "dateOpened": "2025-07-01T04:00:00.000Z",
        "balances": [
            {
                "id": 36,
                "date": "2025-06-30T04:00:00.000Z",
                "balance": "385.00"
            },
            {
                "id": 35,
                "date": "2025-05-31T04:00:00.000Z",
                "balance": "165.00"
            },
            {
                "id": 34,
                "date": "2025-04-30T04:00:00.000Z",
                "balance": "147.00"
            },
            {
                "id": 33,
                "date": "2025-03-31T04:00:00.000Z",
                "balance": "358.00"
            },
            {
                "id": 32,
                "date": "2025-02-28T05:00:00.000Z",
                "balance": "46.00"
            },
            {
                "id": 31,
                "date": "2025-01-31T05:00:00.000Z",
                "balance": "125.00"
            },
            {
                "id": 30,
                "date": "2024-12-31T05:00:00.000Z",
                "balance": "193.00"
            },
            {
                "id": 29,
                "date": "2024-11-30T05:00:00.000Z",
                "balance": "113.00"
            },
            {
                "id": 28,
                "date": "2024-10-31T04:00:00.000Z",
                "balance": "125.00"
            },
            {
                "id": 27,
                "date": "2024-09-30T04:00:00.000Z",
                "balance": "170.00"
            },
            {
                "id": 26,
                "date": "2024-08-31T04:00:00.000Z",
                "balance": "409.00"
            },
            {
                "id": 25,
                "date": "2024-07-31T04:00:00.000Z",
                "balance": "125.00"
            }
        ]
    }
]


## Features

- Dashboard view
- Expenses tracking
- Income tracking
- Investments
- Cash
- Loans

## Structure

- `app/` - Next.js app router pages
- `components/` - Reusable components like the navigation bar
- `public/` - Static assets 