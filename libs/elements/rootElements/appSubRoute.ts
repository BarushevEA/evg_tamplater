import {Collector, Observable, quickDeleteFromArray} from "evg_observable";
import {OnDestroy, OnInit, RootBehavior} from "../../env/types";
import {QSI_APP_COMPONENT} from "../registrator/registrator";
import {log} from "../../utils/utils";

export type SubRouteCommand = {
    name: string;
    page: string;
} | null;

export type SubRoutePageOption = {
    name: string;
    page: any;
}

export type SubRouteOption = {
    name: string;
    defaultPage: string;
    pages: SubRoutePageOption[];
}

export type ISubRoute = {
    setPage(pageName: string): void;
}

export type SubRouteRegistered = {
    name: string;
    defaultPage: string;
    pages: { [pageName: string]: QSI_APP_COMPONENT };
    subRoute: ISubRoute | null;
};

export type IAddSubRoutePage = {
    addPage(name: string, page: any): IAddSubRoutePage;
};

export const SUB_ROUTE_COMMAND$ = new Observable<SubRouteCommand>(null);
const subRoutesRegistry: { [subRouteName: string]: SubRouteRegistered } = {};

export class APP_SUB_ROUTE implements SubRouteOption, IAddSubRoutePage {
    name: string;
    defaultPage: string;
    pages: SubRoutePageOption[] = [];

    constructor(name: string, defaultPage: string) {
        this.name = name;
        this.defaultPage = defaultPage;
    }

    addPage(name: string, page: any): IAddSubRoutePage {
        this.pages.push({name, page});
        return this;
    }

    getOptions(): SubRouteOption {
        return {
            name: this.name,
            defaultPage: this.defaultPage,
            pages: this.pages
        };
    }
}

export function REGISTER_SUB_ROUTES(...options: SubRouteOption[]): void {
    for (let i = 0; i < options.length; i++) {
        const option = options[i];

        const pages: { [pageName: string]: any } = {};

        for (let j = 0; j < option.pages.length; j++) {
            const pageOption = option.pages[j];
            pages[pageOption.name] = pageOption.page as QSI_APP_COMPONENT;
        }

        subRoutesRegistry[option.name] = {
            name: option.name,
            defaultPage: option.defaultPage,
            pages: pages,
            subRoute: null
        };
    }
}

export class QSI_APP_ROOT_SubRoute implements OnInit, OnDestroy, ISubRoute {
    name: string;
    registered: SubRouteRegistered;
    isDestroyed: boolean = true;
    static names: string[] = [];
    private currentPageName: string | null = null;
    private readonly collector = new Collector();

    constructor(private readonly root: RootBehavior) {
        this.name = root.getAttribute('name') || '';
        this.registered = subRoutesRegistry[this.name];
        if (!this.registered) {
            throw new Error(`Subroute with the name "${this.name}" not found`);
        }

        this.registered.subRoute = this;
    }

    onInit(): void {
        this.isDestroyed = false;
        this.collector.collect(
            SUB_ROUTE_COMMAND$.pipe()
                .and(command => !!command && command.name === this.name)
                .subscribe(command => this.setPage(command!.page))
        );
        this.setPage(this.registered.defaultPage);

        if (!QSI_APP_ROOT_SubRoute.names.includes(this.name)) {
            QSI_APP_ROOT_SubRoute.names.push(this.name);
        } else {
            log(`WARNING: Subroute with the name "${this.name}" already exists. Valid behavior is not guaranteed.`);
        }
    }

    onDestroy(): void {
        this.isDestroyed = true;
        this.currentPageName = null;
        this.collector.unsubscribeAll();
        // Чистим регистрацию и имя только если они принадлежат этому инстансу:
        // если запись уже занята другим живым инстансом с тем же именем — не трогаем.
        if (this.registered.subRoute === this) {
            this.registered.subRoute = null;
            quickDeleteFromArray(QSI_APP_ROOT_SubRoute.names, this.name);
        }
    }

    setPage(pageName: string): void {
        if (this.isDestroyed) return;

        // Дедупликация: не перерендериваем страницу, которая уже отображается.
        if (pageName === this.currentPageName) return;

        const page = this.registered.pages[pageName];
        if (!page) {
            throw new Error(`Page with name "${pageName}" not found in subroute "${this.name}"`);
        }
        // Явно уничтожаем предыдущую страницу до замены innerHTML:
        // не полагаемся только на disconnectedCallback. Предохранитель
        // destroyElement() не даст логике выполниться дважды при удалении.
        const previousPage = this.root.firstElementChild as RootBehavior | null;
        if (previousPage && typeof previousPage.destroyElement === "function") {
            previousPage.destroyElement();
        }

        const tagName = page.qsi_app_tag_name;
        this.root.innerHTML = `<${tagName}></${tagName}>`;
        this.currentPageName = pageName;
    }
}

export function SUB_ROUTE(subRouteName: string): { SHOW_PAGE: (pageName: string) => void } {
    return {
        SHOW_PAGE: (pageName: string) => SUB_ROUTE_COMMAND$.next({name: subRouteName, page: pageName})
    };
}

// subRoute('SubRoute1').showPage('Main');
