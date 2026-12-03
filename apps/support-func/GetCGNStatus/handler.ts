import { InvocationContext } from "@azure/functions";
import { wrapHandlerV4 } from "@pagopa/io-functions-commons/dist/src/utils/azure-functions-v4-express-adapter";
import { ContextMiddleware } from "@pagopa/io-functions-commons/dist/src/utils/middlewares/context_middleware";
import {
  IResponseErrorInternal,
  IResponseSuccessJson,
  ResponseErrorInternal,
  ResponseSuccessJson,
} from "@pagopa/ts-commons/lib/responses";
import { FiscalCode } from "@pagopa/ts-commons/lib/strings";
import * as O from "fp-ts/lib/Option";
import * as TE from "fp-ts/lib/TaskEither";
import { pipe } from "fp-ts/lib/function";

import { FiscalCodePayloadMiddleware } from "../GetUserInfo/handler";
import { Card } from "../generated/definitions/Card";
import { StatusEnum as ActivatedStatusEnum } from "../generated/definitions/CardActivated";
import { StatusEnum as PendingStatusEnum } from "../generated/definitions/CardPending";
import {
  CgnStatus,
  StatusEnum as CgnStatusEnum,
} from "../generated/definitions/CgnStatus";
import { UserCgnModel } from "../models/user_cgn";

type ResponseTypes = IResponseErrorInternal | IResponseSuccessJson<CgnStatus>;

type IGetCgnStatusHandler = (
  context: InvocationContext,
  fiscalCode: FiscalCode,
) => Promise<ResponseTypes>;

// Revoked, expired and pending-delete cards are all reported as not active
const toCgnStatus = (card: Card): CgnStatusEnum => {
  switch (card.status) {
    case ActivatedStatusEnum.ACTIVATED:
      return CgnStatusEnum.ACTIVE;
    case PendingStatusEnum.PENDING:
      return CgnStatusEnum.PENDING;
    default:
      return CgnStatusEnum.NOT_ACTIVE;
  }
};

export function GetCgnStatusHandler(
  userCgnModel: UserCgnModel,
): IGetCgnStatusHandler {
  return (_, fiscalCode) =>
    pipe(
      userCgnModel.findLastVersionByModelId([fiscalCode]),
      TE.mapLeft(() =>
        ResponseErrorInternal("Error trying to retrieve user's CGN card"),
      ),
      TE.map((maybeUserCgn) =>
        pipe(
          maybeUserCgn,
          O.map((userCgn) => toCgnStatus(userCgn.card)),
          O.getOrElse(() => CgnStatusEnum.NOT_ACTIVE),
        ),
      ),
      TE.map((status) => ResponseSuccessJson({ status })),
      TE.toUnion,
    )();
}

export function GetCgnStatus(userCgnModel: UserCgnModel) {
  const handler = GetCgnStatusHandler(userCgnModel);

  const middlewares = [
    ContextMiddleware(),
    FiscalCodePayloadMiddleware,
  ] as const;

  return wrapHandlerV4(middlewares, handler);
}
