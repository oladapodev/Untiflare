import { useMutation, useQuery } from "@tanstack/react-query";

import { apiClient, unwrapOpenAPIResult } from "./client";
import type { paths } from "./contracts";

type HealthResponse = paths["/health"]["get"]["responses"]["200"]["content"]["application/json"];
type HelloResponse = paths["/api/hello"]["get"]["responses"]["200"]["content"]["application/json"];
type RegistrationRequest = paths["/api/registrations"]["post"]["requestBody"]["content"]["application/json"];
type RegistrationResponse = paths["/api/registrations"]["post"]["responses"]["200"]["content"]["application/json"];

export const useHealthQuery = () =>
    useQuery<HealthResponse, Error>({
        queryKey: ["health"],
        queryFn: async () => unwrapOpenAPIResult<HealthResponse>(apiClient.GET("/health")),
    });

export const useHelloQuery = () =>
    useQuery<HelloResponse, Error>({
        queryKey: ["hello"],
        queryFn: async () => unwrapOpenAPIResult<HelloResponse>(apiClient.GET("/api/hello")),
    });

export const useCreateRegistrationMutation = () =>
    useMutation<RegistrationResponse, Error, RegistrationRequest>({
        mutationFn: async (payload: RegistrationRequest) =>
            unwrapOpenAPIResult<RegistrationResponse>(apiClient.POST("/api/registrations", { body: payload })),
    });
