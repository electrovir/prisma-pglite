import {baseNcuConfig} from '@virmator/deps/configs/ncu.config.base.js';
import {RunOptions} from 'npm-check-updates';

export const ncuConfig: RunOptions = {
    ...baseNcuConfig,
    /**
     * `prisma` 8 has no matching `@prisma/client` release yet, so the whole Prisma family stays on
     * its current major.
     */
    target: (packageName) =>
        packageName === 'prisma' || packageName.startsWith('@prisma/') ? 'minor' : 'latest',
    // exclude these
    reject: [
        ...baseNcuConfig.reject,
        /**
         * Must match the `@prisma/engines-version` that the installed `prisma` depends on, which
         * `schema-engine.test.ts` checks.
         */
        '@prisma/schema-engine-wasm',
    ],
    // include only these
    filter: [],
};
