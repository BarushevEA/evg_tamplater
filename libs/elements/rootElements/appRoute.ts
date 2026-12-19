import {IRouteModel, IRouteOption, OnDestroy, OnInit, RootBehavior} from "../../env/types";
import {QSI_APP_COMPONENT} from "../registrator/registrator";
import {BROWSER_PATH} from "../routing/BrowserPath";
import {Collector, Observable} from "evg_observable";

export enum BROWSER_ROUTING {
    SHOW = "SHOW",
    SHOW_WITHOUT_HISTORY = "SHOW_WITHOUT_HISTORY",
    HIDDEN = "HIDDEN",
}

let browserRouting = BROWSER_ROUTING.SHOW;

export function setBrowserRoutingMode(mode: BROWSER_ROUTING) {
    browserRouting = mode;
}

export function getBrowserRoutingMode(): BROWSER_ROUTING {
    return browserRouting;
}

export const ROUTE_COMMAND$ = new Observable<string>("");
const routes$ = new Observable<IRouteOption>(null);
let defaultCommand: string;

export function makeRoute(command: string, path: string, component: any): IRouteModel {
    return {
        path: path,
        command: command,
        component: component as QSI_APP_COMPONENT
    };
}

export type IAddRoute = { add(command: string, path: string, component: any, isRoot?: boolean): IAddRoute };
export type IAddRouteCollection = { addCollection(collection: ROUTE_COLLECTION): IAddRouteCollection };

export class ROUTE_COLLECTION implements IAddRouteCollection, IAddRoute {
    private routes: IRouteModel[] = [];
    private rootRoute: IRouteModel

    constructor(command: string, path: string, component: any) {
        this.rootRoute = makeRoute(command, path, component);
        this.validateRoute(this.rootRoute, true);
        this.add(command, path, component, true);
    }

    add(command: string, path: string, component: any, isRoot?: boolean): IAddRoute {
        const route = makeRoute(command, path, component);
        this.validateRoute(route);

        !isRoot && (route.path = this.rootRoute.path + route.path);
        this.routes.push(route);
        return this;
    }

    addCollection(collection: ROUTE_COLLECTION): IAddRouteCollection {
        const routes = collection.getRoutes();
        for (let i = 0; i < routes.length; i++) {
            this.addRouteModel(routes[i]);
        }

        return this;
    }

    private addRouteModel(route: IRouteModel): void {
        this.validateRoute(route);

        route.path = this.rootRoute.path + route.path;
        this.routes.push(route);
    }

    getRoutes(): IRouteModel[] {
        return this.routes;
    }

    private validateRoute(route: IRouteModel, isRoot?: boolean): void {
        const prefix = isRoot ? "Root route" : "Route";

        if (!route) {
            throw new Error(`${prefix} is not defined`);
        }
        if (!route.path) {
            throw new Error(`${prefix} path is not defined`);
        }
        if (!route.command) {
            throw new Error(`${prefix} command is not defined`);
        }
        if (!route.component) {
            throw new Error(`${prefix} component is not defined`);
        }
    }
}

export function mergeRouteCollections(...collections: ROUTE_COLLECTION[]): IRouteModel[] {
    const routes: IRouteModel[] = [];
    for (let i = 0; i < collections.length; i++) {
        routes.push(...collections[i].getRoutes());
    }
    return routes;
}

export function REGISTER_ROUTES(defaultCommand?: string, routes?: IRouteModel[]): void {
    routes$.next({
        defaultCmd: defaultCommand!,
        routes: routes!,
    });

    ROUTE_COMMAND$.next(defaultCommand!);
}

export class QSI_APP_ROOT_AppRoute implements OnInit, OnDestroy {
    private cmd: { [command: string]: IRouteModel } = {};
    private path: { [path: string]: IRouteModel } = {};
    private readonly collector = new Collector();
    // Предохранитель от двойного рендера: BROWSER_PATH.set()/setWithoutHistory()
    // синхронно дёргают popState(), который эхом возвращается в setHistory().
    // Пока мы сами синхронизируем history, этот эхо-вызов подавляется.
    private isSyncingHistory = false;

    constructor(private readonly root: RootBehavior) {
    }

    onInit(): void {
        this.process();
        return;
    }

    onDestroy(): void {
        this.collector.unsubscribeAll();
    }

    private process(): void {
        this.collector.collect(
            ROUTE_COMMAND$.pipe()
                .and(command => !!command)
                .subscribe(command => this.setCommand(command)),
            // BROWSER_PATH is a never-destroyed singleton — subscribe() always returns a live subscription
            BROWSER_PATH.subscribe((historyPath: string) => this.setHistory(historyPath))!
        )

        if (routes$.getValue()) {
            this.init();
        } else {
            this.collector.collect(
                routes$.pipe()
                    .and(option => !!option)
                    .once()
                    .subscribe(() => this.init())
            );
        }
    }

    private init(): void {
        let option = routes$.getValue()!;
        defaultCommand = option.defaultCmd;
        const routes = option.routes;
        for (let i = 0; i < routes.length; i++) {
            this.cmd[routes[i].command] = routes[i];
            this.path[routes[i].path] = routes[i];
        }

        this.setCommand(defaultCommand);
    }

    private setCommand(command: string): void {
        this.setRoute(this.cmd[command]);

        switch (browserRouting) {
            case BROWSER_ROUTING.HIDDEN:
                break;
            case BROWSER_ROUTING.SHOW:
                this.syncHistory(() => BROWSER_PATH.set(this.cmd[command].path));
                break;
            case BROWSER_ROUTING.SHOW_WITHOUT_HISTORY:
                this.syncHistory(() => BROWSER_PATH.setWithoutHistory(this.cmd[command].path));
        }
    }

    private syncHistory(apply: () => void): void {
        this.isSyncingHistory = true;
        try {
            apply();
        } finally {
            this.isSyncingHistory = false;
        }
    }

    private setHistory(historyPath: string): void {
        if (this.isSyncingHistory) return;
        if (!(historyPath in this.path)) return;
        this.setRoute(this.path[historyPath]);
    }

    private setRoute(routeModel: IRouteModel): void {
        // Явно уничтожаем предыдущую страницу до замены innerHTML:
        // не полагаемся только на disconnectedCallback. Предохранитель
        // destroyElement() не даст логике выполниться дважды при удалении.
        const previousPage = this.root.firstElementChild as RootBehavior | null;
        if (previousPage && typeof previousPage.destroyElement === "function") {
            previousPage.destroyElement();
        }

        const tagName = routeModel.component.qsi_app_tag_name;
        this.root.innerHTML = `<${tagName}></${tagName}>`;
    }
}

export function ROUTE(): { SHOW_PAGE: (pageName: string) => void } {
    return {
        SHOW_PAGE: (pageName: string) => {
            const currentPageName = ROUTE_COMMAND$.getValue();
            (currentPageName != pageName) && ROUTE_COMMAND$.next(pageName);
        }
    };
}
