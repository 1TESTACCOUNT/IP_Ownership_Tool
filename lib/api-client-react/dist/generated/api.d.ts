import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { EmailCapture, EmailCaptureInput, HealthStatus, IpSession, IpSessionInput } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: Parameters<typeof customFetch>[1]) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export declare const getCreateIpSessionUrl: () => string;
/**
 * Stores the full anonymous answer set for the "Who owns my IP?" tool.
 * @summary Log a completed IP ownership session
 */
export declare const createIpSession: (ipSessionInput: IpSessionInput, options?: Parameters<typeof customFetch>[1]) => Promise<IpSession>;
export declare const getCreateIpSessionMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createIpSession>>, TError, {
        data: BodyType<IpSessionInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createIpSession>>, TError, {
    data: BodyType<IpSessionInput>;
}, TContext>;
export type CreateIpSessionMutationResult = NonNullable<Awaited<ReturnType<typeof createIpSession>>>;
export type CreateIpSessionMutationBody = BodyType<IpSessionInput>;
export type CreateIpSessionMutationError = ErrorType<void>;
/**
* @summary Log a completed IP ownership session
*/
export declare const useCreateIpSession: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createIpSession>>, TError, {
        data: BodyType<IpSessionInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createIpSession>>, TError, {
    data: BodyType<IpSessionInput>;
}, TContext>;
export declare const getCaptureEmailUrl: () => string;
/**
 * Stores the email and the associated answer path. No account created.
 * @summary Capture an email address after completing the tool
 */
export declare const captureEmail: (emailCaptureInput: EmailCaptureInput, options?: Parameters<typeof customFetch>[1]) => Promise<EmailCapture>;
export declare const getCaptureEmailMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof captureEmail>>, TError, {
        data: BodyType<EmailCaptureInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof captureEmail>>, TError, {
    data: BodyType<EmailCaptureInput>;
}, TContext>;
export type CaptureEmailMutationResult = NonNullable<Awaited<ReturnType<typeof captureEmail>>>;
export type CaptureEmailMutationBody = BodyType<EmailCaptureInput>;
export type CaptureEmailMutationError = ErrorType<void>;
/**
* @summary Capture an email address after completing the tool
*/
export declare const useCaptureEmail: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof captureEmail>>, TError, {
        data: BodyType<EmailCaptureInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof captureEmail>>, TError, {
    data: BodyType<EmailCaptureInput>;
}, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map