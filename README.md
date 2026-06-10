# Project Setup

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- npm (comes with Node.js)

## Environment Variables

Create a `.env` file in the root of the project and add the following variables:

```dotenv
VITE_RPC_URL=
VITE_PROGRAM_ID_SOLANA=
VITE_ALCHEMY_API_KEY=
VITE_REOWNKIT_PROJECT_ID=
```

Fill in each value with your own credentials:

| Variable | Description |
|----------|-------------|
| `VITE_RPC_URL` | Solana RPC endpoint URL |
| `VITE_PROGRAM_ID_SOLANA` | Your deployed Solana program ID |
| `VITE_ALCHEMY_API_KEY` | API key from [Alchemy](https://www.alchemy.com/) |
| `VITE_REOWNKIT_PROJECT_ID` | Project ID from Reown (WalletConnect) |

> **Note:** Never commit your `.env` file to version control. Make sure it is listed in `.gitignore`.

## Installation

Install the project dependencies:

```bash
npm install
```

## Running the App

Start the development server:

```bash
npm run dev
```

The app will be available at the local URL shown in your terminal (typically `http://localhost:5173`).