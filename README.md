# Magicpin Vera Bot

A deterministic context-aware messaging bot built for the **Magicpin AI Challenge**. The bot generates personalized merchant and customer messages using contextual data such as merchant profile, category information, customer details, and business triggers.

---

## Features

- Deterministic rule-based message generation
- Context-aware messaging using:
  - Merchant Context
  - Customer Context
  - Category Context
  - Trigger Context
- Version-aware context storage
- Idempotent context updates
- Health monitoring endpoint
- Metadata endpoint
- Tick endpoint for message generation
- Reply endpoint
- In-memory context store
- RESTful API architecture using Express.js

---

## Tech Stack

- Node.js
- Express.js
- JavaScript
- UUID
- REST API

---

## Project Structure

```
magicpin-vera-bot
│
├── src
│   ├── controllers
│   ├── routes
│   ├── services
│   ├── store
│   ├── utils
│   ├── app.js
│   └── server.js
│
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

---

## Installation

Clone the repository

```bash
git clone https://github.com/Pinki049/magicpin-vera-bot.git
```

Move into the project

```bash
cd magicpin-vera-bot
```

Install dependencies

```bash
npm install
```

Start the server

```bash
npm start
```

For development

```bash
npm run dev
```

---

## Default Server

```
http://localhost:3000
```

---

## API Endpoints

### Health Check

```
GET /v1/healthz
```

Returns server health status.

---

### Metadata

```
GET /v1/metadata
```

Returns project metadata.

---

### Store Context

```
POST /v1/context
```

Stores merchant, customer, category or trigger context.

Example Request

```json
{
  "scope": "merchant",
  "context_id": "merchant_001",
  "version": 1,
  "payload": {
    "business_name": "ABC Salon"
  }
}
```

---

### Tick

```
POST /v1/tick
```

Generates context-aware actions based on stored information.

---

### Reply

```
POST /v1/reply
```

Processes merchant replies and generates deterministic follow-up responses.

---

## Context Scopes

The API supports four context scopes:

- merchant
- customer
- category
- trigger

Each context is versioned to prevent stale updates.

---

## Project Highlights

- Deterministic decision engine
- Version-controlled context management
- Personalized message generation
- Modular architecture
- Clean REST API design
- Easy deployment
- Easy to extend with new business rules

---

## Deployment

The application can be deployed on services like:

- Render
- Railway
- Vercel (Node backend)
- AWS EC2

---

## Author

**Pinki**

GitHub: https://github.com/Pinki049

---

## License

This project was developed as part of the **Magicpin AI Challenge** for evaluation purposes.