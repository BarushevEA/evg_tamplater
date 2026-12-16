import {AbstractGenerator} from "./AbstractGenerator";
import {EState} from "./Env";
import {OrderedObservable, ICallback, IOrderedSubscriptionLike} from "evg_observable";


export abstract class AbstractOrderedGenerator extends AbstractGenerator {
    protected state$ = new OrderedObservable<EState>(EState.UNDEFINED);

    subscribeOnState(callback: ICallback<EState>): IOrderedSubscriptionLike | undefined {
        if (this.isDestroyed()) return undefined;
        return this.state$.subscribe(callback);
    }

    subscribeOnProcess(callback: ICallback<EState>): IOrderedSubscriptionLike | undefined {
        if (this.isDestroyed()) return undefined;
        return <IOrderedSubscriptionLike>this.state$.pipe()?.and(state => state === EState.PROCESS).subscribe(callback);
    }
}
