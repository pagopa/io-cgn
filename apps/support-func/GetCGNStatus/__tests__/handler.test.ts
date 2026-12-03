/* eslint-disable @typescript-eslint/no-explicit-any */

import { FiscalCode } from "@pagopa/ts-commons/lib/strings";
import * as O from "fp-ts/lib/Option";
import * as TE from "fp-ts/lib/TaskEither";
import { GetCgnStatusHandler } from "../handler";
import {
  aUserCardActivated,
  aUserCardExpired,
  aUserCardPending,
  aUserCardPendingDelete,
  aUserCardRevoked,
  aUserCgn,
  cgnFindLastVersionByModelIdMock,
  userCgnModelMock,
} from "../../__mocks__/mock";

const aFiscalCode = "RODFDS82S10H501T" as FiscalCode;

describe("GetCgnStatusHandler", () => {
  it("should return an internal error when a CGN query error occurs", async () => {
    cgnFindLastVersionByModelIdMock.mockImplementationOnce(() =>
      TE.left(new Error("Query Error")),
    );
    const response = await GetCgnStatusHandler(userCgnModelMock)(
      {} as any,
      aFiscalCode,
    );
    expect(response.kind).toBe("IResponseErrorInternal");
  });

  it("should return NOT_ACTIVE if no CGN is found", async () => {
    cgnFindLastVersionByModelIdMock.mockImplementationOnce(() => TE.of(O.none));
    const response = await GetCgnStatusHandler(userCgnModelMock)(
      {} as any,
      aFiscalCode,
    );
    expect(response).toMatchObject({
      kind: "IResponseSuccessJson",
      value: { status: "NOT_ACTIVE" },
    });
  });

  it.each`
    description         | card                      | expected
    ${"activated"}      | ${aUserCardActivated}     | ${"ACTIVE"}
    ${"pending"}        | ${aUserCardPending}       | ${"PENDING"}
    ${"revoked"}        | ${aUserCardRevoked}       | ${"NOT_ACTIVE"}
    ${"expired"}        | ${aUserCardExpired}       | ${"NOT_ACTIVE"}
    ${"pending delete"} | ${aUserCardPendingDelete} | ${"NOT_ACTIVE"}
  `("should map a $description card to $expected", async ({ card, expected }) => {
    cgnFindLastVersionByModelIdMock.mockImplementationOnce(() =>
      TE.of(O.some({ ...aUserCgn, card })),
    );
    const response = await GetCgnStatusHandler(userCgnModelMock)(
      {} as any,
      aFiscalCode,
    );
    expect(response).toMatchObject({
      kind: "IResponseSuccessJson",
      value: { status: expected },
    });
  });
});
