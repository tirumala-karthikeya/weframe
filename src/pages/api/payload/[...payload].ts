import { getPayloadClient } from '../../../payload';
import { nextHandler } from 'payload/next';

const { PAYLOAD_SECRET } = process.env;

export default async function handler(req: any, res: any) {
  const payload = await getPayloadClient({
    initOptions: {
      express: {
        secret: PAYLOAD_SECRET,
      },
    },
  });

  return nextHandler({
    req,
    res,
    payload,
  });
}

export const config = {
  api: {
    externalResolver: true,
  },
};
