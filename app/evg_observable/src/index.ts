import {Collector, Observable, OrderedObservable} from "evg_observable";

const parent = (<any>window);

parent.Observable = Observable;
parent.Collector = Collector;
parent.OrderedObservable = OrderedObservable;
