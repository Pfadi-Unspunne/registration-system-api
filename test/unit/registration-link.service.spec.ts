import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { RegistrationLinkService } from '../../src/api/service/registration_link.service';

describe('RegistrationLinkService', () => {
  const registrationLinkRepository = {
    createRegistrationLink: jest.fn(),
    findByUuid: jest.fn(),
  };
  const activityRepository = { findByUuid: jest.fn() };
  const activityParticipantRepository = {
    findByActivityId: jest.fn(),
    findByActivityAndParticipant: jest.fn(),
    updateRegistration: jest.fn(),
  };
  const parentRepository = { findByUuid: jest.fn() };
  const participantRepository = { findByUuid: jest.fn() };
  let service: RegistrationLinkService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new RegistrationLinkService(
      registrationLinkRepository as never,
      activityRepository as never,
      activityParticipantRepository as never,
      parentRepository as never,
      participantRepository as never,
    );
  });

  it('creates a link after validating parent and activity', async () => {
    parentRepository.findByUuid.mockResolvedValue({ id: 'parent-1' });
    activityRepository.findByUuid.mockResolvedValue({ id: 'activity-1' });
    registrationLinkRepository.createRegistrationLink.mockResolvedValue({
      id: 'link-1',
    });

    await expect(
      service.createRegistrationLink('parent-1', 'activity-1'),
    ).resolves.toEqual({ id: 'link-1' });
  });

  it('rejects links for missing parent or activity', async () => {
    parentRepository.findByUuid.mockResolvedValue(null);
    await expect(
      service.createRegistrationLink('parent-1', 'activity-1'),
    ).rejects.toBeInstanceOf(NotFoundException);

    parentRepository.findByUuid.mockResolvedValue({ id: 'parent-1' });
    activityRepository.findByUuid.mockResolvedValue(null);
    await expect(
      service.createRegistrationLink('parent-1', 'activity-1'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('returns registration data with flattened parent and participants', async () => {
    registrationLinkRepository.findByUuid.mockResolvedValue({
      id: 'link-1',
      parentId: 'parent-1',
      activityId: 'activity-1',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    activityRepository.findByUuid.mockResolvedValue({
      id: 'activity-1',
      name: 'Camp',
    });
    parentRepository.findByUuid.mockResolvedValue({
      id: 'parent-1',
      person: {
        name: 'Parent',
        lastName: 'Person',
        email: 'parent@example.com',
      },
    });
    activityParticipantRepository.findByActivityId.mockResolvedValue([
      {
        registerd: true,
        participand: {
          id: 'participant-1',
          person: {
            name: 'Child',
            lastName: 'Person',
            email: 'child@example.com',
          },
        },
      },
    ]);

    const result = await service.getRegistrationLinkData('link-1');

    expect(result).toMatchObject({
      id: 'link-1',
      activity: { id: 'activity-1', name: 'Camp' },
      parent: {
        id: 'parent-1',
        name: 'Parent',
        lastName: 'Person',
        email: 'parent@example.com',
      },
      participands: [
        {
          id: 'participant-1',
          name: 'Child',
          lastName: 'Person',
          email: 'child@example.com',
          registered: true,
        },
      ],
    });
    expect(
      activityParticipantRepository.findByActivityId,
    ).toHaveBeenCalledWith('activity-1', 'parent-1');
  });

  it('updates a participant registration after validating the relationship', async () => {
    participantRepository.findByUuid.mockResolvedValue({ id: 'participant-1' });
    activityRepository.findByUuid.mockResolvedValue({ id: 'activity-1' });
    registrationLinkRepository.findByUuid.mockResolvedValue({
      id: 'link-1',
      activityId: 'activity-1',
    });
    activityParticipantRepository.findByActivityAndParticipant.mockResolvedValue(
      { activityId: 'activity-1', participandId: 'participant-1' },
    );
    activityParticipantRepository.updateRegistration.mockResolvedValue({
      registerd: false,
    });

    await expect(
      service.registerParticipand(
        'participant-1',
        'activity-1',
        'link-1',
        false,
      ),
    ).resolves.toEqual({ registerd: false });
    expect(registrationLinkRepository.findByUuid).toHaveBeenCalledWith(
      'link-1',
    );
    expect(
      activityParticipantRepository.updateRegistration,
    ).toHaveBeenCalledWith('activity-1', 'participant-1', false);
  });

  it('rejects registration with a missing or mismatched registration link', async () => {
    participantRepository.findByUuid.mockResolvedValue({ id: 'participant-1' });
    activityRepository.findByUuid.mockResolvedValue({ id: 'activity-1' });
    activityParticipantRepository.findByActivityAndParticipant.mockResolvedValue(
      { activityId: 'activity-1', participandId: 'participant-1' },
    );

    registrationLinkRepository.findByUuid.mockResolvedValue(null);
    await expect(
      service.registerParticipand('participant-1', 'activity-1', 'link-1', true),
    ).rejects.toBeInstanceOf(NotFoundException);

    registrationLinkRepository.findByUuid.mockResolvedValue({
      id: 'link-1',
      activityId: 'other-activity',
    });
    await expect(
      service.registerParticipand('participant-1', 'activity-1', 'link-1', true),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(
      activityParticipantRepository.updateRegistration,
    ).not.toHaveBeenCalled();
  });
});
