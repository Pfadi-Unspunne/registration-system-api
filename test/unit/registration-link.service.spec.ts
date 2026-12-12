import {
  ForbiddenException,
  GoneException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RegistrationLinkService } from '../../src/api/service/registration_link.service';

describe('RegistrationLinkService', () => {
  const activityRepository = { findByUuid: jest.fn() };
  const activityParticipantRepository = {
    findByActivityId: jest.fn(),
    updateRegistration: jest.fn(),
  };
  const parentRepository = { findByUuid: jest.fn() };
  const configService = { registrationJwtSecret: 'registration-secret' };
  const jwtService = new JwtService({ secret: 'login-secret' });
  let service: RegistrationLinkService;

  const inDays = (days: number) =>
    new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  const upcomingActivity = {
    id: 'activity-1',
    name: 'Camp',
    startDate: inDays(7),
    endDate: inDays(8),
  };

  const childOf = (id: string) => ({
    registerd: null,
    participand: {
      id,
      person: { name: 'Child', lastName: 'Person', email: 'child@example.com' },
    },
  });

  const createToken = async () => {
    parentRepository.findByUuid.mockResolvedValue({ id: 'parent-1' });
    activityRepository.findByUuid.mockResolvedValue(upcomingActivity);
    return service.createRegistrationLink('parent-1', 'activity-1');
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new RegistrationLinkService(
      activityRepository as never,
      activityParticipantRepository as never,
      parentRepository as never,
      jwtService,
      configService as never,
    );
  });

  describe('createRegistrationLink', () => {
    it('signs a token with the registration secret that expires at the end of the activity', async () => {
      const token = await createToken();

      const payload = jwtService.verify<{
        parentId: string;
        activityId: string;
        exp: number;
      }>(token, { secret: 'registration-secret' });

      expect(payload).toMatchObject({
        parentId: 'parent-1',
        activityId: 'activity-1',
      });
      expect(payload.exp).toBeCloseTo(
        Math.floor(upcomingActivity.endDate.getTime() / 1000),
        -1,
      );
      expect(() => jwtService.verify(token)).toThrow();
    });

    it('rejects links for a missing parent or activity', async () => {
      parentRepository.findByUuid.mockResolvedValue(null);
      activityRepository.findByUuid.mockResolvedValue(upcomingActivity);
      await expect(
        service.createRegistrationLink('parent-1', 'activity-1'),
      ).rejects.toBeInstanceOf(NotFoundException);

      parentRepository.findByUuid.mockResolvedValue({ id: 'parent-1' });
      activityRepository.findByUuid.mockResolvedValue(null);
      await expect(
        service.createRegistrationLink('parent-1', 'activity-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('getRegistrationLinkData', () => {
    it('returns registration data with flattened parent and participants', async () => {
      const token = await createToken();
      parentRepository.findByUuid.mockResolvedValue({
        id: 'parent-1',
        person: {
          name: 'Parent',
          lastName: 'Person',
          email: 'parent@example.com',
        },
      });
      activityParticipantRepository.findByActivityId.mockResolvedValue([
        { ...childOf('participant-1'), registerd: true },
      ]);

      await expect(service.getRegistrationLinkData(token)).resolves.toEqual({
        activity: upcomingActivity,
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

    it('rejects tokens that are forged, signed with the login secret, or expired', async () => {
      const payload = { parentId: 'parent-1', activityId: 'activity-1' };
      const tokens = [
        'not-a-jwt',
        jwtService.sign(payload, { secret: 'forged-secret' }),
        jwtService.sign(payload),
        jwtService.sign(payload, {
          secret: 'registration-secret',
          expiresIn: -1,
        }),
      ];

      for (const token of tokens) {
        await expect(
          service.getRegistrationLinkData(token),
        ).rejects.toBeInstanceOf(NotFoundException);
      }
      expect(activityRepository.findByUuid).not.toHaveBeenCalled();
    });
  });

  describe('registerParticipand', () => {
    it("updates the registration of one of the parent's participants", async () => {
      const token = await createToken();
      activityParticipantRepository.findByActivityId.mockResolvedValue([
        childOf('participant-1'),
      ]);
      activityParticipantRepository.updateRegistration.mockResolvedValue({
        registerd: false,
      });

      await expect(
        service.registerParticipand({
          participandId: 'participant-1',
          activityId: 'activity-1',
          registrationToken: token,
          register: false,
          comment: 'Leider krank',
        }),
      ).resolves.toEqual({ registerd: false });
      expect(
        activityParticipantRepository.findByActivityId,
      ).toHaveBeenCalledWith('activity-1', 'parent-1');
      expect(
        activityParticipantRepository.updateRegistration,
      ).toHaveBeenCalledWith(
        'activity-1',
        'participant-1',
        false,
        'Leider krank',
      );
    });

    it('rejects a token issued for another activity', async () => {
      const token = await createToken();

      await expect(
        service.registerParticipand({
          participandId: 'participant-1',
          activityId: 'activity-2',
          registrationToken: token,
          register: true,
          comment: '',
        }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(
        activityParticipantRepository.updateRegistration,
      ).not.toHaveBeenCalled();
    });

    it('rejects participants that do not belong to the parent', async () => {
      const token = await createToken();
      activityParticipantRepository.findByActivityId.mockResolvedValue([
        childOf('participant-1'),
      ]);

      await expect(
        service.registerParticipand({
          participandId: 'participant-2',
          activityId: 'activity-1',
          registrationToken: token,
          register: true,
          comment: '',
        }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(
        activityParticipantRepository.updateRegistration,
      ).not.toHaveBeenCalled();
    });

    it('closes registration once the activity has started', async () => {
      const token = await createToken();
      activityRepository.findByUuid.mockResolvedValue({
        ...upcomingActivity,
        startDate: inDays(-1),
      });

      await expect(
        service.registerParticipand({
          participandId: 'participant-1',
          activityId: 'activity-1',
          registrationToken: token,
          register: true,
          comment: '',
        }),
      ).rejects.toBeInstanceOf(GoneException);
      expect(
        activityParticipantRepository.updateRegistration,
      ).not.toHaveBeenCalled();
    });

    it('rejects an invalid token before touching the database', async () => {
      await expect(
        service.registerParticipand({
          participandId: 'participant-1',
          activityId: 'activity-1',
          registrationToken: 'nope',
          register: true,
          comment: '',
        }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(activityRepository.findByUuid).not.toHaveBeenCalled();
    });
  });
});
