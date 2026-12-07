import 'server-only'; // <-- ensure this file cannot be imported from the client

import {createTRPCOptionsProxy} from '@trpc/tanstack-react-query';
import {createTRPCClient, httpLink, routerType} from '@trpc/client';
import React, {cache} from 'react';
import {createTRPCContext} from './init';
import {makeQueryClient} from './query-client';
import {appRouter} from './routers/_app';
import {HydrationBoundary, dehydrate} from "@tanstack/react-query";
import type {AppRouter} from './routers/_app';

// IMPORTANT: Create a stable getter for the query client that
//            will return the same client during the same request.
export const getQueryClient = cache(makeQueryClient);

export const trpc = createTRPCOptionsProxy({
    ctx: createTRPCContext,
    router: appRouter,
    queryClient: getQueryClient,
});

// If your router is on a separate server, pass a client:
createTRPCOptionsProxy({
    client: createTRPCClient({
        router: routerType<AppRouter>(),
        links: [httpLink({url: '...'})],
    }),
    queryClient: getQueryClient,
});

/// ------------------------------

export function HydrateClient(props: { children: React.ReactNode }) {
    const queryClient = getQueryClient();
    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            {props.children}
        </HydrationBoundary>
    );
}

// export function prefetch<T extends ReturnType<TRPCQueryOptions<any>>>(
//     queryOptions: T,
// ) {
//     const queryClient = getQueryClient();
//     if (queryOptions.queryKey[1]?.type === 'infinite') {
//         void queryClient.infiniteQuery(queryOptions as any).catch(noop);
//     } else {
//         void queryClient.query(queryOptions).catch(noop);
//     }
// }