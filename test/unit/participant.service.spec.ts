import { NotFoundException } from '@nestjs/common';
import { ParticipantService } from '../../src/api/service/participant.service';

describe('ParticipantService', () => {
  const participantRepository = {
    listParticipants: jest.fn(),
    findByUuid: jest.fn(),
    insertParticipant: jest.fn(),
    insertParticipantParent: jest.fn(),
    updatePerson: jest.fn(),
    updateParticipant: jest.fn(),
  };
  const parentRepository = { findByUuid: jest.fn() };
  const levelRepository = { findByUuid: jest.fn() };
  let service: ParticipantService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ParticipantService(
      participantRepository as never,
      parentRepository as never,
      levelRepository as never,
    );
  });

  it('flattens person data when listing participants', async () => {
    participantRepository.listParticipants.mockResolvedValue([
      {
        id: 'participant-1',
        scoutsName: 'Scout',
        person: {
          name: 'First',
          lastName: 'Last',
          email: 'person@example.com',
        },
      },
    ]);

    await expect(service.listParticipants('filter-1')).resolves.toEqual([
      {
        id: 'participant-1',
        scoutsName: 'Scout',
        name: 'First',
        lastName: 'Last',
        email: 'person@example.com',
      },
    ]);
    expect(participantRepository.listParticipants).toHaveBeenCalledWith(
      'filter-1',
    );
  });

  it('creates a participant after validating its level and parents', async () => {
    levelRepository.findByUuid.mockResolvedValue({ id: 'level-1' });
    parentRepository.findByUuid.mockResolvedValue({ id: 'parent-1' });
    participantRepository.insertParticipant.mockResolvedValue({
      id: 'participant-1',
      scoutsName: 'Scout',
      personId: 'person-1',
      person: {
        name: 'First',
        lastName: 'Last',
        email: 'person@example.com',
      },
    });

    await expect(
      service.insertParticipant({
        scoutsName: 'Scout',
        name: 'First',
        lastName: 'Last',
        email: 'person@example.com',
        LevelId: 'level-1',
        parentIds: ['parent-1'],
      }),
    ).resolves.toMatchObject({
      id: 'participant-1',
      name: 'First',
      lastName: 'Last',
      email: 'person@example.com',
    });
    expect(participantRepository.insertParticipant).toHaveBeenCalled();
  });

  it('rejects unknown levels and parents', async () => {
    levelRepository.findByUuid.mockResolvedValue(null);
    await expect(
      service.insertParticipant({
        scoutsName: 'Scout',
        name: 'First',
        lastName: 'Last',
        email: 'person@example.com',
        LevelId: 'missing-level',
        parentIds: [],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    levelRepository.findByUuid.mockResolvedValue({ id: 'level-1' });
    parentRepository.findByUuid.mockResolvedValue(null);
    await expect(
      service.insertParticipant({
        scoutsName: 'Scout',
        name: 'First',
        lastName: 'Last',
        email: 'person@example.com',
        LevelId: 'level-1',
        parentIds: ['missing-parent'],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates participant and person fields', async () => {
    participantRepository.findByUuid.mockResolvedValue({
      id: 'participant-1',
      personId: 'person-1',
    });
    participantRepository.updateParticipant.mockResolvedValue({
      id: 'participant-1',
      person: {
        name: 'Updated',
        lastName: 'Person',
        email: 'updated@example.com',
      },
    });

    await service.updateParticipant('participant-1', {
      name: 'Updated',
      lastName: 'Person',
      email: 'updated@example.com',
      scoutsName: 'Updated Scout',
      LevelId: 'level-2',
      parentIds: ['parent-2'],
    });

    expect(participantRepository.insertParticipantParent).toHaveBeenCalledWith(
      'participant-1',
      'parent-2',
    );
    expect(participantRepository.updatePerson).toHaveBeenCalledWith(
      'person-1',
      {
        name: 'Updated',
        lastName: 'Person',
        email: 'updated@example.com',
      },
    );
    expect(participantRepository.updateParticipant).toHaveBeenCalledWith(
      'participant-1',
      {
        scoutsName: 'Updated Scout',
        level: { connect: { id: 'level-2' } },
      },
    );
  });
});
