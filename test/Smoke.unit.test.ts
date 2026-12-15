import {expect} from 'chai';
import {Observable} from '../libs/Observables';

describe('Smoke', () => {
    it('runs trivial arithmetic', () => {
        expect(2 + 2).to.equal(4);
    });

    it('Observable delivers next() value to subscriber', () => {
        const observable = new Observable(0);
        let received: number | undefined;
        observable.subscribe((value) => {
            received = value;
        });
        observable.next(42);
        expect(received).to.equal(42);
    });
});