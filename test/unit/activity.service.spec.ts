import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as fsPromises from 'node:fs/promises';
import { ActivityService } from '../../src/api/service/activity.service';

jest.mock('node:fs/promises', () => {
  const actual =
    jest.requireActual<typeof import('node:fs/promises')>('node:fs/promises');
  return {
    ...actual,
    access: jest.fn(actual.access),
  };
});

describe('ActivityService', () => {
  const activityRepository = {
    listActivActivities: jest.fn(),
    findByUuid: jest.fn(),
    insertActivity: jest.fn(),
  };
  const activityParticipantRepository = {
    findByActivityId: jest.fn(),
    create: jest.fn(),
  };
  const leaderRepository = { findByUuid: jest.fn() };
  const levelRepository = { findByUuid: jest.fn() };
  const parentRepository = { findByParticipantIds: jest.fn() };
  const participantRepository = {
    findByUuid: jest.fn(),
    findByLevelId: jest.fn(),
  };
  const mailService = { sendMail: jest.fn() };
  const registrationLinkService = {
    createRegistrationLink: jest.fn(),
  };
  const configService = {
    mailSubject: 'Invitation',
    registrationBaseUrl: 'https://example.com/register/',
  };
  let service: ActivityService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ActivityService(
      activityRepository as never,
      activityParticipantRepository as never,
      leaderRepository as never,
      levelRepository as never,
      parentRepository as never,
      participantRepository as never,
      mailService as never,
      registrationLinkService as never,
      configService as never,
    );
  });

  const payload = {
    name: 'Camp',
    description: 'Bring equipment',
    startDate: new Date('2026-07-01T10:00:00Z'),
    endDate: new Date('2026-07-02T10:00:00Z'),
    leaderId: 'leader-1',
  };

  it('rejects activities with an unknown leader', async () => {
    leaderRepository.findByUuid.mockResolvedValue(null);

    await expect(service.createActivity(payload)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('rejects activities without a level or participants', async () => {
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      LevelId: 'level-1',
    });

    await expect(service.createActivity(payload)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects a leader assigned to another level', async () => {
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      LevelId: 'level-1',
    });
    levelRepository.findByUuid.mockResolvedValue({ id: 'level-2' });

    await expect(
      service.createActivity({ ...payload, LevelId: 'level-2' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an unknown explicit level', async () => {
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      LevelId: 'level-1',
    });
    levelRepository.findByUuid.mockResolvedValue(null);

    await expect(
      service.createActivity({
        ...payload,
        LevelId: 'missing-level',
        participantIds: ['participant-1'],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('lists active activities', async () => {
    activityRepository.listActivActivities.mockResolvedValue([
      { id: 'activity-1' },
    ]);

    await expect(service.listActiveActivities()).resolves.toEqual([
      { id: 'activity-1' },
    ]);
  });

  it('lists activity participants with flattened person data', async () => {
    activityRepository.findByUuid.mockResolvedValue({ id: 'activity-1' });
    activityParticipantRepository.findByActivityId.mockResolvedValue([
      {
        registerd: false,
        participand: {
          id: 'participant-1',
          scoutsName: 'Scout',
          person: {
            name: 'First',
            lastName: 'Last',
            email: 'child@example.com',
          },
        },
      },
    ]);

    await expect(
      service.listActivityParticipands('activity-1'),
    ).resolves.toEqual([
      {
        id: 'participant-1',
        scoutsName: 'Scout',
        name: 'First',
        lastName: 'Last',
        email: 'child@example.com',
        registered: false,
      },
    ]);
  });

  it('rejects participant listing for an unknown activity', async () => {
    activityRepository.findByUuid.mockResolvedValue(null);

    await expect(
      service.listActivityParticipands('missing-activity'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects an unknown explicit participant', async () => {
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      LevelId: 'level-1',
    });
    participantRepository.findByUuid.mockResolvedValue(null);

    await expect(
      service.createActivity({
        ...payload,
        participantIds: ['missing-participant'],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates an activity for explicit participants and emails their parents', async () => {
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      LevelId: 'level-1',
    });
    participantRepository.findByUuid
      .mockResolvedValueOnce({
        id: 'participant-1',
      })
      .mockResolvedValueOnce({
        id: 'participant-2',
      });
    activityRepository.insertActivity.mockResolvedValue({
      id: 'activity-1',
      name: 'Camp',
    });
    activityParticipantRepository.create.mockResolvedValue({});
    parentRepository.findByParticipantIds.mockResolvedValue([
      {
        id: 'parent-1',
        person: {
          email: 'parent@example.com',
        },
      },
    ]);
    registrationLinkService.createRegistrationLink.mockResolvedValue(
      'link with spaces',
    );

    await expect(
      service.createActivity({
        ...payload,
        description: '<script>alert("x")</script>',
        participantIds: ['participant-1', 'participant-2'],
      }),
    ).resolves.toEqual({
      id: 'activity-1',
      name: 'Camp',
    });

    expect(activityParticipantRepository.create).toHaveBeenNthCalledWith(
      1,
      'activity-1',
      'participant-1',
    );
    expect(activityParticipantRepository.create).toHaveBeenNthCalledWith(
      2,
      'activity-1',
      'participant-2',
    );
    expect(registrationLinkService.createRegistrationLink).toHaveBeenCalledWith(
      'parent-1',
      'activity-1',
    );
    expect(mailService.sendMail).toHaveBeenCalledWith(
      'parent@example.com',
      'Invitation',
      expect.stringContaining('&lt;'),
      expect.stringContaining(
        'https://example.com/register/link%20with%20spaces',
      ),
    );
  });

  it('selects participants by level and skips mailing when there are no parents', async () => {
    leaderRepository.findByUuid.mockResolvedValue({
      id: 'leader-1',
      LevelId: 'level-1',
    });
    levelRepository.findByUuid.mockResolvedValue({ id: 'level-1' });
    participantRepository.findByLevelId.mockResolvedValue([
      { id: 'participant-1' },
    ]);
    activityRepository.insertActivity.mockResolvedValue({ id: 'activity-2' });
    parentRepository.findByParticipantIds.mockResolvedValue([]);

    await service.createActivity({
      ...payload,
      LevelId: 'level-1',
    });

    expect(participantRepository.findByLevelId).toHaveBeenCalledWith('level-1');
    expect(mailService.sendMail).not.toHaveBeenCalled();
  });

  it('surfaces template lookup errors', async () => {
    const access = jest.mocked(fsPromises.access);
    access.mockRejectedValueOnce(new Error('permission denied'));

    await expect(
      (
        service as never as {
          renderInvitationTemplate: (
            values: Record<string, string>,
          ) => Promise<string>;
        }
      ).renderInvitationTemplate({ INVITE_TEXT: 'text' }),
    ).rejects.toThrow('permission denied');

    access.mockRejectedValue(
      Object.assign(new Error('missing'), { code: 'ENOENT' }),
    );
    await expect(
      (
        service as never as {
          renderInvitationTemplate: (
            values: Record<string, string>,
          ) => Promise<string>;
        }
      ).renderInvitationTemplate({ INVITE_TEXT: 'text' }),
    ).rejects.toThrow('Activity invitation email template was not found');
    access.mockReset();
  });
});
