const exerciseService = require('../services/exercise.service');
const Exercise = require('../models/exercise.model');

jest.mock('../models/exercise.model');

describe('exercise.service', () => {
  afterEach(() => jest.resetAllMocks());

  test('logExercise should throw on missing fields', async () => {
    await expect(exerciseService.logExercise({})).rejects.toMatchObject({ status: 400 });
  });

  test('logExercise should upsert using findOneAndUpdate', async () => {
    const fakeDoc = { _id: '1', username: 'u', exerciseType: 'walking' };
    Exercise.findOneAndUpdate.mockReturnValue({ exec: () => Promise.resolve(fakeDoc) });
    const res = await exerciseService.logExercise({ username: 'u', exerciseType: 'walking', date: new Date().toISOString(), duration: 30, sessionId: 's1' });
    expect(res).toBe(fakeDoc);
    expect(Exercise.findOneAndUpdate).toHaveBeenCalled();
  });
});
