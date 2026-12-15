import { beforeEach, expect, jest, test } from "@jest/globals";

const PRODUCT_1 = { id: 1, nev: "Keyboard", ar: 10000, keszlet: 5 };

const termekModelGetID = (id) => {
  if (id === 1)
    return PRODUCT_1;
  else if (id instanceof Number)
    return undefined;
  else throw new Error("Invalid ID");
}

const termekModelMock = {
  getAll: jest.fn(),
  getById: jest.fn((id) => termekModelGetID(id)),
  create: jest.fn(),
};

jest.unstable_mockModule("../models/termekModel.js", () => ({
  default: termekModelMock,
}));

const { default: TermekController } = await import("./termekController.js");

const createResponse = () => {
  const res = {
    status: jest.fn(),
    json: jest.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res;
};

beforeEach(() => {
  jest.clearAllMocks();
});

test("getAll returns all products", async () => {
  // SETUP
  const products = [{ id: 1, nev: "Keyboard" }];
  termekModelMock.getAll.mockResolvedValue(products);
  const res = createResponse();

  // ACT
  await TermekController.getAll({ params: {} }, res);

  // ASSERT
  expect(termekModelMock.getAll).toHaveBeenCalledTimes(1);
  expect(res.json).toHaveBeenCalledWith(products);
  expect(res.status).not.toHaveBeenCalled();
});

test("getAll termekModel error", async () => {
  // SETUP
  termekModelMock.getAll.mockRejectedValue(new Error("Database error"));
  const res = createResponse();

  // ACT
  await TermekController.getAll({ params: {} }, res);

  // ASSERT
  expect(termekModelMock.getAll).toHaveBeenCalledTimes(1);
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({ error: "Hiba történt a termékek lekérése során." });
});

test("getByID returns product by ID", async () => {
  // SETUP
  const res = createResponse();

  // ACT
  await TermekController.getById({ params: { id: 1 } }, res);

  // ASSERT
  expect(termekModelMock.getById).toHaveBeenCalledWith(product.id);
  expect(res.status).not.toHaveBeenCalled();
  expect(res.json).toHaveBeenCalledWith(product);
});

test("getByID not found", async () => {
  // SETUP
  const product = { id: 1, nev: "Keyboard" };
  termekModelMock.getById.mockResolvedValue(undefined);
  const res = createResponse();

  // ACT
  await TermekController.getById({ params: { id: product.id } }, res);

  // ASSERT
  expect(termekModelMock.getById).toHaveBeenCalledWith(product.id);
  expect(res.status).toHaveBeenCalledWith(404);
  expect(res.json).toHaveBeenCalledWith({ error: "Termék nem található." });
});

test("create termek error", async () => {
  // SETUP
  termekModelMock.create.mockRejectedValue(new Error("Database error"));
  const res = createResponse();

  // ACT
  await TermekController.create({ body: { nev: "Keyboard", ar: 10000, keszlet: 5 } }, res);

  // ASSERT
  expect(termekModelMock.create).toHaveBeenCalledTimes(1);
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith({ error: "Hiba történt a termék létrehozása során." });
});