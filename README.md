# Incident Management System

Et enkelt fullstack incident-management system for en kommune. Prosjektet bruker React, Node.js/Express og MySQL uten ORM eller komplisert arkitektur.

## Struktur

```text
incident-system/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── db/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── .env
└── README.md
```

## Infrastruktur

- Web/API-server: `10.0.30.10`
- Database-server: `10.0.40.10`
- API: `http://10.0.30.10:3000/api`
- Frontend: `http://10.0.30.10:5173`

Databaseserveren bør kun tillate MySQL-trafikk fra API-serveren:

```bash
sudo ufw allow from 10.0.30.10 to any port 3306 proto tcp
sudo ufw deny 3306/tcp
```

## Database Setup

Kjør dette på databaseserveren:

```bash
mysql -u root -p < backend/db/schema.sql
```

Hvis filen ligger på API-serveren, kopier den først til databaseserveren eller lim inn innholdet i MySQL-klienten.

MySQL må lytte på database-IP-en. Sjekk `/etc/mysql/mysql.conf.d/mysqld.cnf`:

```text
bind-address = 10.0.40.10
```

Start MySQL på nytt:

```bash
sudo systemctl restart mysql
```

## Backend

Gå til backend-mappen:

```bash
cd incident-system/backend
npm install
cp .env.example .env
```

Oppdater `.env`:

```env
PORT=3000
DB_HOST=10.0.40.10
DB_PORT=3306
DB_USER=api_user
DB_PASSWORD=StrongPassword123
DB_NAME=incident_management
JWT_SECRET=supersecret
JWT_EXPIRES_IN=1h
FRONTEND_URL=http://10.0.30.10:5173
```

Start API-et:

```bash
npm start
```

Test:

```bash
curl http://10.0.30.10:3000/api/health
```

## Frontend

Gå til frontend-mappen:

```bash
cd incident-system/frontend
npm install
npm run dev
```

Frontend bruker denne API-adressen i `frontend/.env`:

```env
VITE_API_URL=http://10.0.30.10:3000/api
```

## Opprette Bruker

Eksempel med `curl`:

```bash
curl -X POST http://10.0.30.10:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Ola Nordmann","email":"ola@kommune.no","password":"Passord123","role_id":2}'
```

Login:

```bash
curl -X POST http://10.0.30.10:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ola@kommune.no","password":"Passord123"}'
```

Responsen inneholder en JWT-token som varer i 1 time.

## Eksempel API Requests

Sett token:

```bash
TOKEN="lim_inn_token_her"
```

Hent kritiske hendelser:

```bash
curl http://10.0.30.10:3000/api/incidents/critical \
  -H "Authorization: Bearer $TOKEN"
```

Opprett hendelse:

```bash
curl -X POST http://10.0.30.10:3000/api/incidents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Server nede","description":"Fagsystemet svarer ikke","category_id":2,"criticality":4}'
```

Endre status:

```bash
curl -X PUT http://10.0.30.10:3000/api/incidents/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status":"In Progress"}'
```

Legg til logg:

```bash
curl -X POST http://10.0.30.10:3000/api/logs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"incident_id":1,"action_text":"Feilsøking startet"}'
```

Hent logger:

```bash
curl http://10.0.30.10:3000/api/logs/1 \
  -H "Authorization: Bearer $TOKEN"
```

## Sikkerhet

Prosjektet implementerer:

- bcrypt hashing av passord
- JWT auth med 1 times utløp
- beskyttede API-ruter
- CORS
- miljøvariabler med dotenv
- parameterized SQL queries med `mysql2/promise`

Dette er bevisst holdt enkelt for en skoleoppgave.
