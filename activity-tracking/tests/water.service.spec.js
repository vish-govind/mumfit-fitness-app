const waterService = require('../services/water.service');
const Water = require('../models/water.model');

jest.mock('../models/water.model');

describe('water.service', () => {
  afterEach(() => jest.resetAllMocks());

  test('logWater should throw on missing fields', async () => {
    await expect(waterService.logWater({})).rejects.toMatchObject({ status: 400 });
  });

  test('logWater should save entry', async () => {
    const fakeSave = jest.fn().mockResolvedValue({ _id: '1' });
    Water.mockImplementation(() => ({ save: fakeSave }));
    const res = await waterService.logWater({ username: 'u', ml: 250 });
    expect(fakeSave).toHaveBeenCalled();
    expect(res).toHaveProperty('save');
  });
});
