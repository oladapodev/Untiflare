import createClient from "openapi-fetch";

import type { paths } from "./contracts";

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8787";

export const apiClient = createClient<paths>({
    baseUrl,
});

export async function unwrapOpenAPIResult<T>(result: Promise<{ data?: T; error?: unknown }>) {
    const response = await result;

    if (response.error) {
        throw response.error;
    }

    if (!response.data) {
        throw new Error("No data returned from API");
    }

    return response.data;
}
