# Pfadi Unspunne Registration System

A registration system for the scout group Pfadi Unspunne. Leaders create
activities in the leader area and parents receive an email with a personal
registration link. Through this link they can register or unregister their
children for the activity and leave a remark, e.g. allergies or a late
arrival. Leaders always have an overview of who is registered and who has not
responded yet.

This repository contains the API, built with NestJS, Prisma and MariaDB. The
frontend is in [registration-system-frontend](https://github.com/Pfadi-Unspunne/registration-system-frontend).

## Screenshots

### Activity overview

The leader area shows all active activities with the registered and not yet
registered participants.

![Activity overview](assets/activity-overview.png)

### Email notification

When a new activity is created, parents receive an email with the activity
details and a personal registration link.

![Email notification](assets/email.png)

### Registration

Parents register their children for an activity and can add a remark.

| Desktop | Mobile |
| --- | --- |
| ![Registration desktop](assets/registration-desktop.png) | ![Registration mobile](assets/registratin-mobile.png) |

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

```bash
docker compose down
```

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
The mailpit server is running on `localhost:8025`

## License

This project is licensed under the [MIT License](LICENSE).
