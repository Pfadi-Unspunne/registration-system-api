import { ConflictException, NotFoundException } from '@nestjs/common';
import { FilterService } from '../../src/api/service/filter.service';
import { LevelService } from '../../src/api/service/level.service';
import { ParentService } from '../../src/api/service/parent.service';

describe('basic services', () => {
  it('maps parent person fields in list and create operations', async () => {
    const repository = {
      listParents: jest.fn().mockResolvedValue([
        {
          id: 'parent-1',
          person: { name: 'First', lastName: 'Last', email: 'a@example.com' },
        },
      ]),
      insertParent: jest.fn().mockResolvedValue({
        id: 'parent-2',
        person: { name: 'New', lastName: 'Parent', email: 'b@example.com' },
      }),
    };
    const service = new ParentService(repository as never);

    await expect(service.listParents()).resolves.toEqual([
      {
        id: 'parent-1',
        name: 'First',
        lastName: 'Last',
        email: 'a@example.com',
      },
    ]);
    await expect(
      service.insertParent({
        name: 'New',
        lastName: 'Parent',
        email: 'b@example.com',
      }),
    ).resolves.toMatchObject({ id: 'parent-2', name: 'New' });
  });

  describe('ParentService.deleteParent', () => {
    const setup = () => {
      const repository = {
        findByUuidWithUsage: jest.fn(),
        deleteParent: jest.fn(),
      };
      return { repository, service: new ParentService(repository as never) };
    };

    it('rejects a missing parent', async () => {
      const { repository, service } = setup();
      repository.findByUuidWithUsage.mockResolvedValue(null);

      await expect(service.deleteParent('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(repository.deleteParent).not.toHaveBeenCalled();
    });

    it('refuses to delete a parent that still has children', async () => {
      const { repository, service } = setup();
      repository.findByUuidWithUsage.mockResolvedValue({
        id: 'parent-1',
        personId: 'person-1',
        _count: { partisipantParents: 2 },
      });

      await expect(service.deleteParent('parent-1')).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(repository.deleteParent).not.toHaveBeenCalled();
    });

    it('deletes a parent without children', async () => {
      const { repository, service } = setup();
      repository.findByUuidWithUsage.mockResolvedValue({
        id: 'parent-1',
        personId: 'person-1',
        _count: { partisipantParents: 0 },
      });

      await service.deleteParent('parent-1');
      expect(repository.deleteParent).toHaveBeenCalledWith(
        'parent-1',
        'person-1',
      );
    });
  });

  it('updates an existing level and rejects missing levels', async () => {
    const repository = {
      insertLevel: jest.fn(),
      findByUuid: jest.fn(),
      updateLevel: jest.fn().mockResolvedValue({ id: 'level-1', name: 'New' }),
      listLevels: jest.fn().mockResolvedValue([]),
    };
    const service = new LevelService(repository as never);

    repository.findByUuid.mockResolvedValue({ id: 'level-1' });
    await expect(
      service.updateLevel('level-1', { name: 'New' }),
    ).resolves.toEqual({ id: 'level-1', name: 'New' });
    expect(repository.updateLevel).toHaveBeenCalledWith('level-1', {
      name: 'New',
    });

    repository.findByUuid.mockResolvedValue(null);
    await expect(
      service.updateLevel('missing', { name: 'New' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates filters only after finding the existing filter', async () => {
    const repository = {
      listFilters: jest.fn(),
      insertFilter: jest.fn(),
      findByUuid: jest.fn(),
      updateFilter: jest.fn().mockResolvedValue({ id: 'filter-1' }),
    };
    const service = new FilterService(repository as never);

    repository.findByUuid.mockResolvedValue({ id: 'filter-1' });
    await expect(
      service.updateFilter('filter-1', 'Adults', ['participant-1']),
    ).resolves.toEqual({ id: 'filter-1' });
    expect(repository.updateFilter).toHaveBeenCalledWith(
      'filter-1',
      'Adults',
      ['participant-1'],
    );

    repository.findByUuid.mockResolvedValue(null);
    await expect(
      service.updateFilter('missing', 'Adults'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
