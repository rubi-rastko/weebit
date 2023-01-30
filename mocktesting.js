const assert =  require( 'node:assert' );
const { mock, test } = require( 'node:test' );

test( 'Funk Mocker', () => {
    const sum = mock.fn( ( a, b ) => {
        return a + b;
    });

    assert.strictEqual( sum.mock.calls.length, 0 );
    assert.strictEqual( sum( 3, 4 ), 7 );
    assert.strictEqual( sum.mock.calls.length, 1 );

    mock.reset();
});
