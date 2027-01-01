import {assert} from '@augment-vir/assert';
import {describe, it} from '@augment-vir/test';
import {PGlite} from '@electric-sql/pglite';
import {customParsers} from './conversion.js';

describe('customParsers', () => {
    it('normalizes money values', async () => {
        const pglite = new PGlite();

        try {
            const result = await pglite.query(
                'SELECT 12.34::money AS small, 1234.5::money AS large, (-1234.5)::money AS negative, (-5)::money AS "smallNegative", ARRAY[1234.5::money, (-5)::money] AS list',
                [],
                {
                    parsers: customParsers,
                },
            );

            assert.deepEquals(result.rows, [
                {
                    small: '12.34',
                    large: '1234.50',
                    negative: '-1234.50',
                    smallNegative: '-5.00',
                    list: [
                        '1234.50',
                        '-5.00',
                    ],
                },
            ]);
        } finally {
            await pglite.close();
        }
    });
});
