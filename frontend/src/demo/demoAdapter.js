import { AxiosError } from 'axios';
import { ApiError, handleRequest } from './demoServer';

const LATENCY_MS = 120;

/** Axios adapter that answers from demoServer instead of the network. */
export default async function demoAdapter(config) {
  await new Promise((resolve) => { setTimeout(resolve, LATENCY_MS); });

  const respond = (status, data) => ({
    data, status, statusText: '', headers: {}, config, request: null,
  });

  try {
    const data = handleRequest({
      method: config.method,
      path: config.url,
      params: config.params,
      body: config.data ? JSON.parse(config.data) : undefined,
      token: config.headers.Authorization?.replace('Bearer ', ''),
    });
    return respond(200, data);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }
    throw new AxiosError(
      error.message,
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      respond(error.status, { message: error.message }),
    );
  }
}
