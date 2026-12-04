import { ActivityParticipantRepository } from '../../src/database/repository/activity_participant.repository';
import { ActivityRepository } from '../../src/database/repository/activity.repository';
import { FilterRepository } from '../../src/database/repository/filter.repository';
import { LeaderRepository } from '../../src/database/repository/leader.repository';
import { LevelRepository } from '../../src/database/repository/level.repository';
import { ParentRepository } from '../../src/database/repository/parent.repository';
import { ParticipantRepository } from '../../src/database/repository/participant.repository';
import { RegistrationLinkRepository } from '../../src/database/repository/registration_link.repository';
import { UserRepository } from '../../src/database/repository/user.repository';

const model = () => ({
  findMany: jest.fn(),
  findUnique: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
});

describe('repositories', () => {
  it('handles activity queries and inserts', async () => {
    const activity = model();
    const repository = new ActivityRepository({ activity } as never);
    activity.findMany.mockResolvedValue([]);
    activity.findUnique.mockResolvedValue(null);
    activity.create.mockResolvedValue({ id: 'activity-1' });

    await repository.listActivActivities();
    await repository.findByUuid('activity-1');
    await repository.insertActivity({ name: 'Camp' } as never);

    expect(activity.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { endDate: { gt: expect.any(Date) } } }),
    );
    expect(activity.findUnique).toHaveBeenCalledWith({
      where: { id: 'activity-1' },
    });
    expect(activity.create).toHaveBeenCalledWith({
      data: { name: 'Camp' },
    });
  });

  it('handles activity participant operations', async () => {
    const activityParticipant = model();
    const repository = new ActivityParticipantRepository({
      activity_Participant: activityParticipant,
    } as never);

    await repository.findByActivityId('activity-1');
    await repository.findByActivityId('activity-1', 'parent-1');
    await repository.findByActivityAndParticipant(
      'activity-1',
      'participant-1',
    );
    await repository.create('activity-1', 'participant-1');
    await repository.updateRegistration('activity-1', 'participant-1', true);

    expect(activityParticipant.findMany).toHaveBeenCalledTimes(2);
    expect(activityParticipant.findUnique).toHaveBeenCalled();
    expect(activityParticipant.create).toHaveBeenCalledWith({
      data: { activityId: 'activity-1', participandId: 'participant-1' },
    });
    expect(activityParticipant.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { registerd: true } }),
    );
  });

  it('handles filter operations', async () => {
    const filter = model();
    const repository = new FilterRepository({ filter } as never);

    await repository.listFilters();
    await repository.findByUuid('filter-1');
    await repository.insertFilter('Adults', ['participant-1']);
    await repository.updateFilter('filter-1', 'Children', ['participant-2']);

    expect(filter.findMany).toHaveBeenCalled();
    expect(filter.findUnique).toHaveBeenCalledWith({
      where: { id: 'filter-1' },
    });
    expect(filter.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ name: 'Adults' }) }),
    );
    expect(filter.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'filter-1' } }),
    );
  });

  it('lists only leaders that are not deleted', async () => {
    const leader = model();
    const repository = new LeaderRepository({ leader } as never);

    await repository.list();

    expect(leader.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { deletedAt: null } }),
    );
  });

  it('soft deletes a leader and removes the login account', async () => {
    const leader = model();
    const user = { deleteMany: jest.fn() };
    const $transaction = jest.fn();
    const repository = new LeaderRepository({
      leader,
      user,
      $transaction,
    } as never);

    await repository.deleteLeader('leader-1', 'person-1');

    expect(user.deleteMany).toHaveBeenCalledWith({
      where: { personId: 'person-1' },
    });
    expect(leader.update).toHaveBeenCalledWith({
      where: { id: 'leader-1' },
      data: { deletedAt: expect.any(Date) },
    });
    expect($transaction).toHaveBeenCalledTimes(1);
  });

  it('handles leader and level operations', async () => {
    const leader = model();
    const level = model();
    const leaderRepository = new LeaderRepository({ leader } as never);
    const levelRepository = new LevelRepository({ level } as never);

    await leaderRepository.findByUuid('leader-1');
    await leaderRepository.insertLeader({ scoutsName: 'Scout' } as never);
    await levelRepository.listLevels();
    await levelRepository.findByUuid('level-1');
    await levelRepository.insertLevel({ name: 'Wolf' });
    await levelRepository.updateLevel('level-1', { name: 'Bear' });

    expect(leader.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'leader-1', deletedAt: null } }),
    );
    expect(leader.create).toHaveBeenCalled();
    expect(level.findMany).toHaveBeenCalled();
    expect(level.findUnique).toHaveBeenCalledWith({
      where: { id: 'level-1' },
    });
    expect(level.create).toHaveBeenCalledWith({ data: { name: 'Wolf' } });
    expect(level.update).toHaveBeenCalledWith({
      where: { id: 'level-1' },
      data: { name: 'Bear' },
    });
  });

  it('handles parent operations', async () => {
    const parent = model();
    const repository = new ParentRepository({ parent } as never);

    await repository.listParents();
    await repository.findByUuid('parent-1');
    await repository.findByParticipantIds(['participant-1']);
    await repository.insertParent({ person: { create: { name: 'Parent' } } } as never);

    expect(parent.findMany).toHaveBeenCalledTimes(2);
    expect(parent.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'parent-1' } }),
    );
    expect(parent.create).toHaveBeenCalled();
  });

  it('handles participant operations with and without filters', async () => {
    const participant = model();
    const person = model();
    const partisipantParent = model();
    const repository = new ParticipantRepository({
      participant,
      person,
      partisipantParent,
    } as never);

    await repository.listParticipants();
    await repository.listParticipants('filter-1');
    await repository.findByUuid('participant-1');
    await repository.findByLevelId('level-1');
    await repository.insertParticipant({ scoutsName: 'Scout' } as never);
    await repository.updateParticipant('participant-1', { scoutsName: 'New' });
    await repository.updatePerson('person-1', { name: 'New' });
    await repository.insertParticipantParent('participant-1', 'parent-1');

    expect(participant.findMany).toHaveBeenCalledTimes(3);
    expect(participant.findUnique).toHaveBeenCalled();
    expect(participant.create).toHaveBeenCalled();
    expect(participant.update).toHaveBeenCalled();
    expect(person.update).toHaveBeenCalledWith({
      where: { id: 'person-1' },
      data: { name: 'New' },
    });
    expect(partisipantParent.create).toHaveBeenCalledWith({
      data: { participantId: 'participant-1', parentId: 'parent-1' },
    });
  });

  it('handles registration-link and user operations', async () => {
    const registrationLink = model();
    const user = model();
    const registrationRepository = new RegistrationLinkRepository({
      registrationLink,
    } as never);
    const userRepository = new UserRepository({ user } as never);

    await registrationRepository.createRegistrationLink(
      'parent-1',
      'activity-1',
    );
    await registrationRepository.findByUuid('link-1');
    await userRepository.createUser({ username: 'user' } as never);
    await userRepository.findUserByUsername('user');

    expect(registrationLink.create).toHaveBeenCalledWith({
      data: { parentId: 'parent-1', activityId: 'activity-1' },
    });
    expect(registrationLink.findUnique).toHaveBeenCalledWith({
      where: { id: 'link-1' },
    });
    expect(user.create).toHaveBeenCalledWith({
      data: { username: 'user' },
    });
    expect(user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { username: 'user' } }),
    );
  });
});
