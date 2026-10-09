# POC Registration System
This is a proof of concept for the registration system using NestJS and MariaDB as defined in the [Techstack](https://github.com/Pfadi-Unspunne/docs/blob/main/techstack.md)
## Project setup

```bash
$ npm install
```

## MariaDB

Start the local MariaDB instance with Docker Compose:

```bash
docker compose up -d mariadb
```

Set the database connection before running Prisma commands. For a new local
environment, copy the example file:

```bash
cp .env.example .env
```

The database is available at `localhost:3306` with database `registration`,
user `app`, and password `app_password`. Stop the service with:

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run dev

# production mode
$ npm run start:prod
```

## Mailpit
The mailpit server is running on `localhost:localhost:8025`
