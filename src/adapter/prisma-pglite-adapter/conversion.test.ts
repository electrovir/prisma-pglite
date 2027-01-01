// cspell:word bytea

import {assert} from '@augment-vir/assert';
import {describe, it} from '@augment-vir/test';
import {PGlite} from '@electric-sql/pglite';
import {customParsers} from './conversion.js';

async function queryRows(sql: string) {
    const pglite = new PGlite();

    try {
        const result = await pglite.query(sql, [], {
            parsers: customParsers,
        });
        return result.rows;
    } finally {
        await pglite.close();
    }
}

describe('customParsers', () => {
    it('normalizes money values', async () => {
        assert.deepEquals(
            await queryRows(
                'SELECT 12.34::money AS small, 1234.5::money AS large, (-1234.5)::money AS negative, (-5)::money AS "smallNegative", ARRAY[1234.5::money, (-5)::money] AS list',
            ),
            [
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
            ],
        );
    });
    it('keeps null elements in bytea arrays', async () => {
        assert.deepEquals(
            await queryRows(String.raw`SELECT ARRAY['\x0102'::bytea, NULL] AS list`),
            [
                {
                    list: [
                        Buffer.from([
                            1,
                            2,
                        ]),
                        null,
                    ],
                },
            ],
        );
    });
});
