import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client';

const databaseUrl = process.env['DATABASE_URL'];
if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set');
}

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(databaseUrl) });

const PASSWORD = 'password';

type PersonSeed = { name: string; lastName: string; email: string };

async function createPerson(data: PersonSeed): Promise<string> {
  const id = randomUUID();
  await prisma.person.create({ data: { id, ...data } });
  return id;
}

function emailFor(name: string, lastName: string): string {
  return `${name}.${lastName}@example.com`.toLowerCase().replace('ü', 'ue');
}

function daysFromNow(days: number, hour = 14): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function clear(): Promise<void> {
  await prisma.participantFilter.deleteMany();
  await prisma.filter.deleteMany();
  await prisma.activity_Participant.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.partisipantParent.deleteMany();
  await prisma.participant.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.leader.deleteMany();
  await prisma.user.deleteMany();
  await prisma.person.deleteMany();
  await prisma.level.deleteMany();
}

async function main(): Promise<void> {
  await clear();

  const levels: Record<string, string> = {};
  for (const name of ['Wölfe', 'Pfadi', 'Pio']) {
    const id = randomUUID();
    await prisma.level.create({ data: { id, name } });
    levels[name] = id;
  }

  const leaderSeeds = [
    {
      name: 'Lena',
      lastName: 'Keller',
      email: 'lena.keller@example.com',
      scoutsName: 'Akela',
      level: 'Wölfe',
      username: 'admin',
      role: 'ADMIN' as const,
    },
    {
      name: 'Mio',
      lastName: 'Galli',
      email: 'peppino@uspunne.ch',
      scoutsName: 'Peppino',
      level: 'Pfadi',
      username: 'peppino@uspunne.ch',
      role: 'USER' as const,
    },
  ];
  const leaders: Record<string, string> = {};
  for (const seed of leaderSeeds) {
    const personId = await createPerson({
      name: seed.name,
      lastName: seed.lastName,
      email: seed.email,
    });
    const id = randomUUID();
    await prisma.leader.create({
      data: {
        id,
        personId,
        scoutsName: seed.scoutsName,
        LevelId: levels[seed.level],
      },
    });
    await prisma.user.create({
      data: {
        id: randomUUID(),
        username: seed.username,
        password: await bcrypt.hash(PASSWORD, await bcrypt.genSalt()),
        role: seed.role,
        personId,
      },
    });
    leaders[seed.scoutsName] = id;
  }

  const families = [
    {
      lastName: 'Müller',
      parents: ['Anna', 'Thomas'],
      children: [
        { name: 'Lukas', scoutsName: 'Fuchs', level: 'Wölfe' },
        { name: 'Mia', scoutsName: 'Eule', level: 'Pfadi' },
      ],
    },
    {
      lastName: 'Schmid',
      parents: ['Claudia'],
      children: [{ name: 'Noah', scoutsName: 'Dachs', level: 'Wölfe' }],
    },
    {
      lastName: 'Weber',
      parents: ['Peter', 'Sandra'],
      children: [
        { name: 'Emma', scoutsName: 'Reh', level: 'Pfadi' },
        { name: 'Leon', scoutsName: 'Wiesel', level: 'Pio' },
      ],
    },
    {
      lastName: 'Fischer',
      parents: ['Martin'],
      children: [
        { name: 'Lea', scoutsName: 'Biber', level: 'Pio' },
        { name: 'Ben', scoutsName: 'Hase', level: 'Wölfe' },
      ],
    },
    {
      lastName: 'Brunner',
      parents: ['Nadine', 'Stefan'],
      children: [
        { name: 'Elias', scoutsName: 'Adler', level: 'Pio' },
        { name: 'Sofia', scoutsName: 'Igel', level: 'Wölfe' },
      ],
    },
    {
      lastName: 'Graf',
      parents: ['Simone'],
      children: [
        { name: 'Tim', scoutsName: 'Marder', level: 'Pfadi' },
        { name: 'Nina', scoutsName: 'Otter', level: 'Pfadi' },
      ],
    },
    {
      lastName: 'Steiner',
      parents: ['Daniel', 'Laura'],
      children: [{ name: 'Jan', scoutsName: 'Wolf', level: 'Pio' }],
    },
  ];

  const participantsByLevel: Record<string, string[]> = {};
  const allParticipants: string[] = [];
  for (const family of families) {
    const parentIds: string[] = [];
    for (const parentName of family.parents) {
      const personId = await createPerson({
        name: parentName,
        lastName: family.lastName,
        email: emailFor(parentName, family.lastName),
      });
      const id = randomUUID();
      await prisma.parent.create({ data: { id, personId } });
      parentIds.push(id);
    }

    for (const child of family.children) {
      const personId = await createPerson({
        name: child.name,
        lastName: family.lastName,
        email: emailFor(child.name, family.lastName),
      });
      const id = randomUUID();
      await prisma.participant.create({
        data: {
          id,
          personId,
          scoutsName: child.scoutsName,
          LevelId: levels[child.level],
        },
      });
      for (const parentId of parentIds) {
        await prisma.partisipantParent.create({
          data: { id: randomUUID(), participantId: id, parentId },
        });
      }
      (participantsByLevel[child.level] ??= []).push(id);
      allParticipants.push(id);
    }
  }

  const activitySeeds = [
    {
      name: 'Samstagsübung',
      description: 'Spiele und Knotenkunde im Wald',
      start: daysFromNow(7),
      end: daysFromNow(7, 17),
      level: 'Wölfe',
      leader: 'Akela',
      invited: participantsByLevel['Wölfe'],
    },
    {
      name: 'Orientierungslauf',
      description: 'Mit Karte und Kompass durch die Stadt',
      start: daysFromNow(14),
      end: daysFromNow(14, 17),
      level: 'Pfadi',
      leader: 'Peppino',
      invited: participantsByLevel['Pfadi'],
    },
    {
      name: 'Floss bauen',
      description:
        'Pfadi und Pio bauen gemeinsam ein Floss und testen es am See',
      start: daysFromNow(21, 10),
      end: daysFromNow(21, 18),
      level: null,
      leader: 'Peppino',
      invited: [...participantsByLevel['Pfadi'], ...participantsByLevel['Pio']],
    },
    {
      name: 'Pfingstlager',
      description: 'Dreitägiges Lager für die ganze Abteilung',
      start: daysFromNow(30, 9),
      end: daysFromNow(32, 16),
      level: null,
      leader: 'Akela',
      invited: allParticipants,
    },
    {
      name: 'Waldweihnacht',
      description: 'Gemeinsamer Abschluss des Jahres',
      start: daysFromNow(-10, 18),
      end: daysFromNow(-10, 21),
      level: null,
      leader: 'Peppino',
      invited: allParticipants,
    },
  ];

  for (const seed of activitySeeds) {
    const id = randomUUID();
    await prisma.activity.create({
      data: {
        id,
        name: seed.name,
        description: seed.description,
        startDate: seed.start,
        endDate: seed.end,
        LevelId: seed.level ? levels[seed.level] : null,
        leaderId: leaders[seed.leader],
      },
    });

    const invited = seed.invited;
    for (const [index, participantId] of invited.entries()) {
      const registerd = index % 3 === 2 ? null : index % 3 === 0;
      await prisma.activity_Participant.create({
        data: {
          id: randomUUID(),
          activityId: id,
          participandId: participantId,
          registerd,
          comment: registerd === false ? 'Leider krank' : null,
        },
      });
    }
  }

  const filterIds: string[] = [];
  for (const name of ['Vegetarisch', 'Allergien', 'Schwimmer']) {
    const id = randomUUID();
    await prisma.filter.create({ data: { id, name } });
    filterIds.push(id);
  }
  for (const [index, participantId] of allParticipants.entries()) {
    await prisma.participantFilter.create({
      data: {
        id: randomUUID(),
        participantId,
        filterid: filterIds[index % filterIds.length],
      },
    });
  }

  console.log('Seeding finished');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
